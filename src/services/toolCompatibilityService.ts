import { TaskNode, TaskAction, TaskEntity } from "./workflowGraphService";

/**
 * Tool Compatibility and Pattern Matching Service
 * 
 * Manages tool compatibility relationships, workflow patterns,
 * and historical tool usage for intelligent recommendations
 */

// ============================================================================
// TYPE DEFINITIONS
// ============================================================================

/**
 * Tool compatibility relationship
 */
export interface ToolCompatibility {
  toolA: string; // Fully qualified: "server_id.tool_name"
  toolB: string;
  compatibility: number; // 0-1: how well they work together
  dataFlowType: "direct" | "transform" | "aggregate" | "filter";
  commonUseCase: string;
  successRate: number; // 0-1: historical success rate
}

/**
 * Workflow pattern for common task sequences
 */
export interface WorkflowPattern {
  id: string;
  name: string;
  description: string;
  taskPattern: {
    action: TaskAction;
    entity: TaskEntity;
    keywords: string[];
  }[];
  commonTools: {
    tool: string; // "server_id.tool_name"
    probability: number; // 0-1: likelihood of use
    taskIndex: number; // Which task in pattern
  }[];
  successRate: number; // 0-1: historical success
  usageCount: number; // How many times this pattern was used
}

/**
 * Tool usage statistics
 */
export interface ToolStats {
  tool: string;
  server: string;
  totalUsage: number;
  successRate: number;
  averageRating: number;
  commonPairings: { tool: string; frequency: number }[];
  taskTypes: { action: TaskAction; entity: TaskEntity; frequency: number }[];
}

// ============================================================================
// TOOL COMPATIBILITY SERVICE
// ============================================================================

class ToolCompatibilityService {
  // Production-ready compatibility matrix (seed data)
  private compatibilityMatrix: Map<string, ToolCompatibility[]> = new Map();
  
  // Workflow patterns library
  private patterns: WorkflowPattern[] = [];
  
  // Tool usage statistics
  private toolStats: Map<string, ToolStats> = new Map();

  constructor() {
    this.initializeCompatibilityMatrix();
    this.initializeWorkflowPatterns();
  }

