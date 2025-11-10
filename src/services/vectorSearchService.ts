import * as lancedb from "@lancedb/lancedb";
import { pipeline } from "@xenova/transformers";
import { MCPServer, SetupStep, ServerAuthor } from "@/types/community";
import path from "path";
import fs from "fs/promises";

/**
 * Vector Search Service for MCP Servers and Tools
 * 
 * Uses LanceDB for vector storage and Xenova Transformers for embeddings
 * Provides semantic search capabilities for server and tool recommendations
 */

// Type for the embedding model (generic to avoid strict typing issues)
type EmbeddingModel = {
  (text: string, options?: { pooling?: string; normalize?: boolean }): Promise<{ data: Float32Array }>;
};

interface ServerEmbedding {
  id: string;
  server_id: string;
  server_name: string;
  server_description: string;
  category: string;
  type: "server";
  text: string;
  vector: number[];
  tool_name: string; // Empty for servers
  tool_description: string; // Empty for servers
  [key: string]: unknown; // Index signature for LanceDB compatibility
}

interface ToolEmbedding {
  id: string;
  server_id: string;
  server_name: string;
  tool_name: string;
  tool_description: string;
  category: string;
  type: "tool";
  text: string;
  vector: number[];
  server_description: string; // Empty for tools
  [key: string]: unknown; // Index signature for LanceDB compatibility
}

type DocumentEmbedding = ServerEmbedding | ToolEmbedding;

interface SearchResult {
  serverId: string;
  serverName: string;
  category: string;
  score: number;
  matchType: "server" | "tool";
  matchedToolName?: string;
  matchedToolDescription?: string;
}

interface LanceDBResult {
  server_id: string;
  server_name: string;
  category: string;
  type: "server" | "tool";
  tool_name?: string;
  tool_description?: string;
  _distance?: number; // For pure vector search
  _score?: number; // For hybrid search (higher is better)
  _relevance_score?: number; // Alternative score field
}

class VectorSearchService {
  private db: lancedb.Connection | null = null;
  private serverTable: lancedb.Table | null = null;
  private embeddingModel: EmbeddingModel | null = null;
  private readonly DB_PATH: string;
  private readonly MODEL_NAME = "Xenova/all-MiniLM-L6-v2"; // 384 dimensions, fast, good quality
  private initializationPromise: Promise<void> | null = null;
  private isInitialized = false;

  constructor() {
    // Use appropriate path based on environment
    if (process.env.VERCEL) {
      // Vercel: use /tmp for ephemeral storage
      this.DB_PATH = "/tmp/lance_db";
    } else if (process.env.NODE_ENV === "production") {
      // Production: use data directory
      this.DB_PATH = path.join(process.cwd(), "data", "lance_db");
    } else {
      // Development: use local data directory
      this.DB_PATH = path.join(process.cwd(), ".lance_db");
    }
  }

