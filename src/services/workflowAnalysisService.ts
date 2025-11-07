import { MCPServer } from "@/types/community";
import { ChatWatsonx } from "@langchain/community/chat_models/ibm";
import { z } from "zod";
import { vectorSearchService } from "./vectorSearchService";
import { workflowGraphService, WorkflowGraph, TaskNode } from "./workflowGraphService";
import { toolCompatibilityService, WorkflowPattern } from "./toolCompatibilityService";

/**
 * Workflow Analysis Service
 *
 * This service analyzes natural language workflow descriptions and recommends
 * the minimal set of tools needed from available MCP servers.
 *
 * Key Features:
 * - AI-powered intent analysis using IBM WatsonX (with pattern-matching fallback)
 * - Selective tool recommendations (only includes tools with high relevance)
 * - Reduces tool bloat by being selective about what to include
 * - Generates executable workflow steps with dependencies
 */

// Schema for LLM-powered intent analysis
const IntentAnalysisSchema = z.object({
  parsedActions: z.array(z.string()).describe("List of actions to perform"),
  detectedSystems: z
    .array(z.string())
    .describe(
      "Systems/platforms involved (e.g., 'github', 'salesforce', 'jira')"
    ),
  requiredServers: z
    .array(
      z.object({
        serverName: z
          .string()
          .describe(
            "Name of the MCP server needed (e.g., 'GitHub MCP Server', 'Salesforce MCP Server')"
          ),
        reason: z.string().describe("Why this specific server is needed"),
        priority: z
          .enum(["required", "optional"])
          .describe("Is this server absolutely required or just nice to have?"),
      })
    )
    .describe("Specific MCP servers needed for the workflow"),
  requiredTools: z
    .array(
      z.object({
        toolName: z
          .string()
          .describe("Name of the specific tool/function needed"),
        serverName: z.string().describe("Which server provides this tool"),
        purpose: z
          .string()
          .describe("What this tool will be used for in the workflow"),
        priority: z.enum(["required", "recommended", "optional"]),
      })
    )
    .describe(
      "Specific tools needed for the workflow - BE VERY SELECTIVE, only list tools that are absolutely necessary"
    ),
  complexity: z.enum(["simple", "moderate", "complex"]),
  estimatedSteps: z.number(),
});

// Schema for LLM-powered tool selection from available servers
const ToolSelectionSchema = z.object({
  selectedServers: z
    .array(
      z.object({
        serverId: z.string().describe("ID of the server"),
        serverName: z.string().describe("Name of the server"),
        confidence: z
          .number()
          .min(0)
          .max(100)
          .describe("Confidence score for this server (0-100)"),
        reason: z.string().describe("Why this server was selected"),
        selectedTools: z
          .array(
            z.object({
              toolName: z.string().describe("Exact tool name from the server"),
              purpose: z.string().describe("How this tool will be used"),
              required: z
                .boolean()
                .describe("Is this tool absolutely required?"),
            })
          )
          .describe(
            "ONLY the essential tools needed from this server - be very selective!"
          ),
      })
    )
    .describe("Selected servers with their minimal required tools"),
});

export interface WorkflowIntent {
  rawDescription: string;
  parsedActions: string[];
  detectedEntities: WorkflowEntity[];
  keywords: string[];
  complexity: "simple" | "moderate" | "complex";
  estimatedSteps: number;
}

export interface WorkflowEntity {
  type: "system" | "action" | "data" | "condition";
  value: string;
  confidence: number;
}

export interface ToolRecommendation {
  serverId: string;
  serverName: string;
  tools: RecommendedTool[];
  reason: string;
  confidence: number;
  category: string;
}

export interface RecommendedTool {
  name: string;
  description: string;
  parameters: string[];
  matchedKeywords: string[];
  usageInWorkflow: string;
  required: boolean;
}

export interface WorkflowStep {
  id: string;
  order: number;
  action: string;
  toolName: string;
  serverId: string;
  inputs: string[];
  outputs: string[];
  dependencies: string[];
  description: string;
}

export interface GeneratedWorkflow {
  name: string;
  description: string;
  steps: WorkflowStep[];
  recommendations: ToolRecommendation[];
  estimatedExecutionTime: string;
  complexity: string;
  requiredServers: string[];
  metadata?: {
    totalTools?: number;
    totalServers?: number;
    algorithm?: string;
    taskCount?: number;
    graphComplexity?: number;
    parallelTasks?: number;
    criticalPathLength?: number;
    patternsMatched?: number;
    topPatterns?: Array<{
      name: string;
      similarity: number;
      successRate: number;
    }>;
  };
}

class WorkflowAnalysisService {
  // Common patterns for workflow intents
  private readonly actionPatterns = {
    create: /create|generate|make|build|add|new/i,
    read: /get|fetch|read|retrieve|find|search|query|list/i,
    update: /update|modify|change|edit|patch|set/i,
    delete: /delete|remove|destroy|clear/i,
    sync: /sync|synchronize|mirror|replicate/i,
    monitor: /monitor|watch|track|observe|listen/i,
    analyze: /analyze|examine|inspect|review|check/i,
    transform: /transform|convert|map|parse|format/i,
    notify: /notify|alert|inform|send|message/i,
    deploy: /deploy|release|publish|ship/i,
    test: /test|validate|verify|check/i,
  };

  private readonly systemPatterns = {
    github: /github|git|repository|repo|commit|pull request|pr|issue/i,
    salesforce: /salesforce|sfdc|case|lead|opportunity|account|contact/i,
    jira: /jira|atlassian|ticket|sprint|epic|story/i,
    slack: /slack|channel|message|notification/i,
    database: /database|db|vector|milvus|postgres|mongo/i,
    cloud: /cloud|aws|azure|gcp|ibm cloud/i,
    code: /code|function|api|service|endpoint/i,
    documentation: /documentation|docs|readme|wiki/i,
    deployment: /deployment|cicd|pipeline|kubernetes|docker/i,
  };