  /**
   * Initialize tool compatibility matrix with production data
   */
  private initializeCompatibilityMatrix(): void {
    const compatibilities: ToolCompatibility[] = [
      // GitHub tool compatibilities
      {
        toolA: "github-mcp-server.search_code",
        toolB: "github-mcp-server.create_pull_request",
        compatibility: 0.95,
        dataFlowType: "direct",
        commonUseCase: "Find code issues and create PR to fix",
        successRate: 0.92,
      },
      {
        toolA: "github-mcp-server.search_code",
        toolB: "github-mcp-server.issue_write",
        compatibility: 0.90,
        dataFlowType: "direct",
        commonUseCase: "Search code and report issues",
        successRate: 0.88,
      },
      {
        toolA: "github-mcp-server.list_code_scanning_alerts",
        toolB: "github-mcp-server.issue_write",
        compatibility: 0.93,
        dataFlowType: "transform",
        commonUseCase: "Convert scanning alerts to tracked issues",
        successRate: 0.90,
      },
      {
        toolA: "github-mcp-server.run_workflow",
        toolB: "github-mcp-server.get_workflow_run",
        compatibility: 0.98,
        dataFlowType: "direct",
        commonUseCase: "Run workflow and check status",
        successRate: 0.95,
      },
      {
        toolA: "github-mcp-server.search_pull_requests",
        toolB: "github-mcp-server.request_copilot_review",
        compatibility: 0.87,
        dataFlowType: "direct",
        commonUseCase: "Find PRs and request AI review",
        successRate: 0.85,
      },
      
      // GitHub + Atlassian compatibilities
      {
        toolA: "github-mcp-server.issue_read",
        toolB: "atlassian-mcp-server.jira_create_issue",
        compatibility: 0.85,
        dataFlowType: "transform",
        commonUseCase: "Sync GitHub issues to Jira",
        successRate: 0.82,
      },
      {
        toolA: "github-mcp-server.search_code",
        toolB: "atlassian-mcp-server.confluence_create_page",
        compatibility: 0.80,
        dataFlowType: "transform",
        commonUseCase: "Document code findings in Confluence",
        successRate: 0.78,
      },
      {
        toolA: "github-mcp-server.list_code_scanning_alerts",
        toolB: "atlassian-mcp-server.confluence_create_page",
        compatibility: 0.83,
        dataFlowType: "aggregate",
        commonUseCase: "Create security report in Confluence",
        successRate: 0.80,
      },
      
      // Atlassian tool compatibilities
      {
        toolA: "atlassian-mcp-server.jira_search",
        toolB: "atlassian-mcp-server.jira_update_issue",
        compatibility: 0.95,
        dataFlowType: "direct",
        commonUseCase: "Find and update Jira issues",
        successRate: 0.92,
      },
      {
        toolA: "atlassian-mcp-server.confluence_search",
        toolB: "atlassian-mcp-server.confluence_update_page",
        compatibility: 0.93,
        dataFlowType: "direct",
        commonUseCase: "Find and update documentation",
        successRate: 0.90,
      },
      {
        toolA: "atlassian-mcp-server.jira_get_issue",
        toolB: "atlassian-mcp-server.confluence_create_page",
        compatibility: 0.88,
        dataFlowType: "transform",
        commonUseCase: "Document Jira issue details",
        successRate: 0.85,
      },
      
      // Box tool compatibilities
      {
        toolA: "box-mcp-server.box_search",
        toolB: "box-mcp-server.box_docgen_create_batch_tool",
        compatibility: 0.90,
        dataFlowType: "direct",
        commonUseCase: "Find files and generate documentation",
        successRate: 0.87,
      },
      {
        toolA: "github-mcp-server.search_code",
        toolB: "box-mcp-server.box_upload_tool",
        compatibility: 0.75,
        dataFlowType: "transform",
        commonUseCase: "Upload code artifacts to Box",
        successRate: 0.72,
      },
      
      // Testing and deployment workflows
      {
        toolA: "github-mcp-server.run_workflow",
        toolB: "github-mcp-server.list_code_scanning_alerts",
        compatibility: 0.91,
        dataFlowType: "direct",
        commonUseCase: "Run tests and check for security issues",
        successRate: 0.88,
      },
    ];

    // Build bidirectional compatibility map
    for (const compat of compatibilities) {
      if (!this.compatibilityMatrix.has(compat.toolA)) {
        this.compatibilityMatrix.set(compat.toolA, []);
      }
      if (!this.compatibilityMatrix.has(compat.toolB)) {
        this.compatibilityMatrix.set(compat.toolB, []);
      }
      
      this.compatibilityMatrix.get(compat.toolA)!.push(compat);
      // Add reverse compatibility
      this.compatibilityMatrix.get(compat.toolB)!.push({
        ...compat,
        toolA: compat.toolB,
        toolB: compat.toolA,
      });
    }

    console.log(`[ToolCompatibility] Initialized ${compatibilities.length} compatibility relationships`);
  }