  /**
   * Initialize the vector database and embedding model
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) {
      return;
    }

    if (this.initializationPromise) {
      return this.initializationPromise;
    }

    this.initializationPromise = this._initialize();
    return this.initializationPromise;
  }

  private async _initialize(): Promise<void> {
    try {
      console.log("[VectorSearch] Initializing vector search service...");

      // Ensure directory exists
      await fs.mkdir(this.DB_PATH, { recursive: true });

      // Initialize embedding model
      console.log(`[VectorSearch] Loading embedding model: ${this.MODEL_NAME}`);
      this.embeddingModel = (await pipeline("feature-extraction", this.MODEL_NAME, {
        quantized: true, // Use quantized model for faster inference
      })) as unknown as EmbeddingModel;

      // Connect to LanceDB
      console.log("[VectorSearch] Connecting to LanceDB...");
      this.db = await lancedb.connect(this.DB_PATH);

      // Check if table exists
      const tableNames = await this.db.tableNames();
      if (tableNames.includes("mcp_servers_tools")) {
        this.serverTable = await this.db.openTable("mcp_servers_tools");
        console.log("[VectorSearch] Opened existing table");
        
        // Check if FTS index exists by trying to list indexes
        try {
          const indexes = await this.serverTable.listIndices();
          // Check if there's an FTS index on the 'text' column
          const hasFtsIndex = indexes.some((idx) => 
            idx.columns && idx.columns.includes("text")
          );
          if (!hasFtsIndex) {
            console.log("[VectorSearch] No FTS index found. Creating full-text search index...");
            await this.serverTable.createIndex("text", {
              config: lancedb.Index.fts(),
            });
            console.log("[VectorSearch] Full-text index created");
          } else {
            console.log("[VectorSearch] FTS index already exists");
          }
        } catch (error) {
          console.warn("[VectorSearch] Could not check/create FTS index:", error);
        }
      } else {
        console.log("[VectorSearch] Table does not exist - will need reindexing");
        // Note: Auto-reindexing on cold start would be too slow for serverless
        // Recommend using external vector DB (Pinecone/Qdrant) or persistent storage for production
      }

      this.isInitialized = true;
      console.log("[VectorSearch] Initialization complete");
    } catch (error) {
      console.error("[VectorSearch] Initialization failed:", error);
      this.initializationPromise = null;
      throw error;
    }
  }

  /**
   * Generate embeddings for text using the transformer model
   */
  private async generateEmbedding(text: string): Promise<number[]> {
    if (!this.embeddingModel) {
      throw new Error("Embedding model not initialized");
    }

    try {
      // Generate embedding
      const output = await this.embeddingModel(text, {
        pooling: "mean",
        normalize: true,
      });

      // Convert to array
      const embedding = Array.from(output.data as Float32Array);
      return embedding;
    } catch (error) {
      console.error("[VectorSearch] Error generating embedding:", error);
      throw error;
    }
  }

  /**
   * Index all servers and their tools
   */
  async indexServers(servers: MCPServer[]): Promise<void> {
    await this.initialize();

    try {
      console.log(`[VectorSearch] Indexing ${servers.length} servers...`);
      const documents: DocumentEmbedding[] = [];

      for (const server of servers) {
        // Index server itself
        const serverText = `${server.name} ${server.description} ${server.category}`;
        const serverVector = await this.generateEmbedding(serverText);

        documents.push({
          id: `server_${server.id}`,
          server_id: server.id,
          server_name: server.name,
          server_description: server.description,
          category: server.category,
          type: "server",
          text: serverText,
          vector: serverVector,
          tool_name: "", // Add empty tool fields for consistency
          tool_description: "",
        });

        // Debug: log tool count
        if (server.tools && server.tools.length > 0) {
          console.log(`[VectorSearch] Server ${server.name} has ${server.tools.length} tools`);
        }

        // Index each tool
        for (const tool of server.tools) {
          const toolText = `${tool.name} ${tool.description || ""} ${server.category}`;
          const toolVector = await this.generateEmbedding(toolText);

          documents.push({
            id: `tool_${server.id}_${tool.name}`,
            server_id: server.id,
            server_name: server.name,
            tool_name: tool.name,
            tool_description: tool.description || "",
            category: server.category,
            type: "tool",
            text: toolText,
            vector: toolVector,
            server_description: "", // Add empty server_description for consistency
          });
        }
      }

      console.log(`[VectorSearch] Generated ${documents.length} embeddings`);

      // Create or overwrite table
      if (this.serverTable && this.db) {
        await this.db.dropTable("mcp_servers_tools");
      }

      if (this.db) {
        this.serverTable = await this.db.createTable("mcp_servers_tools", documents);
        
        // Create full-text search index on the 'text' field
        console.log("[VectorSearch] Creating full-text search index...");
        await this.serverTable.createIndex("text", {
          config: lancedb.Index.fts(),
        });
        console.log("[VectorSearch] Full-text index created");
      }
      console.log("[VectorSearch] Indexing complete");
    } catch (error) {
      console.error("[VectorSearch] Error indexing servers:", error);
      throw error;
    }
  }

