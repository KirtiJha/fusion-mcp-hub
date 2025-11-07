# Vector Search Implementation

## Overview
Production-ready semantic search for MCP servers and tools using LanceDB and Transformers.js.

## Architecture

### Components
1. **Vector Search Service** (`src/services/vectorSearchService.ts`)
   - LanceDB vector database for storage
   - Xenova Transformers.js for embeddings (all-MiniLM-L6-v2 model)
   - Hybrid search (semantic + keyword)
   - Auto-syncing on server CRUD operations

2. **Workflow Analysis Service** (`src/services/workflowAnalysisService.ts`)
   - Hybrid recommendation system:
     - 70% weight: Vector semantic search
     - 30% weight: AI/pattern matching
   - Smart server and tool selection
   - Deduplication and relevance filtering

3. **API Endpoints** (`src/app/api/vector-search/route.ts`)
   - `GET /api/vector-search`: Get index statistics
   - `POST /api/vector-search/reindex`: Manually reindex all servers

## Features

### 1. Semantic Search
- Uses transformer embeddings for semantic similarity
- Finds semantically related servers even without keyword matches
- Example: "store vectors" → finds "Milvus Server", "Vector Database" etc.

### 2. Hybrid Scoring
- Combines semantic similarity (70%) with keyword matching (30%)
- Boosts scores when keywords appear in server/tool names
- Provides balanced recommendations

### 3. Auto-Sync
- Automatically updates vector index when servers are:
  - Created (POST /api/custom-servers)
  - Updated (PUT /api/custom-servers/[id])
  - Deleted (DELETE /api/custom-servers/[id])
- Non-blocking: Runs async, doesn't slow down API responses

### 4. Production-Ready
- Works on Vercel (ephemeral /tmp storage, regenerates on cold start)
- Works on IBM Cirrus (persistent storage)
- Quantized model for fast inference
- Graceful fallback when vector search unavailable

## Usage

### Initialize Vector Index
```bash
curl -X POST https://your-domain.com/api/vector-search/reindex
```

### Check Index Status
```bash
curl https://your-domain.com/api/vector-search
```

Response:
```json
{
  "totalDocuments": 245,
  "serverCount": 48,
  "toolCount": 197,
  "isInitialized": true
}
```

### Workflow Analysis (Automatic)
When users create workflows, the system automatically:
1. Performs semantic search on workflow description
2. Runs AI/pattern matching analysis
3. Combines results with hybrid scoring
4. Returns top 6 servers with 5-8 tools each

## Configuration

### Environment Variables
No additional environment variables needed. Uses existing:
- `MONGODB_URI`: For server data
- `MONGODB_DB`: Database name

### Storage Paths
- **Vercel**: `/tmp/lance_db` (ephemeral, auto-recreates)
- **Production**: `{cwd}/data/lance_db` (persistent)
- **Development**: `{cwd}/.lance_db` (local)

## Performance

### Embedding Model
- Model: `Xenova/all-MiniLM-L6-v2`
- Dimensions: 384
- Size: ~80MB (quantized)
- Speed: ~10-20ms per embedding

### Query Performance
- Typical query: <50ms
- Index 100 servers: ~2-3 seconds
- Cold start (Vercel): ~5-10 seconds

### Memory Usage
- Model: ~100MB in memory
- Index: ~10KB per document
- Total: ~150-200MB for typical deployment

## Monitoring

### Check if Vector Search is Active
```typescript
import { vectorSearchService } from '@/services/vectorSearchService';

if (vectorSearchService.isReady()) {
  console.log('Vector search is active');
} else {
  console.log('Falling back to pattern matching');
}
```

### Get Statistics
```typescript
const stats = await vectorSearchService.getIndexStats();
console.log(`Indexed ${stats.serverCount} servers, ${stats.toolCount} tools`);
```

## Troubleshooting

### Vector Search Not Working
1. Check if initialization failed:
   ```bash
   # Look for initialization logs
   grep "VectorSearch" logs
   ```

2. Manually reindex:
   ```bash
   curl -X POST https://your-domain.com/api/vector-search/reindex
   ```

3. Check storage permissions:
   - Ensure `/tmp` is writable (Vercel)
   - Ensure `data/` directory exists (Production)

### Poor Search Results
1. **Reindex** if servers were added outside the API
2. **Check confidence scores** in recommendations
3. **Verify keywords** in workflow description are meaningful

### High Memory Usage
- Model loads once and stays in memory (~100MB)
- Normal behavior for transformer-based search
- Consider increasing memory limits if needed

## Implementation Details

### Document Structure
Each document in the vector index contains:
```typescript
{
  id: "server_123" | "tool_123_toolname",
  server_id: "123",
  server_name: "GitHub MCP Server",
  category: "Development",
  type: "server" | "tool",
  text: "concatenated text for embedding",
  vector: [384 dimensions],
  // Additional fields for tools:
  tool_name?: "create_issue",
  tool_description?: "Create a new GitHub issue"
}
```

### Search Flow
1. User enters workflow description
2. Generate embedding for description
3. LanceDB vector search finds top 20 similar documents
4. Boost scores for keyword matches
5. Group by server, deduplicate tools
6. Return top N servers with relevant tools

### Hybrid Scoring
```
final_score = (semantic_score * 0.7) + (traditional_score * 0.3)
```

Where:
- **semantic_score**: Vector similarity (0-1)
- **traditional_score**: AI/pattern confidence (0-100)

## Future Enhancements

### Potential Improvements
1. **Reranking**: Add cross-encoder reranker for better precision
2. **Query expansion**: Expand user queries with synonyms
3. **Negative sampling**: Learn from user feedback
4. **Multi-vector**: Separate embeddings for servers vs tools
5. **Filters**: Category/tag-based filtering before search

### Performance Optimizations
1. **Index partitioning**: Separate indices by category
2. **Caching**: Cache frequent queries
3. **Batch processing**: Batch embedding generation
4. **Model optimization**: Use smaller/faster models

## API Reference

### Vector Search Service

#### `initialize(): Promise<void>`
Initialize the vector database and embedding model.

#### `indexServers(servers: MCPServer[]): Promise<void>`
Index all servers and their tools.

#### `updateServerIndex(server: MCPServer): Promise<void>`
Update index for a specific server.

#### `removeServerIndex(serverId: string): Promise<void>`
Remove server from index.

#### `semanticSearch(query: string, limit?: number): Promise<SearchResult[]>`
Perform pure semantic search.

#### `hybridSearch(query: string, keywords: string[], limit?: number): Promise<SearchResult[]>`
Perform hybrid search with keyword boosting.

#### `getIndexStats(): Promise<IndexStats>`
Get current index statistics.

#### `isReady(): boolean`
Check if vector search is initialized and ready.

## License
Same as parent project.

## Support
For issues or questions, open a GitHub issue or contact the maintainers.