  /**
   * Initialize workflow patterns library with production patterns
   */
  private initializeWorkflowPatterns(): void {
    this.patterns = [
      {
        id: "code_review_workflow",
        name: "Code Review Workflow",
        description: "Analyze code changes, create pull requests, and request reviews",
        taskPattern: [
          { action: "fetch", entity: "code", keywords: ["repository", "changes", "diff"] },
          { action: "analyze", entity: "code", keywords: ["review", "quality", "issues"] },
          { action: "create", entity: "pull_request", keywords: ["pr", "merge", "review"] },
        ],
        commonTools: [
          { tool: "github-mcp-server.search_code", probability: 0.95, taskIndex: 0 },
          { tool: "github-mcp-server.get_repository", probability: 0.90, taskIndex: 0 },
          { tool: "github-mcp-server.list_code_scanning_alerts", probability: 0.85, taskIndex: 1 },
          { tool: "github-mcp-server.create_pull_request", probability: 0.93, taskIndex: 2 },
          { tool: "github-mcp-server.request_copilot_review", probability: 0.80, taskIndex: 2 },
        ],
        successRate: 0.92,
        usageCount: 1250,
      },
      {
        id: "ci_cd_pipeline",
        name: "CI/CD Pipeline Execution",
        description: "Run automated tests and deploy code",
        taskPattern: [
          { action: "run", entity: "test", keywords: ["test", "unittest", "integration"] },
          { action: "run", entity: "workflow", keywords: ["ci", "cd", "pipeline", "deploy"] },
          { action: "monitor", entity: "deployment", keywords: ["status", "health", "logs"] },
        ],
        commonTools: [
          { tool: "github-mcp-server.run_workflow", probability: 0.98, taskIndex: 1 },
          { tool: "github-mcp-server.get_workflow_run", probability: 0.95, taskIndex: 2 },
          { tool: "github-mcp-server.list_code_scanning_alerts", probability: 0.82, taskIndex: 0 },
        ],
        successRate: 0.88,
        usageCount: 980,
      },
      {
        id: "issue_documentation_sync",
        name: "Issue to Documentation Sync",
        description: "Track issues and generate documentation",
        taskPattern: [
          { action: "fetch", entity: "issue", keywords: ["issue", "bug", "ticket"] },
          { action: "analyze", entity: "issue", keywords: ["triage", "categorize", "priority"] },
          { action: "create", entity: "documentation", keywords: ["docs", "wiki", "confluence"] },
        ],
        commonTools: [
          { tool: "github-mcp-server.issue_read", probability: 0.93, taskIndex: 0 },
          { tool: "github-mcp-server.search_pull_requests", probability: 0.78, taskIndex: 0 },
          { tool: "atlassian-mcp-server.confluence_create_page", probability: 0.90, taskIndex: 2 },
          { tool: "atlassian-mcp-server.confluence_update_page", probability: 0.75, taskIndex: 2 },
        ],
        successRate: 0.85,
        usageCount: 720,
      },
      {
        id: "security_audit_workflow",
        name: "Security Audit and Reporting",
        description: "Scan code for security issues and generate reports",
        taskPattern: [
          { action: "run", entity: "test", keywords: ["security", "scan", "vulnerability"] },
          { action: "analyze", entity: "code", keywords: ["security", "audit", "compliance"] },
          { action: "create", entity: "documentation", keywords: ["report", "findings", "documentation"] },
        ],
        commonTools: [
          { tool: "github-mcp-server.list_code_scanning_alerts", probability: 0.97, taskIndex: 0 },
          { tool: "github-mcp-server.get_code_scanning_alert", probability: 0.90, taskIndex: 1 },
          { tool: "atlassian-mcp-server.confluence_create_page", probability: 0.88, taskIndex: 2 },
          { tool: "github-mcp-server.issue_write", probability: 0.82, taskIndex: 2 },
        ],
        successRate: 0.90,
        usageCount: 650,
      },
      {
        id: "code_analysis_documentation",
        name: "Code Analysis and Documentation",
        description: "Analyze codebase and generate technical documentation",
        taskPattern: [
          { action: "search", entity: "code", keywords: ["search", "find", "query", "analyze"] },
          { action: "analyze", entity: "code", keywords: ["complexity", "quality", "metrics"] },
          { action: "generate", entity: "documentation", keywords: ["docs", "readme", "wiki"] },
        ],
        commonTools: [
          { tool: "github-mcp-server.search_code", probability: 0.96, taskIndex: 0 },
          { tool: "github-mcp-server.get_repository", probability: 0.85, taskIndex: 0 },
          { tool: "atlassian-mcp-server.confluence_create_page", probability: 0.92, taskIndex: 2 },
          { tool: "box-mcp-server.box_docgen_create_batch_tool", probability: 0.75, taskIndex: 2 },
        ],
        successRate: 0.87,
        usageCount: 580,
      },
      {
        id: "jira_github_sync",
        name: "Jira-GitHub Synchronization",
        description: "Sync issues between Jira and GitHub",
        taskPattern: [
          { action: "fetch", entity: "issue", keywords: ["issue", "jira", "ticket"] },
          { action: "create", entity: "issue", keywords: ["github", "create", "sync"] },
          { action: "update", entity: "issue", keywords: ["status", "sync", "update"] },
        ],
        commonTools: [
          { tool: "atlassian-mcp-server.jira_search", probability: 0.95, taskIndex: 0 },
          { tool: "atlassian-mcp-server.jira_get_issue", probability: 0.90, taskIndex: 0 },
          { tool: "github-mcp-server.issue_write", probability: 0.93, taskIndex: 1 },
          { tool: "github-mcp-server.issue_read", probability: 0.85, taskIndex: 2 },
        ],
        successRate: 0.86,
        usageCount: 510,
      },
    ];

    console.log(`[ToolCompatibility] Initialized ${this.patterns.length} workflow patterns`);
  }