  /**
   * Analyzes user intent using WatsonX LLM for better accuracy
   */
  async analyzeIntentWithAI(description: string): Promise<WorkflowIntent> {
    try {
      // Check if WatsonX is configured
      if (!process.env.WATSONX_API_KEY || !process.env.WATSONX_PROJECT_ID) {
        console.warn(
          "WatsonX not configured, falling back to pattern matching"
        );
        return this.analyzeIntent(description);
      }

      const model = new ChatWatsonx({
        model: process.env.WATSONX_MODEL_ID || "mistralai/mistral-medium-2505",
        watsonxAIAuthType: "iam",
        watsonxAIApikey: process.env.WATSONX_API_KEY,
        serviceUrl:
          process.env.WATSONX_URL || "https://us-south.ml.cloud.ibm.com",
        version: "2024-05-31",
        projectId: process.env.WATSONX_PROJECT_ID,
        maxTokens: 1000,
        temperature: 0.3,
      });

      const structuredLlm = model.withStructuredOutput(IntentAnalysisSchema);

      const prompt = `You are an expert at analyzing workflow automation requirements.

Analyze the following workflow description:

WORKFLOW: "${description}"

Identify:
1. **Actions**: What operations need to be performed? (e.g., create, read, update, monitor, sync)
2. **Systems**: Which platforms are involved? Use exact names (e.g., 'github', 'salesforce', 'jira', 'slack')
3. **Required Servers**: Which MCP servers would provide these capabilities? Be specific (e.g., "GitHub MCP Server", "Salesforce MCP Server")
4. **Required Tools**: What specific tools/functions are needed? BE VERY SELECTIVE - only list tools that are ABSOLUTELY necessary

Example:
Workflow: "Create Salesforce case when GitHub issue with bug label is created"
- Actions: ["monitor", "create"]
- Systems: ["github", "salesforce"]  
- Required Servers: [
    {"serverName": "GitHub MCP Server", "reason": "To monitor issues", "priority": "required"},
    {"serverName": "Salesforce MCP Server", "reason": "To create cases", "priority": "required"}
  ]
- Required Tools: [
    {"toolName": "search_issues", "serverName": "GitHub MCP Server", "purpose": "Find issues with bug label", "priority": "required"},
    {"toolName": "salesforce_dml_records", "serverName": "Salesforce MCP Server", "purpose": "Create new case", "priority": "required"}
  ]

CRITICAL: Be selective. Don't recommend tools that aren't directly needed. Prefer main servers over specialized variants (e.g., use "Salesforce MCP Server" not "Salesforce Admin" or "Salesforce DevOps" unless specifically needed).`;

      const result = await structuredLlm.invoke(prompt);

      // Convert AI result to WorkflowIntent format
      return {
        rawDescription: description,
        parsedActions: result.parsedActions,
        detectedEntities: result.requiredTools.map((tool) => ({
          type: "action" as const,
          value: tool.toolName,
          confidence:
            tool.priority === "required"
              ? 1.0
              : tool.priority === "recommended"
              ? 0.7
              : 0.4,
        })),
        keywords: [...result.parsedActions, ...result.detectedSystems],
        complexity: result.complexity,
        estimatedSteps: result.estimatedSteps,
      };
    } catch (error) {
      console.error("WatsonX analysis failed, using fallback:", error);
      return this.analyzeIntent(description);
    }
  }

  /**
   * Analyzes user intent and extracts workflow components (pattern matching fallback)
   */
  analyzeIntent(description: string): WorkflowIntent {
    const keywords = this.extractKeywords(description);
    const parsedActions = this.extractActions(description);
    const detectedEntities = this.detectEntities(description);
    const complexity = this.assessComplexity(description, parsedActions.length);

    return {
      rawDescription: description,
      parsedActions,
      detectedEntities,
      keywords,
      complexity,
      estimatedSteps: Math.max(parsedActions.length, 1),
    };
  }

  /**
   * ADVANCED MULTI-STAGE RECOMMENDATION SYSTEM
   * 
   * Uses workflow graph decomposition, pattern matching, compatibility analysis,
   * and multi-factor scoring for superior tool recommendations
   */
  async recommendToolsAdvanced(
    intent: WorkflowIntent,
    availableServers: MCPServer[]
  ): Promise<ToolRecommendation[]> {
    console.log("[WorkflowAnalysis] Starting advanced multi-stage recommendation...");
    
    try {
      // STAGE 1: Decompose workflow into task graph
      console.log("[WorkflowAnalysis] Stage 1: Decomposing workflow into task graph");
      const workflowGraph = await workflowGraphService.decomposeWorkflow(intent.rawDescription);
      console.log(`[WorkflowAnalysis] Generated ${workflowGraph.tasks.length} tasks, complexity: ${workflowGraph.complexity}`);
      
      // STAGE 2: Match workflow patterns
      console.log("[WorkflowAnalysis] Stage 2: Matching workflow patterns");
      const matchedPatterns = toolCompatibilityService.matchWorkflowPatterns(
        workflowGraph.tasks,
        0.6 // Min similarity threshold
      );
      console.log(`[WorkflowAnalysis] Matched ${matchedPatterns.length} workflow patterns`);
      
      // STAGE 3: Task-specific tool retrieval with multi-factor scoring
      console.log("[WorkflowAnalysis] Stage 3: Task-specific tool retrieval");
      const taskRecommendations = await this.getTaskSpecificRecommendations(
        workflowGraph,
        matchedPatterns,
        availableServers
      );
      
      // STAGE 4: Apply compatibility boosting
      console.log("[WorkflowAnalysis] Stage 4: Applying compatibility boosting");
      const compatibilityBoosted = this.applyCompatibilityBoosting(taskRecommendations);
      
      // STAGE 5: LLM validation and refinement
      console.log("[WorkflowAnalysis] Stage 5: LLM validation");
      const validated = await this.validateWithLLM(compatibilityBoosted, intent, availableServers);
      
      console.log(`[WorkflowAnalysis] Advanced recommendation complete: ${validated.length} servers recommended`);
      return validated;
      
    } catch (error) {
      console.error("[WorkflowAnalysis] Advanced recommendation failed, falling back:", error);
      // Fallback to standard recommendation
      return this.recommendTools(intent, availableServers);
    }
  }