  /**
   * Update index for a specific server
   */
  async updateServerIndex(server: MCPServer): Promise<void> {
    await this.initialize();

    if (!this.serverTable) {
      // If table doesn't exist, index all servers
      console.warn("[VectorSearch] Table doesn't exist, need to index all servers first");
      return;
    }

    try {
      console.log(`[VectorSearch] Updating index for server: ${server.name}`);

      // Delete old entries for this server
      await this.serverTable.delete(`server_id = '${server.id}'`);

      // Generate new embeddings
      const documents: DocumentEmbedding[] = [];

      // Index server
      const serverText = `${server.name} ${server.description} ${server.category}`;
      const serverVector = await this.generateEmbedding(serverText);

      documents.push({
        id: `server_${server.id}`,
        server_id: server.id,
        server_name: server.name,
        server_description: server.description,
        category: server.category,
        type: "server",
        text: serverText,
        vector: serverVector,
        tool_name: "", // Add empty tool fields for consistency
        tool_description: "",
      });

      // Index tools
      for (const tool of server.tools) {
        const toolText = `${tool.name} ${tool.description || ""} ${server.category}`;
        const toolVector = await this.generateEmbedding(toolText);

        documents.push({
          id: `tool_${server.id}_${tool.name}`,
          server_id: server.id,
          server_name: server.name,
          tool_name: tool.name,
          tool_description: tool.description || "",
          category: server.category,
          type: "tool",
          text: toolText,
          vector: toolVector,
          server_description: "", // Add empty server_description for consistency
        });
      }

      // Add new entries
      await this.serverTable.add(documents);
      console.log(`[VectorSearch] Updated ${documents.length} entries for ${server.name}`);
    } catch (error) {
      console.error("[VectorSearch] Error updating server index:", error);
      throw error;
    }
  }

  /**
   * Remove server from index
   */
  async removeServerIndex(serverId: string): Promise<void> {
    await this.initialize();

    if (!this.serverTable) {
      return;
    }

    try {
      console.log(`[VectorSearch] Removing index for server: ${serverId}`);
      await this.serverTable.delete(`server_id = '${serverId}'`);
    } catch (error) {
      console.error("[VectorSearch] Error removing server index:", error);
      throw error;
    }
  }

  /**
   * Semantic search for relevant servers and tools
   */
  async semanticSearch(
    query: string,
    limit: number = 20
  ): Promise<SearchResult[]> {
    await this.initialize();

    if (!this.serverTable) {
      console.log("[VectorSearch] Table not initialized - auto-indexing from database...");
      // Auto-reindex on first request
      try {
        await this.autoReindexFromDatabase();
        console.log("[VectorSearch] Auto-reindex complete");
      } catch (error) {
        console.error("[VectorSearch] Auto-reindex failed:", error);
        return [];
      }
      
      // Check again after reindex
      if (!this.serverTable) {
        console.error("[VectorSearch] Table still not available after reindex");
        return [];
      }
    }

    try {
      console.log(`[VectorSearch] Searching for: "${query}"`);

      // Generate query embedding
      const queryVector = await this.generateEmbedding(query);

      // Perform vector search - at this point serverTable is guaranteed to be non-null
      const results = await this.serverTable!
        .search(queryVector)
        .limit(limit)
        .toArray();

      // Transform results
      let firstToolLogged = false;
      const searchResults: SearchResult[] = results.map((result: Record<string, unknown>) => {
        const typedResult = result as unknown as LanceDBResult;
        
        // Debug: log first tool result
        if (typedResult.type === "tool" && !firstToolLogged) {
          firstToolLogged = true;
          console.log(`[VectorSearch] First tool result fields:`, Object.keys(result));
          console.log(`[VectorSearch] tool_name:`, typedResult.tool_name);
        }
        
        return {
          serverId: typedResult.server_id,
          serverName: typedResult.server_name,
          category: typedResult.category,
          score: 1 - (typedResult._distance || 0), // Convert distance to similarity score
          matchType: typedResult.type,
          matchedToolName: typedResult.type === "tool" ? typedResult.tool_name : undefined,
          matchedToolDescription:
            typedResult.type === "tool" ? typedResult.tool_description : undefined,
        };
      });

      console.log(`[VectorSearch] Found ${searchResults.length} results`);
      return searchResults;
    } catch (error) {
      console.error("[VectorSearch] Error performing semantic search:", error);
      return [];
    }
  }