  /**
   * Get compatibility score between two tools
   */
  getCompatibility(toolA: string, toolB: string): number {
    const compatibilities = this.compatibilityMatrix.get(toolA) || [];
    const match = compatibilities.find(c => c.toolB === toolB);
    return match?.compatibility || 0;
  }

  /**
   * Get all compatible tools for a given tool
   */
  getCompatibleTools(tool: string, minCompatibility: number = 0.7): ToolCompatibility[] {
    const compatibilities = this.compatibilityMatrix.get(tool) || [];
    return compatibilities.filter(c => c.compatibility >= minCompatibility);
  }

  /**
   * Find workflow patterns matching the given task pattern
   */
  matchWorkflowPatterns(
    tasks: TaskNode[],
    minSimilarity: number = 0.4  // Lower threshold from 0.6 to 0.4 for better matching
  ): { pattern: WorkflowPattern; similarity: number }[] {
    const matches: { pattern: WorkflowPattern; similarity: number }[] = [];

    for (const pattern of this.patterns) {
      const similarity = this.calculatePatternSimilarity(tasks, pattern);
      if (similarity >= minSimilarity) {
        matches.push({ pattern, similarity });
      }
    }

    // Sort by similarity (highest first)
    matches.sort((a, b) => b.similarity - a.similarity);
    
    console.log(`[ToolCompatibility] Found ${matches.length} matching patterns`);
    return matches;
  }

  /**
   * Calculate similarity between task nodes and a pattern
   * Uses flexible matching that allows partial matches
   */
  private calculatePatternSimilarity(tasks: TaskNode[], pattern: WorkflowPattern): number {
    if (tasks.length === 0 || pattern.taskPattern.length === 0) return 0;

    let totalSimilarity = 0;
    let matchedTasks = 0;

    // Try to match each task against any pattern task (order-independent partial matching)
    for (const task of tasks) {
      let bestMatchScore = 0;
      
      for (const patternTask of pattern.taskPattern) {
        // Action match (50% weight) - fuzzy match
        const actionMatch = this.fuzzyActionMatch(task.action, patternTask.action) ? 0.5 : 0;
        
        // Entity match (30% weight) - fuzzy match  
        const entityMatch = this.fuzzyEntityMatch(task.entity, patternTask.entity) ? 0.3 : 0;
        
        // Keyword overlap (20% weight)
        const keywordOverlap = this.calculateKeywordOverlap(
          task.keywords,
          patternTask.keywords
        );
        const keywordScore = keywordOverlap * 0.2;
        
        const matchScore = actionMatch + entityMatch + keywordScore;
        bestMatchScore = Math.max(bestMatchScore, matchScore);
      }
      
      if (bestMatchScore > 0.3) { // Consider it a match if >30% similar
        totalSimilarity += bestMatchScore;
        matchedTasks++;
      }
    }

    if (matchedTasks === 0) return 0;

    // Average similarity across matched tasks
    const avgSimilarity = totalSimilarity / matchedTasks;
    
    // Bonus for matching more tasks
    const coverageBonus = Math.min(matchedTasks / pattern.taskPattern.length, 1.0) * 0.2;
    
    return Math.min(avgSimilarity + coverageBonus, 1.0);
  }