  /**
   * Get task-specific tool recommendations using vector search and pattern matching
   */
  private async getTaskSpecificRecommendations(
    workflowGraph: WorkflowGraph,
    matchedPatterns: { pattern: WorkflowPattern; similarity: number }[],
    availableServers: MCPServer[]
  ): Promise<Map<string, {
    server: MCPServer;
    tools: Map<string, { score: number; reasons: string[]; taskIds: string[] }>;
    confidence: number;
  }>> {
    const serverMap = new Map<string, {
      server: MCPServer;
      tools: Map<string, { score: number; reasons: string[]; taskIds: string[] }>;
      confidence: number;
    }>();

    // Process each task in the workflow graph
    for (let taskIndex = 0; taskIndex < workflowGraph.tasks.length; taskIndex++) {
      const task = workflowGraph.tasks[taskIndex];
      console.log(`[WorkflowAnalysis] Processing task ${task.id}: ${task.action} ${task.entity}`);
      
      // Get tools recommended by patterns
      const patternTools = toolCompatibilityService.getToolsForTask(task, taskIndex, matchedPatterns);
      
      // Get tools from vector search
      const vectorResults = await vectorSearchService.hybridSearch(
        task.description,
        task.keywords,
        10 // Top 10 per task
      );
      
      // Combine pattern-based and vector-based recommendations
      for (const vectorResult of vectorResults) {
        const server = availableServers.find(s => s.id === vectorResult.serverId);
        if (!server) continue;
        
        if (!serverMap.has(server.id)) {
          serverMap.set(server.id, {
            server,
            tools: new Map(),
            confidence: 0,
          });
        }
        
        const entry = serverMap.get(server.id)!;
        
        if (vectorResult.matchType === "tool" && vectorResult.matchedToolName) {
          const toolName = vectorResult.matchedToolName;
          
          // Calculate multi-factor score
          const vectorScore = vectorResult.score; // 0-1 from hybrid search
          
          // Get pattern-based probability
          const patternTool = patternTools.find(pt => 
            pt.tool === `${server.id}.${toolName}` || pt.tool.endsWith(`.${toolName}`)
          );
          const patternScore = patternTool?.probability || 0;
          
          // Task alignment score (how well tool matches task action/entity)
          const taskAlignmentScore = this.calculateTaskAlignment(task, vectorResult);
          
          // Multi-factor scoring
          const multiFactorScore = (
            vectorScore * 0.35 +          // Semantic similarity
            patternScore * 0.30 +          // Pattern-based probability
            taskAlignmentScore * 0.25 +    // Task alignment
            task.confidence * 0.10         // Task interpretation confidence
          );
          
          const normalizedScore = multiFactorScore * 100;
          
          // Only include tools with decent scores
          if (normalizedScore > 20) {
            const existing = entry.tools.get(toolName);
            const reasons = [
              `Task: ${task.action} ${task.entity}`,
              ...(patternTool?.sources || []),
            ];
            
            if (existing) {
              // Update with better score
              if (normalizedScore > existing.score) {
                existing.score = normalizedScore;
              }
              existing.reasons.push(...reasons);
              existing.taskIds.push(task.id);
            } else {
              entry.tools.set(toolName, {
                score: normalizedScore,
                reasons,
                taskIds: [task.id],
              });
            }
            
            console.log(`[WorkflowAnalysis] Added ${toolName} to ${server.name} (score: ${normalizedScore.toFixed(2)}, task: ${task.id})`);
          }
        }
        
        // Update server confidence
        entry.confidence = Math.max(entry.confidence, vectorResult.score);
      }
    }

    return serverMap;
  }

  /**
   * Calculate how well a tool aligns with a task's action and entity
   */
  private calculateTaskAlignment(task: TaskNode, result: { matchedToolDescription?: string }): number {
    if (!result.matchedToolDescription) return 0.5;
    
    const description = result.matchedToolDescription.toLowerCase();
    const action = task.action.toLowerCase();
    const entity = task.entity.toLowerCase();
    
    let score = 0;
    
    // Check if action appears in tool description
    if (description.includes(action)) {
      score += 0.5;
    }
    
    // Check if entity appears in tool description
    if (description.includes(entity)) {
      score += 0.5;
    }
    
    // Check for keyword matches
    const matchingKeywords = task.keywords.filter(kw => 
      description.includes(kw.toLowerCase())
    ).length;
    
    score += Math.min(matchingKeywords / task.keywords.length, 0.3);
    
    return Math.min(score, 1.0);
  }

  /**
   * Apply compatibility boosting based on tool dependencies
   */
  private applyCompatibilityBoosting(
    serverMap: Map<string, { server: MCPServer; tools: Map<string, { score: number; reasons: string[]; taskIds: string[] }>; confidence: number }>
  ): ToolRecommendation[] {
    const recommendations: ToolRecommendation[] = [];
    
    // Get all selected tools for dependency analysis
    const allSelectedTools: string[] = [];
    for (const [serverId, entry] of serverMap.entries()) {
      for (const toolName of entry.tools.keys()) {
        allSelectedTools.push(`${serverId}.${toolName}`);
      }
    }
    
    for (const [serverId, entry] of serverMap.entries()) {
      const toolArray = Array.from(entry.tools.entries())
        .map(([toolName, data]) => {
          // Calculate dependency boost
          const dependencyBoost = toolCompatibilityService.calculateDependencyBoost(
            `${serverId}.${toolName}`,
            allSelectedTools
          );
          
          // Apply boost to score
          const boostedScore = data.score + (dependencyBoost * 100);
          
          return {
            toolName,
            score: Math.min(boostedScore, 100),
            reasons: data.reasons,
            taskIds: data.taskIds,
          };
        })
        .filter(t => t.score > 25) // Filter out low-scoring tools after boost
        .sort((a, b) => b.score - a.score)
        .slice(0, 8); // Top 8 tools per server
      
      if (toolArray.length >= 2 || (toolArray.length === 1 && toolArray[0].score > 70)) {
        // Calculate server confidence from top 3 tools
        const top3Scores = toolArray.slice(0, 3).map(t => t.score);
        const avgScore = top3Scores.reduce((sum, s) => sum + s, 0) / top3Scores.length;
        const maxScore = Math.max(...top3Scores);
        const serverConfidence = avgScore * 0.7 + maxScore * 0.3;
        
        const tools = toolArray.map(t => {
          const tool = entry.server.tools.find(st => st.name === t.toolName);
          return {
            name: t.toolName,
            description: tool?.description || t.toolName,
            parameters: tool?.parameters || [],
            matchedKeywords: [],
            usageInWorkflow: t.reasons.join("; "),
            required: t.score > 70,
          };
        });
        
        recommendations.push({
          serverId: entry.server.id,
          serverName: entry.server.name,
          tools,
          reason: `Matches workflow tasks: ${[...new Set(toolArray.flatMap(t => t.taskIds))].join(", ")}`,
          confidence: serverConfidence,
          category: entry.server.category || "General",
        });
      }
    }
    
    // Sort by confidence
    recommendations.sort((a, b) => b.confidence - a.confidence);
    
    console.log(`[WorkflowAnalysis] Generated ${recommendations.length} server recommendations after compatibility boosting`);
    return recommendations;
  }

