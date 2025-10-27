"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Key,
  Copy,
  Trash2,
  Plus,
  CheckCircle,
  AlertCircle,
  Clock,
  Terminal,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface ApiToken {
  id: string;
  name: string;
  tokenPreview: string;
  token?: string; // Full token (only available for active tokens when needed)
  lastUsed?: string;
  expiresAt?: string;
  createdAt: string;
  isActive: boolean;
  isExpired: boolean;
}

export function ApiTokenManager() {
  const [tokens, setTokens] = useState<ApiToken[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showNewTokenDialog, setShowNewTokenDialog] = useState(false);
  const [newTokenName, setNewTokenName] = useState("");
  const [expiresInDays, setExpiresInDays] = useState<string>("");
  const [createdToken, setCreatedToken] = useState("");
  const [tokenToDelete, setTokenToDelete] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [copiedTokenId, setCopiedTokenId] = useState<string | null>(null);

  useEffect(() => {
    fetchTokens();
  }, []);

  const fetchTokens = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/tokens");
      const result = await response.json();

      if (result.success) {
        setTokens(result.data);
      } else {
        setError(result.error || "Failed to load tokens");
      }
    } catch {
      setError("Failed to load tokens");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateToken = async () => {
    if (!newTokenName.trim()) {
      setError("Token name is required");
      return;
    }

    try {
      const response = await fetch("/api/tokens/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newTokenName,
          expiresInDays: expiresInDays ? parseInt(expiresInDays) : undefined,
        }),
      });

      const result = await response.json();

      if (result.success) {
        setCreatedToken(result.data.token);
        setShowCreateDialog(false);
        setShowNewTokenDialog(true);
        setNewTokenName("");
        setExpiresInDays("");
        fetchTokens();
      } else {
        setError(result.error || "Failed to create token");
      }
    } catch {
      setError("Failed to create token");
    }
  };

  const handleDeleteToken = async (tokenId: string) => {
    try {
      const response = await fetch(`/api/tokens?id=${tokenId}`, {
        method: "DELETE",
      });

      const result = await response.json();

      if (result.success) {
        setSuccess("Token deleted successfully");
        fetchTokens();
        setTimeout(() => setSuccess(""), 3000);
      } else {
        setError(result.error || "Failed to delete token");
      }
    } catch {
      setError("Failed to delete token");
    } finally {
      setTokenToDelete(null);
    }
  };

  const handleCopyToken = async (tokenId: string) => {
    try {
      const response = await fetch(`/api/tokens/copy?id=${tokenId}`);
      const result = await response.json();

      if (result.success) {
        await navigator.clipboard.writeText(result.data.token);
        setCopiedTokenId(tokenId);
        setSuccess("Token copied to clipboard");
        setTimeout(() => {
          setCopiedTokenId(null);
          setSuccess("");
        }, 2000);
      } else {
        // Show specific error message for old tokens
        setError(result.error || "Failed to copy token");
        setTimeout(() => setError(""), 5000);
      }
    } catch {
      setError("Failed to copy token");
      setTimeout(() => setError(""), 3000);
    }
  };

  const copyToClipboard = (text: string, tokenId?: string) => {
    navigator.clipboard.writeText(text);
    if (tokenId) {
      setCopiedTokenId(tokenId);
      setTimeout(() => setCopiedTokenId(null), 2000);
    } else {
      // For new token dialog
      setCopiedTokenId("new");
      setTimeout(() => setCopiedTokenId(null), 2000);
    }
  };

  const formatDate = (dateString: string) => {
    // Fix hydration issue: only format on client side
    if (typeof window === "undefined") {
      return dateString;
    }
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="space-y-6">
      <Card className="bg-slate-800 border-slate-700">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2 text-slate-100">
                <Terminal className="w-5 h-5 text-blue-400" />
                API Tokens
              </CardTitle>
              <CardDescription className="text-slate-400 mt-2">
                Generate tokens for CLI authentication and API access. Click the
                copy icon to copy a token for use in your CLI.
              </CardDescription>
            </div>
            <Button
              onClick={() => setShowCreateDialog(true)}
              className="bg-blue-600 hover:bg-blue-700"
            >
              <Plus className="w-4 h-4 mr-2" />
              Create Token
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {error && (
            <Alert className="bg-red-500/10 border-red-500/50 mb-4">
              <AlertCircle className="h-4 w-4 text-red-400" />
              <AlertDescription className="text-red-200">
                {error}
              </AlertDescription>
            </Alert>
          )}

          {success && (
            <Alert className="bg-green-500/10 border-green-500/50 mb-4">
              <CheckCircle className="h-4 w-4 text-green-400" />
              <AlertDescription className="text-green-200">
                {success}
              </AlertDescription>
            </Alert>
          )}

          {loading ? (
            <div className="text-center py-8 text-slate-400">
              Loading tokens...
            </div>
          ) : tokens.length === 0 ? (
            <div className="text-center py-8">
              <Key className="w-12 h-12 text-slate-600 mx-auto mb-3" />
              <p className="text-slate-400">No API tokens yet</p>
              <p className="text-sm text-slate-500 mt-1">
                Create a token to use with the Fusion MCP CLI
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {tokens.map((token) => (
                <div
                  key={token.id}
                  className="bg-slate-700/50 rounded-lg p-4 border border-slate-600"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h4 className="font-medium text-slate-100">
                          {token.name}
                        </h4>
                        <Badge
                          variant="outline"
                          className="border-green-500 text-green-300"
                        >
                          Active
                        </Badge>
                      </div>
                      <div className="bg-slate-900/50 rounded px-3 py-2 mb-2">
                        <p className="text-xs text-slate-500 mb-1">
                          Token Preview • Use copy button to get full token
                        </p>
                        <p className="text-sm text-slate-300 font-mono">
                          {token.tokenPreview}
                        </p>
                      </div>
                      <div className="flex items-center gap-4 text-xs text-slate-500">
                        <span>Created: {formatDate(token.createdAt)}</span>
                        {token.lastUsed && (
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            Last used: {formatDate(token.lastUsed)}
                          </span>
                        )}
                        {token.expiresAt && (
                          <span>Expires: {formatDate(token.expiresAt)}</span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleCopyToken(token.id)}
                        className="text-blue-400 hover:text-blue-300 hover:bg-blue-500/10"
                        title="Copy full token to clipboard"
                      >
                        {copiedTokenId === token.id ? (
                          <CheckCircle className="w-4 h-4" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setTokenToDelete(token.id)}
                        className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                        title="Delete token"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create Token Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="bg-slate-800 border-slate-700">
          <DialogHeader>
            <DialogTitle className="text-slate-100">
              Create API Token
            </DialogTitle>
            <DialogDescription className="text-slate-400">
              Generate a new token for CLI authentication
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="name" className="text-slate-200">
                Token Name
              </Label>
              <Input
                id="name"
                placeholder="e.g., My Laptop CLI"
                value={newTokenName}
                onChange={(e) => setNewTokenName(e.target.value)}
                className="bg-slate-700 border-slate-600 text-slate-100 mt-1"
              />
            </div>
            <div>
              <Label htmlFor="expiry" className="text-slate-200">
                Expires In (days)
              </Label>
              <Input
                id="expiry"
                type="number"
                placeholder="Leave empty for no expiration"
                value={expiresInDays}
                onChange={(e) => setExpiresInDays(e.target.value)}
                className="bg-slate-700 border-slate-600 text-slate-100 mt-1"
              />
              <p className="text-xs text-slate-500 mt-1">
                Optional. Leave empty for tokens that never expire.
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowCreateDialog(false)}
              className="border-slate-600"
            >
              Cancel
            </Button>
            <Button
              onClick={handleCreateToken}
              className="bg-blue-600 hover:bg-blue-700"
            >
              Generate Token
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* New Token Created Dialog */}
      <Dialog open={showNewTokenDialog} onOpenChange={setShowNewTokenDialog}>
        <DialogContent className="bg-slate-800 border-slate-700">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-slate-100">
              <CheckCircle className="w-5 h-5 text-green-400" />
              Token Created Successfully
            </DialogTitle>
            <DialogDescription className="text-slate-400">
              Copy this token now. You won&apos;t be able to see it again!
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Alert className="bg-yellow-500/10 border-yellow-500/50 mb-4">
              <AlertCircle className="h-4 w-4 text-yellow-400" />
              <AlertDescription className="text-yellow-200">
                Save this token securely. It will not be shown again.
              </AlertDescription>
            </Alert>
            <div className="bg-slate-900 rounded-lg p-4 border border-slate-600">
              <pre className="text-sm text-slate-100 break-all whitespace-pre-wrap font-mono">
                {createdToken}
              </pre>
            </div>
            <Button
              onClick={() => copyToClipboard(createdToken)}
              className="w-full mt-3 bg-blue-600 hover:bg-blue-700"
            >
              <Copy className="w-4 h-4 mr-2" />
              {copiedTokenId === "new" ? "Copied!" : "Copy Token"}
            </Button>
          </div>
          <DialogFooter>
            <div className="text-sm text-slate-400">
              <p className="mb-2">Use this token with the CLI:</p>
              <code className="bg-slate-900 px-2 py-1 rounded text-xs">
                fusion-mcp auth login --token YOUR_TOKEN
              </code>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={!!tokenToDelete}
        onOpenChange={() => setTokenToDelete(null)}
      >
        <DialogContent className="bg-slate-800 border-slate-700">
          <DialogHeader>
            <DialogTitle className="text-slate-100">
              Delete API Token?
            </DialogTitle>
            <DialogDescription className="text-slate-400">
              This will permanently delete the token. Any applications using
              this token will lose access immediately.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setTokenToDelete(null)}
              className="border-slate-600"
            >
              Cancel
            </Button>
            <Button
              onClick={() => tokenToDelete && handleDeleteToken(tokenToDelete)}
              className="bg-red-600 hover:bg-red-700"
            >
              Delete Token
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