  /**
   * Hybrid search combining semantic and keyword matching using native LanceDB hybrid search
   * Uses full-text search (BM25) + vector search + RRF (Reciprocal Rank Fusion) reranking
   */
  async hybridSearch(
    query: string,
    keywords: string[],
    limit: number = 20
  ): Promise<SearchResult[]> {
    await this.initialize();

    if (!this.serverTable) {
      console.log("[VectorSearch] Table not initialized - auto-indexing from database...");
      // Auto-reindex on first request
      try {
        await this.autoReindexFromDatabase();
        console.log("[VectorSearch] Auto-reindex complete");
      } catch (error) {
        console.error("[VectorSearch] Auto-reindex failed:", error);
        return [];
      }
      
      // Check again after reindex
      if (!this.serverTable) {
        console.error("[VectorSearch] Table still not available after reindex");
        return [];
      }
    }

    try {
      console.log(`[VectorSearch] Hybrid search for: "${query}" with keywords: [${keywords.join(", ")}]`);

      // Generate query embedding for vector search
      const queryVector = await this.generateEmbedding(query);

      // Prepare full-text search query from keywords
      const fullTextQuery = keywords.length > 0 ? keywords.join(" ") : query;

      // Perform native hybrid search: full-text + vector + RRF reranking
      const results = await this.serverTable!
        .search(queryVector)
        .fullTextSearch(fullTextQuery)
        .limit(limit)
        .toArray();

      // Transform results
      let firstToolLogged = false;
      const searchResults: SearchResult[] = results.map((result: Record<string, unknown>) => {
        const typedResult = result as unknown as LanceDBResult;
        
        // Debug: log first tool result
        if (typedResult.type === "tool" && !firstToolLogged) {
          firstToolLogged = true;
          console.log(`[VectorSearch] First hybrid result fields:`, Object.keys(result));
          console.log(`[VectorSearch] Score fields - _score: ${typedResult._score}, _relevance_score: ${typedResult._relevance_score}, _distance: ${typedResult._distance}`);
        }
        
        // Hybrid search uses _score (higher is better), vector search uses _distance (lower is better)
        let score: number;
        if (typedResult._score !== undefined) {
          // Hybrid search: LanceDB's _score is typically in 0.0-0.5 range for BM25+vector
          // Scale it to 0-1 range by multiplying by 2 and capping at 1.0
          // This properly weights highly relevant results
          score = Math.min(typedResult._score * 2, 1.0);
        } else if (typedResult._relevance_score !== undefined) {
          // _relevance_score is already 0-1 normalized
          score = typedResult._relevance_score;
        } else {
          // Pure vector search: convert distance to similarity (distance is typically 0-2)
          score = Math.max(0, 1 - (typedResult._distance || 0) / 2);
        }
        
        return {
          serverId: typedResult.server_id,
          serverName: typedResult.server_name,
          category: typedResult.category,
          score,
          matchType: typedResult.type,
          matchedToolName: typedResult.type === "tool" ? typedResult.tool_name : undefined,
          matchedToolDescription:
            typedResult.type === "tool" ? typedResult.tool_description : undefined,
        };
      });

      console.log(`[VectorSearch] Hybrid search found ${searchResults.length} results`);
      return searchResults;
    } catch (error) {
      console.error("[VectorSearch] Error performing hybrid search:", error);
      // Fallback to semantic search if hybrid search fails
      console.log("[VectorSearch] Falling back to semantic search");
      return this.semanticSearch(query, limit);
    }
  }