  /**
   * Validate recommendations with LLM and adjust confidence
   */
  private async validateWithLLM(
    recommendations: ToolRecommendation[],
    intent: WorkflowIntent,
    availableServers: MCPServer[]
  ): Promise<ToolRecommendation[]> {
    // If LLM is not available, return as-is
    if (!process.env.WATSONX_API_KEY || !process.env.WATSONX_PROJECT_ID) {
      console.log("[WorkflowAnalysis] LLM validation skipped (no credentials)");
      return recommendations.filter(r => r.confidence > 40).slice(0, 6);
    }
    
    try {
      // Get LLM recommendations
      const llmResults = await this.recommendToolsWithAI(intent, availableServers);
      
      // Merge with existing recommendations
      const merged = this.combineRecommendations(
        recommendations.map(r => ({ ...r, confidence: r.confidence * 0.8 })), // 80% weight
        llmResults.map(r => ({ ...r, confidence: r.confidence * 0.2 }))        // 20% weight
      );
      
      console.log(`[WorkflowAnalysis] LLM validation complete: ${merged.length} final recommendations`);
      return merged;
      
    } catch (error) {
      console.error("[WorkflowAnalysis] LLM validation failed:", error);
      return recommendations.filter(r => r.confidence > 40).slice(0, 6);
    }
  }

  /**
   * Recommends tools using HYBRID APPROACH:
   * 1. Vector search for semantic similarity (70% weight)
   * 2. AI/pattern matching for comprehensive analysis (30% weight)
```
   */
  async recommendTools(
    intent: WorkflowIntent,
    availableServers: MCPServer[]
  ): Promise<ToolRecommendation[]> {
    try {
      // Step 1: Use vector search for semantic similarity
      const vectorResults = await this.getVectorSearchResults(intent, availableServers);
      
      // Step 2: Get traditional AI/pattern recommendations
      let traditionalResults: ToolRecommendation[] = [];
      
      // Try AI-powered recommendation first
      if (process.env.WATSONX_API_KEY && process.env.WATSONX_PROJECT_ID) {
        traditionalResults = await this.recommendToolsWithAI(intent, availableServers);
      } else {
        // Fallback to pattern matching
        traditionalResults = await this.recommendToolsWithPatternMatching(intent, availableServers);
      }
      
      // Step 3: Combine results with hybrid scoring (70% vector, 30% traditional)
      return this.combineRecommendations(vectorResults, traditionalResults);
      
    } catch (error) {
      console.error("Hybrid recommendation failed, using fallback:", error);
      // Fallback to pattern matching if everything fails
      return this.recommendToolsWithPatternMatching(intent, availableServers);
    }
  }

  /**
   * Get vector search results for semantic similarity
   */
  private async getVectorSearchResults(
    intent: WorkflowIntent,
    availableServers: MCPServer[]
  ): Promise<ToolRecommendation[]> {
    try {
      // Initialize vector search if needed
      try {
        await vectorSearchService.initialize();
      } catch (error) {
        console.log("[WorkflowAnalysis] Vector search initialization failed:", error);
        return [];
      }

      // Check if vector search is ready
      if (!vectorSearchService.isReady()) {
        console.log("[WorkflowAnalysis] Vector search not ready, skipping");
        return [];
      }

      // Perform hybrid vector search
      const searchResults = await vectorSearchService.hybridSearch(
        intent.rawDescription,
        intent.keywords,
        20 // Get top 20 results
      );

      console.log(`[WorkflowAnalysis] Vector search returned ${searchResults.length} results`);

      // Debug: Log available server IDs
      console.log(`[WorkflowAnalysis] Available server IDs:`, availableServers.map(s => s.id).slice(0, 5));
      if (searchResults.length > 0) {
        console.log(`[WorkflowAnalysis] Vector search result IDs:`, searchResults.map(r => r.serverId).slice(0, 5));
      }

      // Group by server and collect tools
      const serverMap = new Map<string, {
        server: MCPServer;
        tools: Map<string, { score: number; description: string }>; // Track tool scores
        maxScore: number;
        reasons: string[];
      }>();

      for (const result of searchResults) {
        console.log(`[WorkflowAnalysis] Processing result: serverId=${result.serverId}, matchType=${result.matchType}, score=${result.score}`);
        
        const server = availableServers.find(s => s.id === result.serverId);
        if (!server) {
          console.log(`[WorkflowAnalysis] Server ${result.serverId} not in available servers, skipping`);
          continue;
        }

        if (!serverMap.has(result.serverId)) {
          serverMap.set(result.serverId, {
            server,
            tools: new Map(),
            maxScore: result.score,
            reasons: [],
          });
          console.log(`[WorkflowAnalysis] Added ${result.serverId} to serverMap with score ${result.score}`);
        }

        const entry = serverMap.get(result.serverId)!;
        
        // Add matched tool if it's a tool match with decent score
        if (result.matchType === "tool" && result.matchedToolName) {
          // Score is now 0-1 range from hybrid search, convert to 0-100
          const normalizedScore = result.score * 100;
          
          // More lenient threshold: include tools with >20% relevance (score > 0.2)
          // This ensures we capture relevant tools from hybrid BM25+vector search
          if (result.score > 0.2) {
            entry.tools.set(result.matchedToolName, {
              score: normalizedScore,
              description: result.matchedToolDescription || "",
            });
            entry.reasons.push(`Tool "${result.matchedToolName}" matches workflow requirements`);
            console.log(`[WorkflowAnalysis] Added tool ${result.matchedToolName} to ${result.serverId} (score: ${normalizedScore.toFixed(2)})`);
          } else {
            console.log(`[WorkflowAnalysis] Skipped low-score tool ${result.matchedToolName} (score: ${result.score.toFixed(3)})`);
          }
        } else if (result.matchType === "server") {
          // Server-level match - add reason but no specific tool
          entry.reasons.push(`Server semantically matches workflow requirements`);
          console.log(`[WorkflowAnalysis] Added server-level match for ${result.serverId}`);
        } else {
          console.log(`[WorkflowAnalysis] No match added: matchType=${result.matchType}, toolName=${result.matchedToolName}, reasons=${entry.reasons.length}`);
        }
        
        // Update max score
        entry.maxScore = Math.max(entry.maxScore, result.score);
      }

      console.log(`[WorkflowAnalysis] ServerMap has ${serverMap.size} entries`);

      // Convert to recommendations
      const recommendations: ToolRecommendation[] = [];

      for (const [, entry] of serverMap.entries()) {
        // Sort tools by score and map to recommendation format
        const matchedTools = Array.from(entry.tools.entries())
          .sort((a, b) => b[1].score - a[1].score) // Sort by score descending
          .slice(0, 5) // Limit to top 5 most relevant tools
          .map(([toolName, toolData]) => {
            const tool = entry.server.tools.find(t => t.name === toolName);
            if (!tool) return null;
            
            return {
              name: tool.name,
              description: tool.description || tool.name,
              parameters: tool.parameters || [],
              matchedKeywords: intent.keywords,
              usageInWorkflow: tool.description || `Use ${tool.name}`,
              required: toolData.score > 80, // High score = required
            };
          })
          .filter((t): t is NonNullable<typeof t> => t !== null);

        // Create recommendation if we have matched tools OR if server itself is a good match
        // Require at least 2 relevant tools (>20% score each) OR 1 tool with very high score (>80%)
        const hasMultipleTools = matchedTools.length >= 2;
        const hasSingleHighScoreTool = matchedTools.length === 1 && matchedTools[0].required; // required = score > 80
        const hasStrongServerMatch = entry.reasons.length > 0 && entry.maxScore > 0.6;
        
        if (hasMultipleTools || hasSingleHighScoreTool || hasStrongServerMatch) {
          // Calculate confidence based on AVERAGE of top 3 tools (not just max)
          // This prevents servers with 1 high-scoring tool from dominating
          const toolScores = Array.from(entry.tools.values())
            .map(t => t.score)
            .sort((a, b) => b - a)
            .slice(0, 3); // Top 3 tools
          
          const avgToolScore = toolScores.length > 0 
            ? toolScores.reduce((sum, score) => sum + score, 0) / toolScores.length
            : entry.maxScore * 100;
          
          // Blend average tool score (70%) with max score (30%) for balanced confidence
          const normalizedScore = (avgToolScore * 0.7) + (entry.maxScore * 100 * 0.3);
          
          recommendations.push({
            serverId: entry.server.id,
            serverName: entry.server.name,
            tools: matchedTools, // Already limited to top 5
            reason: entry.reasons.slice(0, 5).join("; ") || "Semantically relevant to workflow", // Limit reason length
            confidence: normalizedScore,
            category: entry.server.category || "General",
          });
        }
      }

      console.log(`[WorkflowAnalysis] Vector search produced ${recommendations.length} server recommendations`);
      return recommendations;
      
    } catch (error) {
      console.error("[WorkflowAnalysis] Vector search failed:", error);
      return [];
    }
  }

