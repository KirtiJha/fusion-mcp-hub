import { ChatWatsonx } from "@langchain/community/chat_models/ibm";
import { z } from "zod";

/**
 * Workflow Graph Service
 *
 * Advanced workflow decomposition and task graph generation
 * Decomposes user workflow descriptions into structured task graphs
 * for intelligent tool recommendation
 */

// ============================================================================
// TYPE DEFINITIONS
// ============================================================================

/**
 * Task action types representing CRUD and workflow operations
 */
export type TaskAction =
  | "fetch"
  | "read"
  | "get"
  | "list"
  | "search"
  | "query"
  | "create"
  | "write"
  | "add"
  | "generate"
  | "build"
  | "update"
  | "modify"
  | "edit"
  | "patch"
  | "delete"
  | "remove"
  | "destroy"
  | "analyze"
  | "inspect"
  | "review"
  | "validate"
  | "check"
  | "run"
  | "execute"
  | "trigger"
  | "deploy"
  | "sync"
  | "replicate"
  | "migrate"
  | "monitor"
  | "watch"
  | "track"
  | "notify"
  | "alert"
  | "send";

/**
 * Entity types that tasks operate on
 */
export type TaskEntity =
  | "code"
  | "repository"
  | "commit"
  | "branch"
  | "issue"
  | "pull_request"
  | "review"
  | "test"
  | "workflow"
  | "pipeline"
  | "deployment"
  | "documentation"
  | "page"
  | "wiki"
  | "readme"
  | "file"
  | "folder"
  | "content"
  | "data"
  | "record"
  | "query"
  | "notification"
  | "message"
  | "alert"
  | "user"
  | "team"
  | "permission";

/**
 * Individual task node in the workflow graph
 */
export interface TaskNode {
  id: string;
  action: TaskAction;
  entity: TaskEntity;
  description: string;
  keywords: string[];
  dependencies: string[]; // IDs of prerequisite tasks
  confidence: number; // 0-1: LLM confidence in task interpretation
  priority: number; // 1-10: Task importance in workflow
  estimatedComplexity: number; // 1-10: Task complexity
}

/**
 * Edge connecting two tasks in the graph
 */
export interface TaskEdge {
  from: string; // Source task ID
  to: string; // Target task ID
  dataFlow: "direct" | "transform" | "aggregate" | "filter"; // How data flows
  label: string; // Description of the relationship
}

/**
 * Complete workflow graph structure
 */
export interface WorkflowGraph {
  tasks: TaskNode[];
  edges: TaskEdge[];
  complexity: number; // Overall workflow complexity (1-10)
  estimatedSteps: number; // Total number of steps
  parallelizableSteps: number; // Steps that can run in parallel
  criticalPath: string[]; // IDs of tasks on critical path
}

// ============================================================================
// LLM SCHEMAS FOR STRUCTURED OUTPUT
// ============================================================================

/**
 * Zod schema for task node (for LLM structured output)
 */
const TaskNodeSchema = z.object({
  id: z.string().describe("Unique identifier for the task (e.g., 'task_1')"),
  action: z
    .enum([
      "fetch",
      "read",
      "get",
      "list",
      "search",
      "query",
      "create",
      "write",
      "add",
      "generate",
      "build",
      "update",
      "modify",
      "edit",
      "patch",
      "delete",
      "remove",
      "destroy",
      "analyze",
      "inspect",
      "review",
      "validate",
      "check",
      "run",
      "execute",
      "trigger",
      "deploy",
      "sync",
      "replicate",
      "migrate",
      "monitor",
      "watch",
      "track",
      "notify",
      "alert",
      "send",
    ])
    .describe("The action being performed"),
  entity: z
    .enum([
      "code",
      "repository",
      "commit",
      "branch",
      "issue",
      "pull_request",
      "review",
      "test",
      "workflow",
      "pipeline",
      "deployment",
      "documentation",
      "page",
      "wiki",
      "readme",
      "file",
      "folder",
      "content",
      "data",
      "record",
      "query",
      "notification",
      "message",
      "alert",
      "user",
      "team",
      "permission",
    ])
    .describe("The entity being acted upon"),
  description: z.string().describe("Clear description of what this task does"),
  keywords: z.array(z.string()).describe("Key terms related to this task"),
  dependencies: z
    .array(z.string())
    .describe("IDs of tasks that must complete before this one"),
  confidence: z
    .number()
    .min(0)
    .max(1)
    .describe("Confidence in task interpretation (0-1)"),
  priority: z
    .number()
    .int()
    .min(1)
    .max(10)
    .describe("Task importance (1=low, 10=critical)"),
  estimatedComplexity: z
    .number()
    .int()
    .min(1)
    .max(10)
    .describe("Task complexity (1=simple, 10=complex)"),
});

