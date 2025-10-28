import { getDatabase } from "@/lib/db/mongodb";
import type { MCPServer } from "@/types/community";

/**
 * Server-side function to fetch all approved MCP servers
 * This runs on the server, directly accessing the database
 * Much faster than client-side API calls
 */
export async function getServers(): Promise<MCPServer[]> {
  try {
    const db = await getDatabase();
    
    const servers = await db
      .collection("mcp_servers")
      .find({ status: "approved" })
      .sort({ downloadCount: -1 })
      .limit(100)
      .project({
        // Only select needed fields to reduce payload
        _id: 0,
        id: 1,
        name: 1,
        description: 1,
        category: 1,
        language: 1,
        tags: 1,
        githubUrl: 1,
        downloadCount: 1,
        ratingAvg: 1,
        viewCount: 1,
        tools: 1,
        status: 1,
        hostingType: 1,
        connectionModes: 1,
      })
      .toArray();

    return servers as MCPServer[];
  } catch (error) {
    console.error("Error fetching servers from database:", error);
    return [];
  }
}

/**
 * Server-side function to fetch custom servers for a user
 */
export async function getCustomServers(userEmail: string, workspaceId?: string) {
  try {
    const db = await getDatabase();
    
    const filter: Record<string, unknown> = { userEmail };
    if (workspaceId) {
      filter.workspaceId = workspaceId;
    }

    const customServers = await db
      .collection("custom_servers")
      .find(filter)
      .project({
        _id: 1,
        id: 1,
        name: 1,
        description: 1,
        category: 1,
        icon: 1,
        color: 1,
        createdAt: 1,
        selectedServers: 1,
        deploymentConfig: 1,
        workspaceId: 1,
      })
      .toArray();

    return customServers;
  } catch (error) {
    console.error("Error fetching custom servers:", error);
    return [];
  }
}

/**
 * Server-side function to fetch workspaces for a user
 */
export async function getWorkspaces(identifier: string, isEmail: boolean = true) {
  try {
    const db = await getDatabase();
    
    const query = isEmail ? { ownerEmail: identifier } : { ownerId: identifier };

    const workspaces = await db
      .collection("workspaces")
      .find(query)
      .project({
        _id: 0,
        id: 1,
        name: 1,
        description: 1,
        ownerId: 1,
        ownerEmail: 1,
        isPersonal: 1,
        createdAt: 1,
        memberCount: 1,
      })
      .toArray();

    return workspaces;
  } catch (error) {
    console.error("Error fetching workspaces:", error);
    return [];
  }
}