  /**
   * Get statistics about the index
   */
  async getIndexStats(): Promise<{
    totalDocuments: number;
    serverCount: number;
    toolCount: number;
    isInitialized: boolean;
  }> {
    // Try to initialize if not already done
    try {
      await this.initialize();
    } catch (error) {
      console.error("[VectorSearch] Failed to initialize for stats:", error);
      return {
        totalDocuments: 0,
        serverCount: 0,
        toolCount: 0,
        isInitialized: false,
      };
    }

    if (!this.isInitialized || !this.serverTable) {
      return {
        totalDocuments: 0,
        serverCount: 0,
        toolCount: 0,
        isInitialized: false,
      };
    }

    try {
      const count = await this.serverTable.countRows();
      
      // Generate a dummy embedding to query all documents
      // We'll use a zero vector and set a very high limit to get all docs
      const dummyVector = new Array(384).fill(0);
      const allDocs = await this.serverTable
        .search(dummyVector)
        .limit(10000)
        .toArray();

      const serverCount = allDocs.filter((d: Record<string, unknown>) => {
        const typed = d as unknown as LanceDBResult;
        return typed.type === "server";
      }).length;
      const toolCount = allDocs.filter((d: Record<string, unknown>) => {
        const typed = d as unknown as LanceDBResult;
        return typed.type === "tool";
      }).length;

      return {
        totalDocuments: count,
        serverCount,
        toolCount,
        isInitialized: true,
      };
    } catch (error) {
      console.error("[VectorSearch] Error getting index stats:", error);
      return {
        totalDocuments: 0,
        serverCount: 0,
        toolCount: 0,
        isInitialized: this.isInitialized,
      };
    }
  }

  /**
   * Check if index is ready
   */
  isReady(): boolean {
    return this.isInitialized && this.serverTable !== null;
  }

  /**
   * Auto-reindex from MongoDB database on first request
   */
  private async autoReindexFromDatabase(): Promise<void> {
    try {
      console.log("[VectorSearch] Auto-reindexing from MongoDB...");
      
      // Dynamically import to avoid circular dependencies
      const connectDB = (await import("@/lib/db/mongodb")).default;
      const db = await connectDB();
      
      const servers = await db
        .collection("mcp_servers")
        .find({})
        .toArray();

      console.log(`[VectorSearch] Found ${servers.length} servers in MongoDB`);

      if (servers.length === 0) {
        console.warn("[VectorSearch] No servers found in database");
        return;
      }

      // Index all servers (cast to MCPServer type with all required fields)
      await this.indexServers(
        servers.map((server: Record<string, unknown>) => ({
          id: server.id as string,
          name: server.name as string,
          description: (server.description as string) || "",
          category: (server.category as string) || "custom",
          tools: (server.tools as Array<{ name: string; description?: string }>) || [],
          features: (server.features as string[]) || [],
          useCases: (server.useCases as string[]) || [],
          setupInstructions: (server.setupInstructions as SetupStep[]) || [],
          tags: (server.tags as string[]) || [],
          version: (server.version as string) || "1.0.0",
          language: (server.language as string) || "typescript",
          icon: (server.icon as string) || "",
          color: (server.color as string) || "#6366f1",
          status: (server.status as "pending" | "approved" | "rejected" | "archived") || "approved",
          submittedBy: (server.submittedBy as string) || "",
          submittedAt: server.submittedAt ? new Date(server.submittedAt as string) : new Date(),
          downloadCount: (server.downloadCount as number) || 0,
          viewCount: (server.viewCount as number) || 0,
          ratingAvg: (server.ratingAvg as number) || 0,
          ratingCount: (server.ratingCount as number) || 0,
          lastUpdated: server.lastUpdated ? new Date(server.lastUpdated as string) : new Date(),
          author: (server.author as ServerAuthor) || { name: "" },
        } as MCPServer))
      );

      console.log("[VectorSearch] Auto-reindex completed successfully");
    } catch (error) {
      console.error("[VectorSearch] Auto-reindex failed:", error);
      throw error;
    }
  }
}

// Singleton instance
export const vectorSearchService = new VectorSearchService();