/**
 * Zod schema for task edge
 */
const TaskEdgeSchema = z.object({
  from: z.string().describe("Source task ID"),
  to: z.string().describe("Target task ID"),
  dataFlow: z
    .enum(["direct", "transform", "aggregate", "filter"])
    .describe("How data flows between tasks"),
  label: z.string().describe("Description of the relationship"),
});

/**
 * Zod schema for complete workflow graph
 */
const WorkflowGraphSchema = z.object({
  tasks: z.array(TaskNodeSchema).describe("All tasks in the workflow"),
  edges: z.array(TaskEdgeSchema).describe("Connections between tasks"),
  complexity: z
    .number()
    .int()
    .min(1)
    .max(10)
    .describe("Overall workflow complexity"),
  estimatedSteps: z.number().int().describe("Total number of steps"),
  parallelizableSteps: z
    .number()
    .int()
    .describe("Steps that can run in parallel"),
  criticalPath: z.array(z.string()).describe("Task IDs on the critical path"),
});

// ============================================================================
// WORKFLOW GRAPH SERVICE
// ============================================================================

class WorkflowGraphService {
  /**
   * Decompose a workflow description into a structured task graph
   * using LLM (WatsonX) for intelligent analysis
   */
  async decomposeWorkflow(workflowDescription: string): Promise<WorkflowGraph> {
    try {
      // Check if WatsonX is configured
      if (!process.env.WATSONX_API_KEY || !process.env.WATSONX_PROJECT_ID) {
        console.warn("[WorkflowGraph] WatsonX not configured, using fallback");
        return this.decomposeWorkflowFallback(workflowDescription);
      }

      console.log("[WorkflowGraph] Decomposing workflow with LLM...");

      const model = new ChatWatsonx({
        model: process.env.WATSONX_MODEL_ID || "mistralai/mistral-medium-2505",
        watsonxAIAuthType: "iam",
        watsonxAIApikey: process.env.WATSONX_API_KEY,
        serviceUrl:
          process.env.WATSONX_URL || "https://us-south.ml.cloud.ibm.com",
        version: "2024-05-31",
        projectId: process.env.WATSONX_PROJECT_ID,
        maxTokens: 2000,
        temperature: 0.2, // Low temperature for consistent decomposition
      });

      const structuredLlm = model.withStructuredOutput(WorkflowGraphSchema);

      const prompt = `You are an expert at decomposing complex workflows into structured task graphs.

WORKFLOW DESCRIPTION:
"${workflowDescription}"

INSTRUCTIONS:
1. **Identify distinct tasks**: Break down the workflow into clear, actionable tasks
2. **Determine dependencies**: Identify which tasks must complete before others
3. **Classify actions and entities**: Use the provided enums for precise classification
4. **Extract keywords**: Include relevant terms for each task (technologies, tools, operations)
5. **Assess complexity**: Rate each task's complexity (1=simple, 10=complex)
6. **Set priorities**: Determine task importance (1=optional, 10=critical)
7. **Define data flow**: Specify how data moves between tasks (direct/transform/aggregate/filter)
8. **Identify critical path**: Find the sequence of tasks that determines minimum completion time

EXAMPLE:
Workflow: "Fetch user data from Salesforce, transform it, and create GitHub issues"

Output:
{
  "tasks": [
    {
      "id": "task_1",
      "action": "fetch",
      "entity": "data",
      "description": "Retrieve user records from Salesforce",
      "keywords": ["salesforce", "query", "user", "records"],
      "dependencies": [],
      "confidence": 0.95,
      "priority": 10,
      "estimatedComplexity": 3
    },
    {
      "id": "task_2",
      "action": "analyze",
      "entity": "data",
      "description": "Transform and validate user data",
      "keywords": ["transform", "validate", "data", "mapping"],
      "dependencies": ["task_1"],
      "confidence": 0.90,
      "priority": 8,
      "estimatedComplexity": 5
    },
    {
      "id": "task_3",
      "action": "create",
      "entity": "issue",
      "description": "Create GitHub issues for each user",
      "keywords": ["github", "issue", "create", "automation"],
      "dependencies": ["task_2"],
      "confidence": 0.95,
      "priority": 9,
      "estimatedComplexity": 4
    }
  ],
  "edges": [
    {
      "from": "task_1",
      "to": "task_2",
      "dataFlow": "direct",
      "label": "User records"
    },
    {
      "from": "task_2",
      "to": "task_3",
      "dataFlow": "transform",
      "label": "Validated data"
    }
  ],
  "complexity": 6,
  "estimatedSteps": 3,
  "parallelizableSteps": 0,
  "criticalPath": ["task_1", "task_2", "task_3"]
}

Now decompose the given workflow. Think step-by-step. Be precise and thorough.`;

      const result = await structuredLlm.invoke(prompt);
      console.log(
        `[WorkflowGraph] Decomposed into ${result.tasks.length} tasks, complexity: ${result.complexity}`
      );

      return result as WorkflowGraph;
    } catch (error) {
      console.error("[WorkflowGraph] LLM decomposition failed:", error);
      return this.decomposeWorkflowFallback(workflowDescription);
    }
  }