  /**
   * Combine vector search and traditional recommendations with hybrid scoring
   */
  private combineRecommendations(
    vectorResults: ToolRecommendation[],
    traditionalResults: ToolRecommendation[]
  ): ToolRecommendation[] {
    console.log(`[WorkflowAnalysis] combineRecommendations called: ${vectorResults.length} vector, ${traditionalResults.length} traditional`);
    console.log(`[WorkflowAnalysis] Vector confidence scores:`, vectorResults.map(r => `${r.serverName}: ${r.confidence.toFixed(2)}`));
    console.log(`[WorkflowAnalysis] Traditional confidence scores:`, traditionalResults.map(r => `${r.serverName}: ${r.confidence.toFixed(2)}`));
    
    const VECTOR_WEIGHT = 0.7; // 70% weight to vector search
    const TRADITIONAL_WEIGHT = 0.3; // 30% weight to traditional methods

    // Create a map for combining results
    const combinedMap = new Map<string, ToolRecommendation & { hybridConfidence: number }>();

    // Add vector results
    for (const rec of vectorResults) {
      combinedMap.set(rec.serverId, {
        ...rec,
        hybridConfidence: rec.confidence * VECTOR_WEIGHT,
      });
    }

    // Merge traditional results
    for (const rec of traditionalResults) {
      const existing = combinedMap.get(rec.serverId);
      
      if (existing) {
        // Combine scores
        existing.hybridConfidence += rec.confidence * TRADITIONAL_WEIGHT;
        
        // Merge tools (avoid duplicates)
        const existingToolNames = new Set(existing.tools.map(t => t.name));
        for (const tool of rec.tools) {
          if (!existingToolNames.has(tool.name)) {
            existing.tools.push(tool);
          }
        }
        
        // Combine reasons
        existing.reason = `${existing.reason}; ${rec.reason}`;
      } else {
        // Add new server with traditional score
        combinedMap.set(rec.serverId, {
          ...rec,
          hybridConfidence: rec.confidence * TRADITIONAL_WEIGHT,
        });
      }
    }

    // Convert to array and sort by hybrid confidence
    const combined = Array.from(combinedMap.values())
      .map(rec => ({
        ...rec,
        confidence: rec.hybridConfidence, // Use hybrid confidence as final confidence
      }))
      .sort((a, b) => b.confidence - a.confidence);

    console.log(`[WorkflowAnalysis] Combined recommendations before filtering:`, 
      combined.map(r => ({ server: r.serverName, confidence: r.confidence.toFixed(2) })));

    // Lower threshold for advanced recommendations (25% instead of 45%)
    // Advanced system already applies multi-factor scoring and compatibility boosting
    const filtered = combined
      .filter(rec => rec.confidence > 25) // More lenient threshold for advanced system
      .slice(0, 6); // Limit to top 6 servers

    console.log(`[WorkflowAnalysis] After >25% filter: ${filtered.length} recommendations`);

    // Limit tools per server to top 5-8
    for (const rec of filtered) {
      if (rec.tools.length > 8) {
        rec.tools = rec.tools.slice(0, 8);
      }
    }

    console.log(`[WorkflowAnalysis] Combined ${vectorResults.length} vector + ${traditionalResults.length} traditional = ${filtered.length} final recommendations`);

    return filtered;
  }

