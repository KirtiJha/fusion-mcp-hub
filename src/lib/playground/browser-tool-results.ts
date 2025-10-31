/**
 * Browser Tool Results Manager
 * 
 * Manages pending browser tool executions and their results.
 * This allows server-side agent code to wait for browser-side tool execution.
 */

export interface PendingToolResult {
  requestId: string;
  status: "pending" | "completed" | "error";
  result?: unknown;
  error?: string;
  timestamp: number;
}

class BrowserToolResultsManager {
  private pendingResults: Map<string, PendingToolResult> = new Map();
  private resultCallbacks: Map<string, (result: PendingToolResult) => void> = new Map();

  /**
   * Register a pending tool execution
   */
  registerPending(requestId: string): void {
    this.pendingResults.set(requestId, {
      requestId,
      status: "pending",
      timestamp: Date.now(),
    });
  }

  /**
   * Wait for a tool result (with timeout)
   */
  async waitForResult(requestId: string, timeoutMs: number = 30000): Promise<unknown> {
    console.log(`[BrowserToolResults] Waiting for result: ${requestId}`);
    
    // Check if result already exists
    const existing = this.pendingResults.get(requestId);
    if (existing?.status === "completed") {
      console.log(`[BrowserToolResults] Result already available for ${requestId}`);
      return existing.result;
    }
    if (existing?.status === "error") {
      console.log(`[BrowserToolResults] Error already available for ${requestId}`);
      throw new Error(existing.error || "Tool execution failed");
    }

    // Wait for result with timeout
    return new Promise((resolve, reject) => {
      console.log(`[BrowserToolResults] Registering callback for ${requestId}`);
      
      const timeout = setTimeout(() => {
        console.log(`[BrowserToolResults] Timeout for ${requestId} after ${timeoutMs}ms`);
        this.resultCallbacks.delete(requestId);
        reject(new Error(`Tool execution timeout after ${timeoutMs}ms`));
      }, timeoutMs);

      this.resultCallbacks.set(requestId, (result) => {
        console.log(`[BrowserToolResults] Callback triggered for ${requestId}:`, result.status);
        clearTimeout(timeout);
        this.resultCallbacks.delete(requestId);
        
        if (result.status === "completed") {
          resolve(result.result);
        } else if (result.status === "error") {
          reject(new Error(result.error || "Tool execution failed"));
        }
      });
    });
  }

  /**
   * Store a tool result (called by browser/frontend)
   */
  storeResult(requestId: string, result: unknown, error?: string): void {
    console.log(`[BrowserToolResults] Storing result for ${requestId}, error:`, error);
    
    const pending: PendingToolResult = {
      requestId,
      status: error ? "error" : "completed",
      result: error ? undefined : result,
      error,
      timestamp: Date.now(),
    };

    this.pendingResults.set(requestId, pending);

    // Notify any waiting callbacks
    const callback = this.resultCallbacks.get(requestId);
    console.log(`[BrowserToolResults] Callback exists for ${requestId}:`, !!callback);
    if (callback) {
      console.log(`[BrowserToolResults] Invoking callback for ${requestId}`);
      callback(pending);
    } else {
      console.log(`[BrowserToolResults] No callback registered yet for ${requestId}, result will be available for future waitForResult calls`);
    }
  }

  /**
   * Clean up old pending results (call periodically)
   */
  cleanup(maxAgeMs: number = 60000): void {
    const now = Date.now();
    for (const [requestId, result] of this.pendingResults.entries()) {
      if (now - result.timestamp > maxAgeMs) {
        this.pendingResults.delete(requestId);
        this.resultCallbacks.delete(requestId);
      }
    }
  }

  /**
   * Get all pending request IDs
   */
  getPendingIds(): string[] {
    return Array.from(this.pendingResults.entries())
      .filter(([, result]) => result.status === "pending")
      .map(([id]) => id);
  }
}

// Export singleton instance - persist across HMR
const globalForResults = globalThis as unknown as {
  browserToolResults: BrowserToolResultsManager | undefined;
};

export const browserToolResults = 
  globalForResults.browserToolResults ?? new BrowserToolResultsManager();

if (process.env.NODE_ENV !== "production") {
  globalForResults.browserToolResults = browserToolResults;
}

// Cleanup old results every minute
if (typeof setInterval !== "undefined") {
  setInterval(() => browserToolResults.cleanup(), 60000);
}