  /**
   * Fallback decomposition using pattern matching
   * Used when LLM is unavailable
   */
  private decomposeWorkflowFallback(
    workflowDescription: string
  ): WorkflowGraph {
    console.log("[WorkflowGraph] Using pattern-based fallback decomposition");

    const tasks: TaskNode[] = [];
    const edges: TaskEdge[] = [];
    let taskCounter = 1;

    // Simple pattern matching for common actions
    const patterns = [
      { regex: /fetch|get|retrieve|read|list/i, action: "fetch" as TaskAction },
      { regex: /create|add|generate|build/i, action: "create" as TaskAction },
      { regex: /update|modify|edit|change/i, action: "update" as TaskAction },
      { regex: /delete|remove/i, action: "delete" as TaskAction },
      {
        regex: /analyze|inspect|review|check/i,
        action: "analyze" as TaskAction,
      },
      { regex: /run|execute|trigger/i, action: "run" as TaskAction },
      { regex: /test/i, action: "run" as TaskAction },
    ];

    const entities = [
      { regex: /code|repository|repo/i, entity: "code" as TaskEntity },
      { regex: /issue/i, entity: "issue" as TaskEntity },
      { regex: /pull request|pr/i, entity: "pull_request" as TaskEntity },
      { regex: /test/i, entity: "test" as TaskEntity },
      { regex: /document|doc|wiki/i, entity: "documentation" as TaskEntity },
      { regex: /workflow|pipeline/i, entity: "workflow" as TaskEntity },
    ];

    // Try to extract tasks from sentence structure
    const sentences = workflowDescription
      .split(/[,;]|\band\b/)
      .map((s) => s.trim());

    for (const sentence of sentences) {
      if (sentence.length < 5) continue;

      const matchedAction =
        patterns.find((p) => p.regex.test(sentence))?.action || "execute";
      const matchedEntity =
        entities.find((e) => e.regex.test(sentence))?.entity || "data";

      const taskId = `task_${taskCounter++}`;
      const previousTaskId =
        taskCounter > 2 ? `task_${taskCounter - 2}` : undefined;

      tasks.push({
        id: taskId,
        action: matchedAction,
        entity: matchedEntity,
        description: sentence,
        keywords: sentence
          .split(/\s+/)
          .filter((w) => w.length > 3)
          .slice(0, 5),
        dependencies: previousTaskId ? [previousTaskId] : [],
        confidence: 0.6, // Lower confidence for pattern matching
        priority: 5,
        estimatedComplexity: 5,
      });

      if (previousTaskId) {
        edges.push({
          from: previousTaskId,
          to: taskId,
          dataFlow: "direct",
          label: "Sequential dependency",
        });
      }
    }

    return {
      tasks:
        tasks.length > 0
          ? tasks
          : [
              {
                id: "task_1",
                action: "execute",
                entity: "workflow",
                description: workflowDescription,
                keywords: workflowDescription
                  .split(/\s+/)
                  .filter((w) => w.length > 3)
                  .slice(0, 10),
                dependencies: [],
                confidence: 0.5,
                priority: 5,
                estimatedComplexity: 5,
              },
            ],
      edges,
      complexity: Math.min(tasks.length, 10),
      estimatedSteps: tasks.length,
      parallelizableSteps: 0,
      criticalPath: tasks.map((t) => t.id),
    };
  }