  /**
   * AI-powered tool recommendation - Let LLM do the heavy lifting
   */
  private async recommendToolsWithAI(
    intent: WorkflowIntent,
    availableServers: MCPServer[]
  ): Promise<ToolRecommendation[]> {
    const model = new ChatWatsonx({
      model: process.env.WATSONX_MODEL_ID || "mistralai/mistral-medium-2505",
      watsonxAIAuthType: "iam",
      watsonxAIApikey: process.env.WATSONX_API_KEY!,
      serviceUrl:
        process.env.WATSONX_URL || "https://us-south.ml.cloud.ibm.com",
      version: "2024-05-31",
      projectId: process.env.WATSONX_PROJECT_ID!,
      maxTokens: 2000,
      temperature: 0.2, // Lower temperature for more focused results
    });

    const structuredLlm = model.withStructuredOutput(ToolSelectionSchema);

    // Create a comprehensive list of available servers with their tools
    const serversList = availableServers.map((server) => ({
      id: server.id,
      name: server.name,
      description: server.description,
      category: server.category,
      toolCount: server.tools.length,
      sampleTools: server.tools
        .slice(0, 10) // Show first 10 tools as samples
        .map((t) => ({
          name: t.name,
          description: t.description || t.name,
        })),
      allToolNames: server.tools.map((t) => t.name), // Include all tool names for reference
    }));

    const prompt = `You are an expert at analyzing workflow requirements and selecting the appropriate MCP servers and tools.

WORKFLOW REQUIREMENT:
"${intent.rawDescription}"

DETECTED ACTIONS: ${intent.parsedActions.join(", ")}
DETECTED KEYWORDS: ${intent.keywords.join(", ")}
WORKFLOW COMPLEXITY: ${intent.complexity}

AVAILABLE MCP SERVERS (${availableServers.length} total):
${JSON.stringify(serversList, null, 2)}

CRITICAL INSTRUCTIONS:
1. **Be selective and focused** - Select ONLY servers directly needed for this specific workflow
2. **Quality over quantity** - Aim for 2-5 servers maximum, unless the workflow is genuinely complex
3. **Choose essential tools only** - Select 2-5 tools per server that are absolutely necessary
4. **Avoid tool redundancy** - Don't select multiple similar tools (e.g., if you select "get_file", don't also select "read_file")
5. **High confidence only** - Only include servers with 60%+ confidence
6. **Prioritize explicitly mentioned systems** - If workflow says "GitHub", prioritize GitHub server over generic file servers

CONFIDENCE SCORING:
- 90-100%: System explicitly mentioned in workflow description
- 70-89%: Strong contextual match (e.g., "code analysis" → GitHub)  
- 60-69%: Supporting/complementary tool
- <60%: Don't include

TOOL SELECTION STRATEGY:
- Read/List operations: Choose ONE primary tool (e.g., "list_workflows" not all list_* tools)
- Write/Create operations: Choose ONE primary tool  
- Analysis operations: Choose specific analysis tool needed
- Integration operations: Choose minimal tools for data transfer

EXAMPLE (Good):
Workflow: "Create GitHub issue from Salesforce case"
Selected: 2 servers, 4 tools total
- GitHub MCP Server (95%): create_issue, get_repository  
- Salesforce MCP Server (95%): salesforce_query_records, salesforce_describe_object

EXAMPLE (Bad):
Selecting 10 servers with 50+ tools for simple workflow above

Think carefully. Be selective. Focus on what's truly needed.`;

    const result = await structuredLlm.invoke(prompt);

    // Convert AI result - be more selective with filtering
    return result.selectedServers
      .filter((s) => s.confidence > 60) // Increased threshold back to 60%
      .slice(0, 8) // Cap at 8 servers maximum for any workflow
      .map((selected) => ({
        serverId: selected.serverId,
        serverName: selected.serverName,
        tools: selected.selectedTools.map((tool) => ({
          name: tool.toolName,
          description: tool.purpose,
          parameters: [],
          matchedKeywords: [],
          usageInWorkflow: tool.purpose,
          required: tool.required,
        })),
        reason: selected.reason,
        confidence: selected.confidence,
        category:
          availableServers.find((s) => s.id === selected.serverId)?.category ||
          "General",
      }));
  }

  /**
   * Fallback pattern matching recommendation (when AI is not available)
   */
  private async recommendToolsWithPatternMatching(
    intent: WorkflowIntent,
    availableServers: MCPServer[]
  ): Promise<ToolRecommendation[]> {
    const recommendations: ToolRecommendation[] = [];

    // Identify which systems are mentioned in the description
    const mentionedSystems = this.identifyMentionedSystems(
      intent.rawDescription
    );

    for (const server of availableServers) {
      const matchedTools = this.findMatchingTools(server, intent);

      if (matchedTools.length > 0) {
        const confidence = this.calculateConfidence(
          matchedTools,
          intent.keywords.length,
          server,
          mentionedSystems
        );

        // More selective - only include high confidence matches (>60%)
        if (confidence > 60) {
          // Limit tools per server to top 5 most relevant
          const topTools = matchedTools.slice(0, 5);
          
          recommendations.push({
            serverId: server.id,
            serverName: server.name,
            tools: topTools,
            reason: this.generateRecommendationReason(
              server,
              topTools,
              intent
            ),
            confidence,
            category: server.category,
          });
        }
      }
    }

    // Sort by confidence and limit to top 6 servers
    return recommendations
      .sort((a, b) => {
        // Prioritize by confidence first
        if (b.confidence !== a.confidence) {
          return b.confidence - a.confidence;
        }
        // Then by fewer tools (more focused)
        return a.tools.length - b.tools.length;
      })
      .slice(0, 6); // Cap at 6 servers
  }

  /**
   * Generates a complete workflow from intent and recommendations
   */
  /**
   * Generates a complete workflow from intent and recommendations
   */
  generateWorkflow(
    intent: WorkflowIntent,
    recommendations: ToolRecommendation[]
  ): GeneratedWorkflow {
    const steps: WorkflowStep[] = [];
    const requiredServers = new Set<string>();
    let stepIndex = 0;
    
    // Generate workflow steps with intelligent dependencies
    recommendations.forEach((rec, recIndex) => {
      requiredServers.add(rec.serverId);
      
      // Track the first step from this server for potential parallel execution
      const firstStepInServer = stepIndex;
      
      // Use ALL tools from each recommendation
      rec.tools.forEach((tool, toolIndex) => {
        const actionVerb = this.extractActionVerb(tool, intent, stepIndex);
        
        // Determine dependencies intelligently
        const dependencies = this.determineDependencies(
          stepIndex,
          firstStepInServer,
          toolIndex,
          recIndex,
          tool
        );
        
        steps.push({
          id: `step-${stepIndex + 1}`,
          order: stepIndex + 1,
          action: actionVerb,
          toolName: tool.name,
          serverId: rec.serverId,
          inputs: tool.parameters,
          outputs: [`${tool.name}_result`],
          dependencies,
          description: tool.usageInWorkflow || this.generateStepDescription(tool, rec.serverName, actionVerb),
        });
        
        stepIndex++;
      });
    });

    // Generate workflow name from intent
    const workflowName = this.generateWorkflowName(intent);

    return {
      name: workflowName,
      description: intent.rawDescription,
      steps,
      recommendations,
      estimatedExecutionTime: this.estimateExecutionTime(
        steps.length,
        intent.complexity
      ),
      complexity: intent.complexity,
      requiredServers: Array.from(requiredServers),
    };
  }

  /**
   * Extract action verb from tool intelligently
   */
  private extractActionVerb(tool: RecommendedTool, intent: WorkflowIntent, stepIndex: number): string {
    // Try to use parsed actions first
    if (intent.parsedActions[stepIndex]) {
      return intent.parsedActions[stepIndex];
    }
    
    // Extract from usage description
    if (tool.usageInWorkflow) {
      const firstWord = tool.usageInWorkflow.split(' ')[0].toLowerCase();
      if (firstWord.length > 2 && /^[a-z]+$/.test(firstWord)) {
        return firstWord;
      }
    }
    
    // Extract from tool name (e.g., "create_file" -> "create")
    const nameParts = tool.name.split('_');
    if (nameParts.length > 0 && nameParts[0].length > 2) {
      return nameParts[0];
    }
    
    return 'execute';
  }

