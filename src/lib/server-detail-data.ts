/**
 * Server-side data fetching for server detail page
 */

import { getDatabase } from '@/lib/db/mongodb';
import { MCPServer } from '@/types/community';
import { ObjectId } from 'mongodb';

export async function getServerById(id: string): Promise<MCPServer | null> {
  try {
    const db = await getDatabase();
    
    // Try to find by custom id first
    let server = await db.collection<MCPServer>('mcp_servers').findOne({ 
      id: id,
      status: 'approved'
    });
    
    // If not found, try MongoDB _id
    if (!server && ObjectId.isValid(id)) {
      server = await db.collection<MCPServer>('mcp_servers').findOne({ 
        _id: new ObjectId(id),
        status: 'approved'
      });
    }
    
    if (!server) {
      return null;
    }
    
    // Convert MongoDB _id to string
    return {
      ...server,
      _id: server._id?.toString(),
    } as MCPServer;
  } catch (error) {
    console.error('Error fetching server by ID:', error);
    return null;
  }
}
