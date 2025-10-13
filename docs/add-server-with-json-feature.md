# Add Server With JSON Feature

## Overview
The "Add Server With JSON" feature allows administrators to quickly add new MCP servers to the platform by directly providing a complete JSON specification. This bypasses the GitHub parsing and allows for immediate server creation.

## Access
- **Visibility**: Admin users only
- **Location**: Home page, next to the "Add Server from GitHub" button
- **Button Color**: Green (to distinguish from GitHub button)

## How It Works

### 1. Button Appearance
- Only visible to users with `role: "admin"` in their session
- Located in the "Specialized MCP Servers" section header
- Green-colored with a FileJson icon

### 2. JSON Specification Format
The feature accepts a complete server JSON object with the following structure:

#### Required Fields:
- `name` (string): Server name
- `description` (string): Server description
- `version` (string): Version number (e.g., "1.0.0")
- `language` (string): Programming language (e.g., "Python", "TypeScript")
- `category` (string): Server category
- `tools` (array): Array of tool objects

#### Tool Object Structure:
```json
{
  "name": "tool_name",
  "description": "Tool description",
  "parameters": ["param1", "param2"],
  "example": "Usage example"
}
```

#### Optional Fields:
- `id` (string): Auto-generated from name if not provided
- `features` (array): List of features
- `setupInstructions` (array): Setup steps
- `useCases` (array): Use case descriptions
- `githubUrl` (string): GitHub repository URL
- `icon` (string): Emoji or icon
- `color` (string): Tailwind gradient classes
- `tags` (array): Server tags
- `license` (string): License type
- `authorName` (string): Author name
- `connectionModes` (object): WebSocket/HTTP configuration
- `status` (string): Defaults to "approved"
- `downloads`, `rating`, `ratingCount`, `featured`: Auto-set if not provided

### 3. Validation
The modal provides real-time validation:
- ✅ **Valid JSON**: Green checkmark when JSON is valid
- ❌ **Invalid JSON**: Red error message with details
- 📋 **Required Fields Check**: Validates all required fields are present
- 🔍 **Tools Array Check**: Ensures tools is an array

### 4. Auto-Generated Fields
If not provided in the JSON, these fields are automatically generated:
- `id`: Generated from name (lowercase, hyphens)
- `createdAt`: Current timestamp
- `updatedAt`: Current timestamp
- `installation`: Generated from setupInstructions
- `examples`: Generated from first 3 tools
- `status`: Defaults to "approved"
- `downloads`: Defaults to 0
- `rating`: Defaults to 0
- `ratingCount`: Defaults to 0
- `featured`: Defaults to false

### 5. Duplicate Detection
- Checks if a server with the same `id` already exists
- Returns 409 Conflict error if duplicate found
- Prevents accidental overwrites

## Example JSON

```json
{
  "id": "milvus-mcp-server",
  "name": "Milvus MCP Server",
  "description": "Advanced Python-based MCP server for vector database operations",
  "version": "1.0.0",
  "language": "Python",
  "category": "Vector Database",
  "features": [
    "17 specialized vector database tools",
    "Multi-collection search",
    "Advanced expression filtering"
  ],
  "tools": [
    {
      "name": "milvus_multi_collection_search",
      "description": "Search across multiple collections simultaneously",
      "parameters": ["query", "collections", "top_k?", "merge_strategy?"],
      "example": "Search: query: 'authentication', collections: ['apex_code', 'test_code']"
    }
  ],
  "setupInstructions": [
    {
      "step": 1,
      "title": "Clone Repository",
      "description": "Get the source code",
      "code": "git clone https://github.com/username/repo.git"
    }
  ],
  "useCases": [
    "Semantic code search",
    "AI-powered code analysis"
  ],
  "githubUrl": "https://github.com/kirtijha/mcp-server-isc-milvus",
  "icon": "🧠",
  "color": "from-blue-500 to-cyan-600",
  "tags": ["Python", "Vector DB", "Search"],
  "license": "MIT",
  "authorName": "IBM ISC Team"
}
```

## API Endpoint

### POST `/api/servers/add-from-json`

**Authentication**: Required (Admin only)

**Request Body**:
```json
{
  "serverData": { /* complete server JSON */ }
}
```

**Response** (Success - 201):
```json
{
  "success": true,
  "message": "Server added successfully",
  "serverId": "server-id",
  "mongoId": "mongodb-object-id"
}
```

**Response** (Error - 400/403/409/500):
```json
{
  "success": false,
  "error": "Error message"
}
```

## Implementation Details

### Components
- **AddServerFromJSONModal.tsx**: React component with Dialog, validation, and submission
- **API Route**: `/app/api/servers/add-from-json/route.ts`

### Database
- Collection: `mcp_servers`
- Direct MongoDB insertion
- No GitHub parsing required
- Immediate availability after insertion

### Security
- Admin-only access (checked in API and UI)
- Session-based authentication via NextAuth
- Input validation and sanitization
- Duplicate ID prevention

## Usage Flow

1. **Admin logs in** → Session contains `role: "admin"`
2. **Navigate to home page** → "Add Server With JSON" button appears
3. **Click button** → Modal opens with textarea
4. **Paste JSON** → Real-time validation feedback
5. **Click "Add Server to Hub"** → API call to insert into MongoDB
6. **Success** → Page refreshes, new server appears in list
7. **Error** → Toast notification with error details

## Benefits

- ⚡ **Fast**: No GitHub repository parsing needed
- 🎯 **Direct**: Immediate MongoDB insertion
- 🔧 **Flexible**: Full control over all fields
- ✅ **Validated**: Real-time JSON validation
- 🔒 **Secure**: Admin-only access
- 🚫 **Safe**: Duplicate detection

## Notes

- The feature complements (does not replace) the "Add Server from GitHub" feature
- Admin users can use either method based on their needs
- JSON method is faster but requires manual specification preparation
- GitHub method is automated but requires valid repository structure