  /**
   * Generate clear step description
   */
  private generateStepDescription(tool: RecommendedTool, serverName: string, actionVerb: string): string {
    const toolNameReadable = tool.name.replace(/_/g, ' ');
    return `${actionVerb.charAt(0).toUpperCase() + actionVerb.slice(1)} using ${toolNameReadable} from ${serverName}`;
  }

  /**
   * Determine intelligent dependencies between steps
   */
  private determineDependencies(
    currentStepIndex: number,
    firstStepInServer: number,
    toolIndexInServer: number,
    serverIndex: number,
    currentTool: RecommendedTool
  ): string[] {
    const dependencies: string[] = [];
    
    // First step has no dependencies
    if (currentStepIndex === 0) {
      return [];
    }
    
    // For data modification tools, depend on previous data retrieval
    const isModification = /create|update|delete|write|modify/i.test(currentTool.name);
    const isRetrieval = /list|get|search|find|read|fetch/i.test(currentTool.name);
    
    if (isModification) {
      // Modification steps should wait for retrieval steps
      for (let i = 0; i < currentStepIndex; i++) {
        const prevStep = `step-${i + 1}`;
        // Add dependency on the most recent retrieval step
        if (i >= firstStepInServer - 3 && i < currentStepIndex) {
          dependencies.push(prevStep);
        }
      }
      // If no specific dependencies found, depend on immediate previous
      if (dependencies.length === 0 && currentStepIndex > 0) {
        dependencies.push(`step-${currentStepIndex}`);
      }
    } else if (toolIndexInServer > 0) {
      // Within same server, tools typically depend on previous tool from same server
      dependencies.push(`step-${currentStepIndex}`);
    } else if (serverIndex > 0) {
      // First tool of a new server might be independent or depend on previous server's output
      // For parallel execution potential, don't add dependency unless it's clearly sequential
      const prevServerLastStep = currentStepIndex;
      if (isRetrieval) {
        // Retrieval operations can often run in parallel - no dependency
        // But if it's late in the workflow, it might need earlier data
        if (currentStepIndex > 3) {
          dependencies.push(`step-${prevServerLastStep}`);
        }
      } else {
        // Non-retrieval operations likely need previous context
        dependencies.push(`step-${prevServerLastStep}`);
      }
    }
    
    return dependencies;
  }

  /**
   * Validates if a workflow can be executed with available tools
   */
  validateWorkflow(workflow: GeneratedWorkflow): {
    isValid: boolean;
    errors: string[];
    warnings: string[];
  } {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Check if there are any steps
    if (workflow.steps.length === 0) {
      errors.push(
        "Workflow has no steps. Unable to generate executable workflow."
      );
    }

    // Check for missing tool implementations
    const toolsWithoutServers = workflow.steps.filter(
      (step) => !workflow.requiredServers.includes(step.serverId)
    );

    if (toolsWithoutServers.length > 0) {
      errors.push(
        `Some tools reference missing servers: ${toolsWithoutServers
          .map((t) => t.toolName)
          .join(", ")}`
      );
    }

    // Check for circular dependencies
    const hasCycles = this.detectCyclicDependencies(workflow.steps);
    if (hasCycles) {
      errors.push("Workflow contains circular dependencies");
    }

    // Warnings for complex workflows
    if (workflow.steps.length > 10) {
      warnings.push(
        "Workflow has many steps. Consider breaking into smaller workflows."
      );
    }

    if (workflow.requiredServers.length > 5) {
      warnings.push(
        "Workflow requires many servers. This may impact performance."
      );
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
    };
  }

  // Private helper methods

  private extractKeywords(description: string): string[] {
    const commonWords = new Set([
      "a",
      "an",
      "the",
      "to",
      "from",
      "in",
      "on",
      "at",
      "for",
      "with",
      "and",
      "or",
      "when",
      "if",
      "then",
      "that",
      "this",
      "these",
      "those",
      "i",
      "want",
      "need",
      "should",
      "would",
      "could",
      "can",
      "will",
    ]);

    return description
      .toLowerCase()
      .replace(/[^\w\s]/g, " ")
      .split(/\s+/)
      .filter((word) => word.length > 2 && !commonWords.has(word))
      .filter((word, index, self) => self.indexOf(word) === index); // Remove duplicates
  }

  private detectEntities(description: string): WorkflowEntity[] {
    const entities: WorkflowEntity[] = [];

    // Detect systems
    for (const [system, pattern] of Object.entries(this.systemPatterns)) {
      if (pattern.test(description)) {
        entities.push({
          type: "system",
          value: system,
          confidence: 0.9,
        });
      }
    }

    return entities;
  }

  /**
   * Identifies which systems/platforms are explicitly mentioned in the description
   */
  private identifyMentionedSystems(description: string): string[] {
    const mentioned: string[] = [];
    const lowerDesc = description.toLowerCase();

    // Check for explicit system mentions
    if (lowerDesc.includes("github")) mentioned.push("github");
    if (lowerDesc.includes("salesforce") || lowerDesc.includes("sfdc"))
      mentioned.push("salesforce");
    if (lowerDesc.includes("jira") || lowerDesc.includes("atlassian"))
      mentioned.push("jira");
    if (lowerDesc.includes("slack")) mentioned.push("slack");
    if (lowerDesc.includes("box")) mentioned.push("box");
    if (lowerDesc.includes("milvus") || lowerDesc.includes("vector"))
      mentioned.push("milvus");
    if (lowerDesc.includes("confluence")) mentioned.push("confluence");

    return mentioned;
  }

  /**
   * Checks if a server is relevant to the mentioned systems
   */
  private isServerRelevant(
    server: MCPServer,
    mentionedSystems: string[]
  ): boolean {
    const serverNameLower = server.name.toLowerCase();
    const serverDescLower = server.description.toLowerCase();

    // Check if any mentioned system matches the server
    return mentionedSystems.some((system) => {
      // Direct name match
      if (serverNameLower.includes(system)) return true;

      // Special handling for Salesforce variants
      if (system === "salesforce") {
        // Only include the main Salesforce server, not admin/devops/business variants
        // unless they're specifically needed
        if (
          serverNameLower.includes("salesforce") &&
          !serverNameLower.includes("admin") &&
          !serverNameLower.includes("devops") &&
          !serverNameLower.includes("business") &&
          !serverNameLower.includes("developer")
        ) {
          return true;
        }
      }

      // Description match
      if (serverDescLower.includes(system)) return true;

      return false;
    });
  }

  private extractActions(description: string): string[] {
    const actions: string[] = [];

    for (const [action, pattern] of Object.entries(this.actionPatterns)) {
      if (pattern.test(description)) {
        actions.push(action);
      }
    }

    return actions.length > 0 ? actions : ["process"];
  }

