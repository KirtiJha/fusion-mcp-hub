# MCP Configuration Format Update

## Summary

Updated the MCP configuration format shown to users to be AI tool-agnostic and removed HTTP server configuration (postponing remote server capability).

## Changes Made

### 1. Old Format (Tool-Specific)

Previously, we showed the full configuration wrapped in a `servers` object:

```json
{
  "servers": {
    "filesystem-box-server": {
      "command": "node",
      "args": ["server.js", "stdio"],
      "type": "stdio"
    },
    "filesystem-box-server-http": {
      "url": "http://localhost:4000/mcp",
      "headers": {
        "Authorization": "Bearer custom-server-key"
      },
      "type": "http"
    }
  }
}
```

### 2. New Format (Tool-Agnostic)

Now we show just the server entry that users can add to their existing config:

```json
"filesystem-box-server": {
  "command": "node",
  "args": ["server.js", "stdio"],
  "type": "stdio"
}
```

## Benefits

1. **Tool Agnostic**: Different AI tools use different wrapper structures:
   - VS Code: `{ "servers": { ... } }`
   - Claude Desktop: `{ "mcpServers": { ... } }`
   - Cline: Different structure
2. **Easier to Copy**: Users can directly add the server entry to their existing config file without worrying about merge conflicts

3. **Simplified**: Removed HTTP configuration as we're postponing remote server capability

4. **Clearer Instructions**: Updated README to include config file locations for different AI tools

## Files Updated

### API Routes

1. **`src/app/api/custom-servers/route.ts`**

   - Updated `generateMcpConfig()` to return just the server entry
   - Removed HTTP configuration

2. **`src/app/api/custom-servers/[id]/download/route.ts`**

   - Updated MCP config generation in ZIP file
   - Updated README template to show new format with file locations

3. **`src/app/api/composition/workflow/generate/route.ts`**
   - Updated `generateMcpConfig()` to return just the server entry
   - Added `type: "stdio"` field

### Components

4. **`src/components/composition/ServerConfigurationModal.tsx`**
   - Updated placeholder text in paste JSON input to match new format

### Documentation

5. **Created `docs/mcp-config-format-update.md`** (this file)
   - Documents the changes and rationale

## User-Facing Impact

### Custom Server Details Page

When users view the "MCP Config" tab on a custom server details page, they now see:

```json
"my-custom-server": {
  "command": "node",
  "args": ["server.js", "stdio"],
  "type": "stdio"
}
```

Instead of the wrapped format with both STDIO and HTTP configurations.

### Downloaded Server Package

The `mcp-config.json` file in downloaded packages now contains:

```json
{
  "my-custom-server": {
    "command": "node",
    "args": ["server.js", "stdio"],
    "type": "stdio"
  }
}
```

### README.md in Package

The integration instructions now show:

- Tool-agnostic config snippet
- Config file locations for multiple AI tools (VS Code, Claude Desktop, Cline)
- No HTTP configuration section

## Testing

✅ Lint passed with no errors
✅ TypeScript compilation successful
✅ Format is consistent across all generation points

## Next Steps

Users should:

1. Copy the server-specific configuration
2. Add it to their AI tool's config file at the appropriate location
3. Restart their AI tool to load the new server

## Rollback Instructions

If needed, revert these commits:

- API route changes in `src/app/api/custom-servers/`
- API route changes in `src/app/api/composition/workflow/generate/`
- Component changes in `src/components/composition/ServerConfigurationModal.tsx`
