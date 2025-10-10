"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, AlertCircle, Github, Loader2, Plus } from "lucide-react";

interface ServerPreview {
  name?: string;
  description?: string;
  language?: string;
  category?: string;
  toolsCount?: number;
  featuresCount?: number;
}

interface ValidationResult {
  success: boolean;
  isValid?: boolean;
  alreadyExists?: boolean;
  existingServerId?: string;
  previewData?: ServerPreview;
  warnings?: string[];
  error?: string;
}

interface AddResult {
  success: boolean;
  data?: {
    serverId: string;
    name: string;
    description: string;
    githubUrl: string;
    status: string;
  };
  message?: string;
  warnings?: string[];
  error?: string;
}

export function AddServerFromGitHubModal() {
  const [open, setOpen] = useState(false);
  const [githubUrl, setGithubUrl] = useState("");
  const [isValidating, setIsValidating] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [validationResult, setValidationResult] =
    useState<ValidationResult | null>(null);
  const [addResult, setAddResult] = useState<AddResult | null>(null);

  const resetState = () => {
    setGithubUrl("");
    setValidationResult(null);
    setAddResult(null);
    setIsValidating(false);
    setIsAdding(false);
  };

  const handleOpenChange = (newOpen: boolean) => {
    setOpen(newOpen);
    if (!newOpen) {
      resetState();
    }
  };

  const validateRepository = async () => {
    if (!githubUrl.trim()) return;

    setIsValidating(true);
    setValidationResult(null);
    setAddResult(null);

    try {
      const response = await fetch(
        `/api/servers/add-from-github?url=${encodeURIComponent(
          githubUrl.trim()
        )}`
      );
      const result = await response.json();
      setValidationResult(result);
    } catch {
      setValidationResult({
        success: false,
        error:
          "Failed to validate repository. Please check your connection and try again.",
      });
    } finally {
      setIsValidating(false);
    }
  };

  const addServer = async () => {
    if (!githubUrl.trim() || !validationResult?.isValid) return;

    setIsAdding(true);
    setAddResult(null);

    try {
      const response = await fetch("/api/servers/add-from-github", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ githubUrl: githubUrl.trim() }),
      });

      const result = await response.json();
      setAddResult(result);

      if (result.success) {
        // Refresh the page to show the new server
        setTimeout(() => {
          window.location.reload();
        }, 2000);
      }
    } catch {
      setAddResult({
        success: false,
        error: "Failed to add server. Please try again.",
      });
    } finally {
      setIsAdding(false);
    }
  };

  const isValidGitHubUrl = (url: string) => {
    // Support both regular repos and monorepo subdirectories
    // Regular: https://github.com/owner/repo
    // Monorepo: https://github.com/owner/repo/tree/branch/path/to/package
    return (
      url.match(/^https:\/\/github\.com\/[^\/]+\/[^\/]+\/?$/) || // Regular format
      url.match(/^https:\/\/github\.com\/[^\/]+\/[^\/]+\/tree\/[^\/]+\/.+/) // Monorepo format
    );
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button className="flex items-center space-x-2">
          <Plus className="w-4 h-4" />
          <span>Add Server</span>
        </Button>
      </DialogTrigger>
      <DialogContent
        className="sm:max-w-md"
        onInteractOutside={(event) => event.preventDefault()}
      >
        <div className="relative space-y-4">
          <DialogHeader>
            <DialogTitle className="flex items-center space-x-2">
              <Github className="w-5 h-5" />
              <span>Add Server from GitHub</span>
            </DialogTitle>
            <DialogDescription>
              Import an MCP server directly from a GitHub repository. We&apos;ll
              automatically extract the server details.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="github-url">GitHub Repository URL</Label>
              <Input
                id="github-url"
                placeholder="https://github.com/username/repository or https://github.com/owner/repo/tree/main/src/package"
                value={githubUrl}
                onChange={(e) => setGithubUrl(e.target.value)}
                disabled={isValidating || isAdding}
              />
              <p className="text-sm text-muted-foreground">
                Enter the URL of a public GitHub repository or monorepo
                subdirectory containing an MCP server
              </p>
            </div>

            {/* Validation Button */}
            {githubUrl.trim() &&
              isValidGitHubUrl(githubUrl.trim()) &&
              !validationResult && (
                <Button
                  onClick={validateRepository}
                  disabled={isValidating}
                  className="w-full"
                  variant="outline"
                >
                  {isValidating ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Validating Repository...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4 mr-2" />
                      Validate Repository
                    </>
                  )}
                </Button>
              )}

            {/* Invalid URL Warning */}
            {githubUrl.trim() && !isValidGitHubUrl(githubUrl.trim()) && (
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  Please enter a valid GitHub URL. Examples:
                  <br />
                  • https://github.com/username/repo
                  <br />• https://github.com/owner/repo/tree/main/src/package
                </AlertDescription>
              </Alert>
            )}

            {/* Validation Results */}
            {validationResult && (
              <div className="space-y-3">
                {validationResult.success && validationResult.isValid ? (
                  <div className="space-y-3">
                    {validationResult.alreadyExists ? (
                      <Alert>
                        <AlertCircle className="h-4 w-4" />
                        <AlertDescription>
                          This server already exists in our database.
                          {validationResult.existingServerId && (
                            <span className="block mt-1">
                              <Button
                                variant="link"
                                className="p-0 h-auto"
                                onClick={() =>
                                  window.open(
                                    `/servers/${validationResult.existingServerId}`,
                                    "_blank"
                                  )
                                }
                              >
                                View existing server →
                              </Button>
                            </span>
                          )}
                        </AlertDescription>
                      </Alert>
                    ) : (
                      <>
                        <Alert>
                          <CheckCircle2 className="h-4 w-4" />
                          <AlertDescription>
                            Repository validated successfully! This appears to
                            be a valid MCP server.
                          </AlertDescription>
                        </Alert>

                        {/* Server Preview */}
                        {validationResult.previewData && (
                          <div className="bg-muted/50 rounded-lg p-4 space-y-3">
                            <h4 className="font-medium">Server Preview</h4>
                            <div className="space-y-2 text-sm">
                              <div>
                                <span className="font-medium">Name:</span>{" "}
                                {validationResult.previewData.name}
                              </div>
                              <div>
                                <span className="font-medium">
                                  Description:
                                </span>{" "}
                                {validationResult.previewData.description}
                              </div>
                              <div className="flex flex-wrap gap-2">
                                {validationResult.previewData.language && (
                                  <Badge variant="secondary">
                                    {validationResult.previewData.language}
                                  </Badge>
                                )}
                                {validationResult.previewData.category && (
                                  <Badge variant="outline">
                                    {validationResult.previewData.category}
                                  </Badge>
                                )}
                              </div>
                              <div className="text-muted-foreground">
                                {validationResult.previewData.toolsCount} tools
                                • {validationResult.previewData.featuresCount}{" "}
                                features
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Add Server Button */}
                        <Button
                          onClick={addServer}
                          disabled={isAdding}
                          className="w-full"
                        >
                          {isAdding ? (
                            <>
                              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                              Adding Server...
                            </>
                          ) : (
                            <>
                              <Plus className="w-4 h-4 mr-2" />
                              Add Server to Hub
                            </>
                          )}
                        </Button>
                      </>
                    )}
                  </div>
                ) : (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                      {validationResult.error ||
                        "This repository doesn't appear to be a valid MCP server."}
                    </AlertDescription>
                  </Alert>
                )}

                {/* Warnings */}
                {validationResult.warnings &&
                  validationResult.warnings.length > 0 && (
                    <Alert>
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>
                        <div className="space-y-1">
                          <div className="font-medium">Warnings:</div>
                          <ul className="list-disc list-inside space-y-1 text-sm">
                            {validationResult.warnings.map((warning, index) => (
                              <li key={index}>{warning}</li>
                            ))}
                          </ul>
                        </div>
                      </AlertDescription>
                    </Alert>
                  )}
              </div>
            )}

            {/* Add Results */}
            {addResult && (
              <Alert variant={addResult.success ? "default" : "destructive"}>
                {addResult.success ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : (
                  <AlertCircle className="h-4 w-4" />
                )}
                <AlertDescription>
                  {addResult.success ? (
                    <div className="space-y-2">
                      <div className="font-medium">
                        Server added successfully!
                      </div>
                      <div className="text-sm">
                        {addResult.data?.name} has been added to the Fusion MCP
                        Hub. The page will refresh to show your new server.
                      </div>
                    </div>
                  ) : (
                    addResult.error || "Failed to add server."
                  )}
                </AlertDescription>
              </Alert>
            )}
          </div>

          {isAdding && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-lg bg-background/80 backdrop-blur-sm">
              <div
                className="flex items-center gap-2 text-muted-foreground"
                aria-live="polite"
              >
                <Loader2 className="h-5 w-5 animate-spin" />
                <span>Adding server…</span>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