  /**
   * Calculate graph complexity metrics
   */
  calculateComplexityMetrics(graph: WorkflowGraph): {
    cyclomaticComplexity: number;
    longestPath: number;
    parallelismFactor: number;
  } {
    const { tasks, edges } = graph;

    // Cyclomatic complexity: V(G) = E - N + 2P (for connected graph)
    const cyclomaticComplexity = Math.max(edges.length - tasks.length + 2, 1);

    // Calculate longest path using topological sort
    const longestPath = this.calculateLongestPath(tasks, edges);

    // Parallelism factor: ratio of parallelizable to total steps
    const parallelismFactor =
      graph.estimatedSteps > 0
        ? graph.parallelizableSteps / graph.estimatedSteps
        : 0;

    return {
      cyclomaticComplexity,
      longestPath,
      parallelismFactor,
    };
  }

  /**
   * Calculate longest path in DAG (critical path)
   */
  private calculateLongestPath(tasks: TaskNode[], edges: TaskEdge[]): number {
    const distances = new Map<string, number>();

    // Initialize all distances to 0
    tasks.forEach((task) => distances.set(task.id, 0));

    // Topological sort
    const sorted = this.topologicalSort(tasks, edges);

    // Calculate longest path using dynamic programming
    for (const taskId of sorted) {
      const currentDist = distances.get(taskId) || 0;

      // Update distances for all neighbors
      const outgoingEdges = edges.filter((e) => e.from === taskId);
      for (const edge of outgoingEdges) {
        const newDist = currentDist + 1;
        const existingDist = distances.get(edge.to) || 0;
        if (newDist > existingDist) {
          distances.set(edge.to, newDist);
        }
      }
    }

    return Math.max(...Array.from(distances.values()), 0) + 1;
  }

  /**
   * Topological sort of tasks
   */
  private topologicalSort(tasks: TaskNode[], edges: TaskEdge[]): string[] {
    const inDegree = new Map<string, number>();
    const adjList = new Map<string, string[]>();

    // Initialize
    tasks.forEach((task) => {
      inDegree.set(task.id, 0);
      adjList.set(task.id, []);
    });

    // Build adjacency list and in-degree
    edges.forEach((edge) => {
      adjList.get(edge.from)?.push(edge.to);
      inDegree.set(edge.to, (inDegree.get(edge.to) || 0) + 1);
    });

    // Kahn's algorithm
    const queue: string[] = [];
    const result: string[] = [];

    // Add nodes with no incoming edges
    inDegree.forEach((degree, taskId) => {
      if (degree === 0) queue.push(taskId);
    });

    while (queue.length > 0) {
      const current = queue.shift()!;
      result.push(current);

      const neighbors = adjList.get(current) || [];
      for (const neighbor of neighbors) {
        const newDegree = (inDegree.get(neighbor) || 0) - 1;
        inDegree.set(neighbor, newDegree);
        if (newDegree === 0) {
          queue.push(neighbor);
        }
      }
    }

    return result;
  }
}

// Export singleton instance
export const workflowGraphService = new WorkflowGraphService();