  /**
   * Fuzzy action matching - similar actions are considered matches
   */
  private fuzzyActionMatch(action1: TaskAction, action2: TaskAction): boolean {
    // Exact match
    if (action1 === action2) return true;
    
    // Similar actions groups
    const readActions: TaskAction[] = ["fetch", "read", "get", "list", "search", "query"];
    const writeActions: TaskAction[] = ["create", "write", "add", "generate", "build"];
    const modifyActions: TaskAction[] = ["update", "modify", "edit", "patch"];
    const deleteActions: TaskAction[] = ["delete", "remove", "destroy"];
    const analyzeActions: TaskAction[] = ["analyze", "inspect", "review", "validate", "check"];
    const executeActions: TaskAction[] = ["run", "execute", "trigger", "deploy"];
    
    const groups = [readActions, writeActions, modifyActions, deleteActions, analyzeActions, executeActions];
    
    for (const group of groups) {
      if (group.includes(action1) && group.includes(action2)) {
        return true;
      }
    }
    
    return false;
  }

  /**
   * Fuzzy entity matching - similar entities are considered matches
   */
  private fuzzyEntityMatch(entity1: TaskEntity, entity2: TaskEntity): boolean {
    // Exact match
    if (entity1 === entity2) return true;
    
    // Similar entity groups (using only valid TaskEntity types)
    const codeEntities: TaskEntity[] = ["code", "repository", "file"];
    const issueEntities: TaskEntity[] = ["issue"];
    const docEntities: TaskEntity[] = ["documentation"];
    const testEntities: TaskEntity[] = ["test"];
    const workflowEntities: TaskEntity[] = ["workflow", "pipeline"];
    
    const groups = [codeEntities, issueEntities, docEntities, testEntities, workflowEntities];
    
    for (const group of groups) {
      if (group.includes(entity1) && group.includes(entity2)) {
        return true;
      }
    }
    
    return false;
  }

  /**
   * Calculate keyword overlap between two sets
   */
  private calculateKeywordOverlap(keywords1: string[], keywords2: string[]): number {
    if (keywords1.length === 0 || keywords2.length === 0) return 0;

    const set1 = new Set(keywords1.map(k => k.toLowerCase()));
    const set2 = new Set(keywords2.map(k => k.toLowerCase()));
    
    let overlap = 0;
    for (const keyword of set1) {
      if (set2.has(keyword)) overlap++;
    }
    
    // Jaccard similarity
    const union = new Set([...set1, ...set2]).size;
    return overlap / union;
  }

  /**
   * Get tool recommendations for a specific task based on patterns
   */
  getToolsForTask(
    task: TaskNode,
    taskIndex: number,
    matchedPatterns: { pattern: WorkflowPattern; similarity: number }[]
  ): { tool: string; probability: number; sources: string[] }[] {
    const toolScores = new Map<string, { probability: number; sources: string[] }>();

    for (const { pattern, similarity } of matchedPatterns) {
      const patternTools = pattern.commonTools.filter(t => t.taskIndex === taskIndex);
      
      for (const patternTool of patternTools) {
        const adjustedProbability = patternTool.probability * similarity;
        
        const existing = toolScores.get(patternTool.tool);
        if (existing) {
          // Combine probabilities using noisy-OR formula
          const combinedProb = 1 - (1 - existing.probability) * (1 - adjustedProbability);
          existing.probability = combinedProb;
          existing.sources.push(pattern.name);
        } else {
          toolScores.set(patternTool.tool, {
            probability: adjustedProbability,
            sources: [pattern.name],
          });
        }
      }
    }

    // Convert to array and sort by probability
    const recommendations = Array.from(toolScores.entries()).map(([tool, data]) => ({
      tool,
      ...data,
    }));
    
    recommendations.sort((a, b) => b.probability - a.probability);
    
    return recommendations;
  }

  /**
   * Calculate dependency boost for tools based on previously selected tools
   */
  calculateDependencyBoost(
    candidateTool: string,
    selectedTools: string[]
  ): number {
    if (selectedTools.length === 0) return 0;

    let maxBoost = 0;
    
    for (const selectedTool of selectedTools) {
      const compatibility = this.getCompatibility(selectedTool, candidateTool);
      if (compatibility > maxBoost) {
        maxBoost = compatibility;
      }
    }
    
    // Convert compatibility (0-1) to boost factor (0-0.3)
    return maxBoost * 0.3;
  }
}

// Export singleton instance
export const toolCompatibilityService = new ToolCompatibilityService();
