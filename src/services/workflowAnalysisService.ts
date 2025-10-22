import { MCPServer } from "@/types/community";
import { z } from "zod";
import { LLMService } from "./llmService";
import { getDatabase } from "@/lib/db/mongodb";
import type { LLMConfig } from "@/types/llm";
import { ObjectId, type Filter, type Document } from "mongodb";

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
   * Analyzes user intent using configured LLM for better accuracy
   * Falls back to pattern matching if no LLM is configured
   */
  async analyzeIntentWithAI(
    description: string,
    userId?: string
  ): Promise<WorkflowIntent> {
    try {
      // Get user's LLM configuration
      let llmConfig: LLMConfig | null = null;

      if (userId) {
        try {
          const db = await getDatabase();
          // Convert string userId to ObjectId  
          const userObjectId = ObjectId.isValid(userId)
            ? new ObjectId(userId)
            : userId;
          const user = await db
            .collection("users")
            .findOne({ _id: userObjectId } as Filter<Document>);
          if (user?.llmConfig) {
            llmConfig = user.llmConfig;
          }
        } catch (error) {
          console.warn("Failed to fetch user LLM config:", error);
        }
      }

      // If no user config, try to get default from environment
      if (!llmConfig || !llmConfig.enabled) {
        llmConfig = LLMService.getDefaultConfig();
      }

      // If still no valid LLM config, fall back to pattern matching
      if (!llmConfig || !llmConfig.enabled || llmConfig.provider === "none") {
        console.warn("No LLM configured, falling back to pattern matching");
        return this.analyzeIntent(description);
      }

      const model = LLMService.createLLM(llmConfig);
      if (!model) {
        console.warn("Failed to create LLM, falling back to pattern matching");
        return this.analyzeIntent(description);
      }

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
        detectedEntities: result.requiredTools.map(
          (tool: {
            toolName: string;
            purpose: string;
            priority: string;
          }) => ({
            type: "action" as const,
            value: tool.toolName,
            confidence:
              tool.priority === "required"
                ? 1.0
                : tool.priority === "recommended"
                ? 0.7
                : 0.4,
          })
        ),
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
   * Recommends tools using AI to select ONLY the necessary servers and tools
   */
  async recommendTools(
    intent: WorkflowIntent,
    availableServers: MCPServer[],
    userId?: string
  ): Promise<ToolRecommendation[]> {
    try {
      // Get user's LLM configuration
      let llmConfig: LLMConfig | null = null;

      if (userId) {
        try {
          const db = await getDatabase();
          // Convert string userId to ObjectId
          const userObjectId = ObjectId.isValid(userId)
            ? new ObjectId(userId)
            : userId;
          const user = await db
            .collection("users")
            .findOne({ _id: userObjectId } as Filter<Document>);
          if (user?.llmConfig) {
            llmConfig = user.llmConfig;
          }
        } catch (error) {
          console.warn("Failed to fetch user LLM config:", error);
        }
      }

      // If no user config, try to get default from environment
      if (!llmConfig || !llmConfig.enabled) {
        llmConfig = LLMService.getDefaultConfig();
      }

      // Try AI-powered recommendation if LLM is configured
      if (llmConfig && llmConfig.enabled && llmConfig.provider !== "none") {
        return await this.recommendToolsWithAI(
          intent,
          availableServers,
          llmConfig
        );
      }
    } catch (error) {
      console.error("AI recommendation failed, using fallback:", error);
    }

    // Fallback to pattern matching if AI is not available
    return this.recommendToolsWithPatternMatching(intent, availableServers);
  }

  /**
   * AI-powered tool recommendation - Let LLM do the heavy lifting
   */
  private async recommendToolsWithAI(
    intent: WorkflowIntent,
    availableServers: MCPServer[],
    llmConfig: LLMConfig
  ): Promise<ToolRecommendation[]> {
    const model = LLMService.createLLM(llmConfig);
    if (!model) {
      throw new Error("Failed to create LLM model");
    }

    const structuredLlm = model.withStructuredOutput(ToolSelectionSchema);

    // Create a concise list of available servers with their tools
    const serversList = availableServers.map((server) => ({
      id: server.id,
      name: server.name,
      description: server.description,
      category: server.category,
      tools: server.tools
        .map((t) => ({
          name: t.name,
          description: t.description || t.name,
        }))
        .slice(0, 20), // Limit to first 20 tools per server for context
    }));

    const prompt = `You are an expert at selecting the MINIMAL set of MCP servers and tools needed for automation workflows.

WORKFLOW REQUIREMENT:
"${intent.rawDescription}"

AVAILABLE MCP SERVERS:
${JSON.stringify(serversList, null, 2)}

INSTRUCTIONS:
1. Select ONLY the servers that are absolutely necessary for this workflow
2. For each server, select ONLY the specific tools that will be used (typically 2-5 tools per server)
3. Avoid selecting entire server tool suites - be very selective
4. Prioritize servers that are explicitly mentioned in the workflow description
5. For example:
   - "Create Salesforce case from GitHub issue" → Select GitHub server (search_issues, get_issue) + Salesforce server (salesforce_dml_records, salesforce_query_records)
   - NOT all 60+ Salesforce tools or multiple Salesforce server variants

BE EXTREMELY SELECTIVE. Quality over quantity.`;

    const result = await structuredLlm.invoke(prompt);

    // Convert AI result to ToolRecommendation format
    return result.selectedServers
      .filter((s: { confidence: number }) => s.confidence > 50) // Only include high-confidence selections
      .slice(0, 5) // Maximum 5 servers
      .map(
        (selected: {
          serverId: string;
          serverName: string;
          selectedTools: { toolName: string; purpose: string; required: boolean }[];
          reason: string;
          confidence: number;
        }) => ({
          serverId: selected.serverId,
          serverName: selected.serverName,
          tools: selected.selectedTools.map(
            (tool: { toolName: string; purpose: string; required: boolean }) => ({
              name: tool.toolName,
              description: tool.purpose,
              parameters: [],
              matchedKeywords: [],
              usageInWorkflow: tool.purpose,
              required: tool.required,
            })
          ),
          reason: selected.reason,
          confidence: selected.confidence,
          category:
            availableServers.find((s) => s.id === selected.serverId)?.category ||
            "General",
        })
      );
  }

  /**
   * Fallback pattern matching recommendation (when AI is not available)
   */
  private async recommendToolsWithPatternMatching(
    intent: WorkflowIntent,
    availableServers: MCPServer[]
  ): Promise<ToolRecommendation[]> {
    const recommendations: ToolRecommendation[] = [];

    // First, identify which systems are actually mentioned in the description
    const mentionedSystems = this.identifyMentionedSystems(
      intent.rawDescription
    );

    for (const server of availableServers) {
      // Skip servers not related to mentioned systems
      if (
        mentionedSystems.length > 0 &&
        !this.isServerRelevant(server, mentionedSystems)
      ) {
        continue;
      }

      const matchedTools = this.findMatchingTools(server, intent);

      if (matchedTools.length > 0) {
        const confidence = this.calculateConfidence(
          matchedTools,
          intent.keywords.length,
          server,
          mentionedSystems
        );

        // Increased threshold to 50% to be more selective
        if (confidence > 50) {
          recommendations.push({
            serverId: server.id,
            serverName: server.name,
            tools: matchedTools,
            reason: this.generateRecommendationReason(
              server,
              matchedTools,
              intent
            ),
            confidence,
            category: server.category,
          });
        }
      }
    }

    // Sort by confidence and limit to top 5 most relevant servers
    return recommendations
      .sort((a, b) => {
        // Prioritize by confidence first
        if (b.confidence !== a.confidence) {
          return b.confidence - a.confidence;
        }
        // Then by number of matched tools (fewer is better for focused servers)
        return a.tools.length - b.tools.length;
      })
      .slice(0, 5); // Limit to top 5 servers max
  }

  /**
   * Generates a complete workflow from intent and recommendations
   */
  generateWorkflow(
    intent: WorkflowIntent,
    recommendations: ToolRecommendation[]
  ): GeneratedWorkflow {
    const steps: WorkflowStep[] = [];
    const requiredServers = new Set<string>();

    // Generate workflow steps based on parsed actions
    intent.parsedActions.forEach((action, index) => {
      const matchingRecs = recommendations.filter((rec) =>
        rec.tools.some((tool) =>
          tool.usageInWorkflow.toLowerCase().includes(action.toLowerCase())
        )
      );

      if (matchingRecs.length > 0) {
        const bestRec = matchingRecs[0];
        const bestTool = bestRec.tools[0];

        requiredServers.add(bestRec.serverId);

        steps.push({
          id: `step-${index + 1}`,
          order: index + 1,
          action,
          toolName: bestTool.name,
          serverId: bestRec.serverId,
          inputs: bestTool.parameters,
          outputs: [`${bestTool.name}_result`],
          dependencies: index > 0 ? [`step-${index}`] : [],
          description: `${action} using ${bestTool.name} from ${bestRec.serverName}`,
        });
      }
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

      // Stricter threshold: only include tools with relevance score >= 2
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

    return matchedTools;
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
      return `Can be used to ${matchedActions.join(" and ")}`;
    }
    return tool.description || `Execute ${tool.name}`;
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