  private assessComplexity(
    description: string,
    actionCount: number
  ): "simple" | "moderate" | "complex" {
    const wordCount = description.split(/\s+/).length;
    const hasConditionals = /if|when|unless|depends on/i.test(description);
    const hasMultipleSystems =
      (description.match(/and|with|using/gi) || []).length > 2;

    if (actionCount <= 2 && wordCount < 30 && !hasConditionals) {
      return "simple";
    } else if (actionCount <= 4 && wordCount < 60 && !hasMultipleSystems) {
      return "moderate";
    } else {
      return "complex";
    }
  }

  private findMatchingTools(
    server: MCPServer,
    intent: WorkflowIntent
  ): RecommendedTool[] {
    const matchedTools: RecommendedTool[] = [];

    for (const tool of server.tools) {
      const toolText = `${tool.name} ${tool.description}`.toLowerCase();
      const matchedKeywords = intent.keywords.filter((keyword) =>
        toolText.includes(keyword.toLowerCase())
      );

      // Also check if tool matches detected actions
      const matchedActions = intent.parsedActions.filter((action) => {
        const actionPattern =
          this.actionPatterns[action as keyof typeof this.actionPatterns];
        return (
          actionPattern &&
          actionPattern.test(tool.name + " " + tool.description)
        );
      });

      // Calculate relevance score for this tool
      const relevanceScore = matchedKeywords.length * 2 + matchedActions.length;

      // Balanced threshold: include tools with relevance score >= 2
      if (relevanceScore >= 2) {
        matchedTools.push({
          name: tool.name,
          description: tool.description,
          parameters: tool.parameters || [],
          matchedKeywords: [...matchedKeywords, ...matchedActions],
          usageInWorkflow: this.generateUsageDescription(tool, matchedActions),
          required: matchedKeywords.length >= 2 || matchedActions.length >= 1,
        });
      }
    }

    // Sort by relevance and return top 10 tools max per server
    return matchedTools
      .sort((a, b) => {
        const scoreA = a.matchedKeywords.length + (a.required ? 10 : 0);
        const scoreB = b.matchedKeywords.length + (b.required ? 10 : 0);
        return scoreB - scoreA;
      })
      .slice(0, 10); // Limit to top 10 tools per server
  }

  private calculateConfidence(
    matchedTools: RecommendedTool[],
    totalKeywords: number,
    server: MCPServer,
    mentionedSystems: string[]
  ): number {
    if (totalKeywords === 0) return 0;

    const totalMatches = matchedTools.reduce(
      (sum, tool) => sum + tool.matchedKeywords.length,
      0
    );

    // Calculate base confidence
    const matchRatio = Math.min(totalMatches / totalKeywords, 1);
    let confidence = matchRatio * 100;

    // Boost confidence if server is explicitly mentioned
    const serverNameLower = server.name.toLowerCase();
    const isMentioned = mentionedSystems.some((sys) =>
      serverNameLower.includes(sys)
    );
    if (isMentioned) {
      confidence += 30;
    }

    // Penalize servers with too many tools (we want focused tools)
    if (matchedTools.length > 10) {
      confidence -= 10;
    }

    return Math.min(Math.round(confidence), 100);
  }

  private generateRecommendationReason(
    server: MCPServer,
    tools: RecommendedTool[],
    intent: WorkflowIntent
  ): string {
    const requiredCount = tools.filter((t) => t.required).length;
    const mainActions = intent.parsedActions.slice(0, 2).join(" and ");

    if (requiredCount > 0) {
      return `Essential for ${mainActions}. Provides ${requiredCount} required tool${
        requiredCount > 1 ? "s" : ""
      }.`;
    } else {
      return `Useful for ${mainActions}. Offers ${tools.length} relevant tool${
        tools.length > 1 ? "s" : ""
      }.`;
    }
  }

  private generateUsageDescription(
    tool: { name: string; description?: string },
    matchedActions: string[]
  ): string {
    if (matchedActions.length > 0) {
      const action = matchedActions[0];
      return `${action.charAt(0).toUpperCase() + action.slice(1)} ${tool.name.replace(/_/g, ' ')}`;
    }
    // Extract meaningful description without "can be used to"
    if (tool.description) {
      // Remove common prefixes
      const cleaned = tool.description
        .replace(/^(can be used to|used to|use to|allows you to|enables|provides)\s+/i, '')
        .trim();
      return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
    }
    return `Execute ${tool.name.replace(/_/g, ' ')}`;
  }

  private generateWorkflowName(intent: WorkflowIntent): string {
    const actions = intent.parsedActions.slice(0, 2);
    const systems = intent.detectedEntities
      .filter((e) => e.type === "system")
      .map((e) => e.value)
      .slice(0, 2);

    if (systems.length > 0 && actions.length > 0) {
      const actionStr = actions.join("-");
      const systemStr = systems.join("-");
      return `${actionStr}-${systemStr}-workflow`;
    } else if (actions.length > 0) {
      return `${actions.join("-")}-workflow`;
    } else {
      return "custom-workflow";
    }
  }

  private estimateExecutionTime(stepCount: number, complexity: string): string {
    const baseTime = stepCount * 5; // 5 seconds per step base
    const multiplier =
      complexity === "simple" ? 1 : complexity === "moderate" ? 1.5 : 2;
    const totalSeconds = Math.round(baseTime * multiplier);

    if (totalSeconds < 60) {
      return `${totalSeconds} seconds`;
    } else if (totalSeconds < 3600) {
      return `${Math.round(totalSeconds / 60)} minutes`;
    } else {
      const hours = Math.floor(totalSeconds / 3600);
      const minutes = Math.round((totalSeconds % 3600) / 60);
      return minutes > 0
        ? `${hours}h ${minutes}m`
        : `${hours} hour${hours > 1 ? "s" : ""}`;
    }
  }

  private detectCyclicDependencies(steps: WorkflowStep[]): boolean {
    const visited = new Set<string>();
    const recursionStack = new Set<string>();

    const hasCycle = (stepId: string): boolean => {
      visited.add(stepId);
      recursionStack.add(stepId);

      const step = steps.find((s) => s.id === stepId);
      if (!step) return false;

      for (const depId of step.dependencies) {
        if (!visited.has(depId)) {
          if (hasCycle(depId)) return true;
        } else if (recursionStack.has(depId)) {
          return true;
        }
      }

      recursionStack.delete(stepId);
      return false;
    };

    for (const step of steps) {
      if (!visited.has(step.id)) {
        if (hasCycle(step.id)) return true;
      }
    }

    return false;
  }
}

export const workflowAnalysisService = new WorkflowAnalysisService();
