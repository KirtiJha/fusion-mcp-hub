# User Authentication for Custom MCP Servers

## Overview

This update adds user authentication to custom MCP servers, ensuring that users can only see and manage their own created servers.

## Changes Made

### 1. Type Definitions (`src/types/custom-server.ts`)

- Added `userId` field to `CustomServerConfig` interface
- This field stores the unique identifier of the user who created the server

### 2. API Route Updates

#### GET `/api/custom-servers` (List all custom servers)

- **Before**: Returned all custom servers from the database
- **After**:
  - Requires authentication (checks session)
  - Returns only servers where `userId` matches the logged-in user's ID
  - Returns 401 Unauthorized if user is not logged in

#### POST `/api/custom-servers` (Create new custom server)

- **Before**: Created server without user association
- **After**:
  - Requires authentication (checks session)
  - Automatically adds `userId`, `userName`, and `userEmail` to the server document
  - Returns 401 Unauthorized if user is not logged in
  - Logs user information for debugging

#### GET `/api/custom-servers/[id]` (Get single custom server)

- **Before**: Returned any server by ID
- **After**:
  - Requires authentication
  - Verifies ownership: only returns server if `userId` matches
  - Returns 404 if server doesn't exist OR user doesn't own it
  - Returns 401 if not logged in

#### DELETE `/api/custom-servers/[id]` (Delete custom server)

- **Before**: Deleted any server by ID
- **After**:
  - Requires authentication
  - Verifies ownership: only deletes if `userId` matches
  - Returns 404 if server doesn't exist OR user doesn't own it
  - Returns 401 if not logged in

#### GET `/api/custom-servers/[id]/download` (Download server package)

- **Before**: Allowed downloading any server
- **After**:
  - Requires authentication
  - Verifies ownership: only allows download if `userId` matches
  - Returns 404 if server doesn't exist OR user doesn't own it
  - Returns 401 if not logged in

### 3. Database Schema Updates

#### Custom Server Document Structure

```javascript
{
  id: string,                    // Unique server ID
  userId: string,                // NEW: User ID (from session.user.id)
  userName: string,              // NEW: User name (for reference)
  userEmail: string,             // NEW: User email (for reference)
  name: string,                  // Server name
  description: string,           // Server description
  category: string,              // Server category
  icon: string,                  // Icon identifier
  color: string,                 // Color theme
  selectedServers: [...],        // Source servers
  deploymentConfig: {...},       // Deployment configuration
  serverCode: string,            // Generated server code
  packageJson: string,           // Generated package.json
  mcpConfig: string,             // Generated MCP config
  status: string,                // Server status
  deploymentStatus: string,      // Deployment status
  createdAt: Date,              // Creation timestamp
  updatedAt: Date,              // Last update timestamp
  serverUrl: string,            // Server URL
  healthEndpoint: string,       // Health check endpoint
  toolsEndpoint: string         // Tools endpoint
}
```

### 4. Database Migration Script

Created `scripts/add-userid-index.js` to:

- Add index on `userId` field for efficient queries
- Add compound index on `userId + createdAt` for sorted queries
- Display all indexes
- Show count of documents with/without userId field
- Warn about legacy documents without userId

#### Running the Migration

```bash
node scripts/add-userid-index.js
```

## Security Benefits

1. **Data Isolation**: Users can only see their own custom servers
2. **Ownership Verification**: All operations verify the user owns the resource
3. **Authorization**: All endpoints require authentication
4. **Audit Trail**: userName and userEmail stored for reference
5. **No Data Leakage**: Unauthorized users receive 404 (not 403) to avoid information disclosure

## Migration Path for Existing Data

If you have existing custom servers created before this update:

### Option 1: Assign to Admin User

```javascript
// In MongoDB shell or script
db.custom_servers.updateMany(
  { userId: { $exists: false } },
  {
    $set: {
      userId: "admin-user-id",
      userName: "Admin",
      userEmail: "admin@example.com",
    },
  }
);
```

### Option 2: Delete Legacy Servers

```javascript
// In MongoDB shell or script
db.custom_servers.deleteMany({ userId: { $exists: false } });
```

### Option 3: Manual Assignment

Use the migration script to identify servers without userId, then manually assign them to appropriate users.

## Testing Checklist

- [ ] User A can create a custom server
- [ ] User A can see their own custom servers in the list
- [ ] User A cannot see User B's custom servers
- [ ] User A can download their own custom servers
- [ ] User A cannot download User B's custom servers
- [ ] User A can delete their own custom servers
- [ ] User A cannot delete User B's custom servers
- [ ] Unauthenticated users receive 401 errors
- [ ] Attempting to access non-existent or unauthorized servers returns 404

## Frontend Impact

The frontend will automatically benefit from these changes:

- Custom server lists will only show the logged-in user's servers
- The UI already filters data based on API responses
- No frontend code changes required (unless you want to add user-specific UI elements)

## Error Messages

New error messages added:

- `"Unauthorized"` - User not logged in
- `"Unauthorized. Please log in to create custom servers."` - POST without auth
- `"Unauthorized. Please log in to download servers."` - Download without auth
- `"Custom server not found or you don't have access to it"` - Ownership verification failed
- `"Custom server not found or you don't have permission to delete it"` - Delete permission denied

## Performance Considerations

- Added database indexes for efficient userId-based queries
- Compound index (userId + createdAt) enables fast sorted queries
- No additional database round trips required
- Session check happens once per request

## Future Enhancements

Potential improvements:

1. Add role-based access (admin can see all servers)
2. Add server sharing/collaboration features
3. Add team/organization-level servers
4. Add transfer ownership functionality
5. Add audit logging for all operations
