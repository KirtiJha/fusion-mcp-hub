"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  History,
  Clock,
  User,
  GitBranch,
  AlertCircle,
  CheckCircle,
  ArrowRight,
  Package,
  RotateCcw,
  Loader2,
  Download,
} from "lucide-react";

interface ChangeHistoryEntry {
  version: string;
  modifiedBy?: string;
  modifiedByEmail?: string;
  modifiedAt?: Date;
  // Support CLI upload format
  changedBy?: string;
  timestamp?: Date;
  changes: string;
  changeDetails?: {
    nameChanged?: boolean;
    descriptionChanged?: boolean;
    toolsAdded?: string[];
    toolsRemoved?: string[];
    serversAdded?: string[];
    serversRemoved?: string[];
    configChanged?: boolean;
  };
}

interface ChangeHistoryModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  serverName: string;
  serverId: string;
  currentVersion: string;
  changeHistory?: ChangeHistoryEntry[];
  onRollbackSuccess?: () => void;
}

export function ChangeHistoryModal({
  open,
  onOpenChange,
  serverName,
  serverId,
  currentVersion,
  changeHistory = [],
  onRollbackSuccess,
}: ChangeHistoryModalProps) {
  const [selectedVersion, setSelectedVersion] = useState<string | null>(null);
  const [showRollbackConfirm, setShowRollbackConfirm] = useState(false);
  const [isRollingBack, setIsRollingBack] = useState(false);
  const [rollbackError, setRollbackError] = useState<string | null>(null);
  const [rollbackSuccess, setRollbackSuccess] = useState<{
    version: string;
    downloadUrl: string;
  } | null>(null);

  const sortedHistory = [...changeHistory].sort((a, b) => {
    const dateA = a.modifiedAt || a.timestamp;
    const dateB = b.modifiedAt || b.timestamp;
    return new Date(dateB!).getTime() - new Date(dateA!).getTime();
  });

  const formatDate = (date: Date | undefined) => {
    if (!date) return "Unknown date";
    return new Date(date).toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getUserEmail = (entry: ChangeHistoryEntry) => {
    return entry.modifiedByEmail || entry.changedBy || "Unknown user";
  };

  const getEntryDate = (entry: ChangeHistoryEntry) => {
    return entry.modifiedAt || entry.timestamp;
  };

  const getChangeIcon = (entry: ChangeHistoryEntry) => {
    const details = entry.changeDetails;
    if (!details) return <Package className="w-4 h-4 text-blue-400" />;

    if (details.toolsAdded?.length || details.serversAdded?.length) {
      return <CheckCircle className="w-4 h-4 text-green-400" />;
    }
    if (details.toolsRemoved?.length || details.serversRemoved?.length) {
      return <AlertCircle className="w-4 h-4 text-orange-400" />;
    }
    return <Package className="w-4 h-4 text-blue-400" />;
  };

  const handleRollback = async (targetVersion: string) => {
    setIsRollingBack(true);
    setRollbackError(null);

    try {
      const response = await fetch(`/api/custom-servers/${serverId}/rollback`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ targetVersion }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to rollback server");
      }

      setRollbackSuccess({
        version: result.version,
        downloadUrl: result.data.downloadUrl,
      });

      // Call parent callback to refresh server list
      if (onRollbackSuccess) {
        onRollbackSuccess();
      }
    } catch (error) {
      setRollbackError(
        error instanceof Error ? error.message : "Failed to rollback server"
      );
    } finally {
      setIsRollingBack(false);
      setShowRollbackConfirm(false);
    }
  };

  const confirmRollback = (version: string) => {
    setSelectedVersion(version);
    setShowRollbackConfirm(true);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) {
          // Reset state when closing
          setRollbackSuccess(null);
          setRollbackError(null);
          setSelectedVersion(null);
          setShowRollbackConfirm(false);
        }
        onOpenChange(isOpen);
      }}
    >
      <DialogContent className="max-w-4xl max-h-[85vh] bg-slate-800 border-slate-700 text-white">
        <DialogHeader>
          <DialogTitle className="text-2xl flex items-center gap-2">
            <History className="w-6 h-6 text-blue-400" />
            Change History
          </DialogTitle>
          <DialogDescription className="text-slate-400">
            Version history and changes for <strong>{serverName}</strong>
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-3 gap-4 py-4">
          <div className="bg-slate-700/30 rounded-lg p-4 text-center">
            <div className="text-2xl font-bold text-blue-400">
              {currentVersion}
            </div>
            <div className="text-sm text-slate-400 mt-1">Current Version</div>
          </div>
          <div className="bg-slate-700/30 rounded-lg p-4 text-center">
            <div className="text-2xl font-bold text-purple-400">
              {changeHistory.length}
            </div>
            <div className="text-sm text-slate-400 mt-1">Total Changes</div>
          </div>
          <div className="bg-slate-700/30 rounded-lg p-4 text-center">
            <div className="text-2xl font-bold text-green-400">
              {changeHistory.length > 0
                ? (() => {
                    const firstDate =
                      changeHistory[0].modifiedAt || changeHistory[0].timestamp;
                    return firstDate
                      ? Math.floor(
                          (new Date().getTime() -
                            new Date(firstDate).getTime()) /
                            (1000 * 60 * 60 * 24)
                        )
                      : 0;
                  })()
                : 0}
            </div>
            <div className="text-sm text-slate-400 mt-1">
              Days Since Created
            </div>
          </div>
        </div>

        {sortedHistory.length === 0 ? (
          <Alert className="bg-slate-700/30 border-slate-600">
            <AlertCircle className="h-4 w-4 text-slate-400" />
            <AlertDescription className="text-slate-300">
              No change history available. Changes will appear here after the
              server is modified.
            </AlertDescription>
          </Alert>
        ) : (
          <ScrollArea className="h-[400px] pr-4">
            <div className="space-y-4">
              {sortedHistory.map((entry, index) => {
                const isSelected = selectedVersion === entry.version;
                const isLatest = index === 0;

                return (
                  <div
                    key={entry.version}
                    className={`relative bg-slate-700/30 rounded-lg p-4 border transition-all cursor-pointer ${
                      isSelected
                        ? "border-blue-500 bg-slate-700/50"
                        : "border-slate-600 hover:border-slate-500"
                    }`}
                    onClick={() =>
                      setSelectedVersion(isSelected ? null : entry.version)
                    }
                  >
                    {/* Version Badge and Status */}
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-2">
                        {getChangeIcon(entry)}
                        <div>
                          <div className="flex items-center gap-2">
                            <Badge
                              variant="outline"
                              className="font-mono text-sm"
                            >
                              v{entry.version}
                            </Badge>
                            {isLatest && (
                              <Badge className="bg-green-500/20 text-green-300 border-green-400/50">
                                Latest
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="text-xs text-slate-400 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatDate(entry.modifiedAt || entry.timestamp)}
                      </div>
                    </div>

                    {/* Change Description */}
                    <div className="mb-3">
                      <p className="text-sm text-slate-200 leading-relaxed">
                        {entry.changes}
                      </p>
                    </div>

                    {/* Change Details - Expanded View */}
                    {isSelected && entry.changeDetails && (
                      <div className="mt-4 pt-4 border-t border-slate-600 space-y-3">
                        {entry.changeDetails.nameChanged && (
                          <div className="flex items-start gap-2">
                            <ArrowRight className="w-4 h-4 text-blue-400 mt-0.5" />
                            <div className="text-sm">
                              <span className="text-slate-400">
                                Name changed
                              </span>
                            </div>
                          </div>
                        )}

                        {entry.changeDetails.descriptionChanged && (
                          <div className="flex items-start gap-2">
                            <ArrowRight className="w-4 h-4 text-blue-400 mt-0.5" />
                            <div className="text-sm">
                              <span className="text-slate-400">
                                Description updated
                              </span>
                            </div>
                          </div>
                        )}

                        {entry.changeDetails.serversAdded &&
                          entry.changeDetails.serversAdded.length > 0 && (
                            <div className="flex items-start gap-2">
                              <CheckCircle className="w-4 h-4 text-green-400 mt-0.5" />
                              <div className="text-sm flex-1">
                                <span className="text-slate-400">
                                  Added servers:
                                </span>
                                <div className="flex flex-wrap gap-1 mt-1">
                                  {entry.changeDetails.serversAdded.map(
                                    (server, idx) => (
                                      <Badge
                                        key={idx}
                                        variant="outline"
                                        className="text-xs text-green-300 border-green-500/50"
                                      >
                                        {server}
                                      </Badge>
                                    )
                                  )}
                                </div>
                              </div>
                            </div>
                          )}

                        {entry.changeDetails.serversRemoved &&
                          entry.changeDetails.serversRemoved.length > 0 && (
                            <div className="flex items-start gap-2">
                              <AlertCircle className="w-4 h-4 text-orange-400 mt-0.5" />
                              <div className="text-sm flex-1">
                                <span className="text-slate-400">
                                  Removed servers:
                                </span>
                                <div className="flex flex-wrap gap-1 mt-1">
                                  {entry.changeDetails.serversRemoved.map(
                                    (server, idx) => (
                                      <Badge
                                        key={idx}
                                        variant="outline"
                                        className="text-xs text-orange-300 border-orange-500/50"
                                      >
                                        {server}
                                      </Badge>
                                    )
                                  )}
                                </div>
                              </div>
                            </div>
                          )}

                        {entry.changeDetails.toolsAdded &&
                          entry.changeDetails.toolsAdded.length > 0 && (
                            <div className="flex items-start gap-2">
                              <CheckCircle className="w-4 h-4 text-green-400 mt-0.5" />
                              <div className="text-sm flex-1">
                                <span className="text-slate-400">
                                  Added {entry.changeDetails.toolsAdded.length}{" "}
                                  tool(s)
                                </span>
                                <div className="flex flex-wrap gap-1 mt-1">
                                  {entry.changeDetails.toolsAdded
                                    .slice(0, 5)
                                    .map((tool, idx) => (
                                      <Badge
                                        key={idx}
                                        variant="outline"
                                        className="text-xs text-green-300 border-green-500/50"
                                      >
                                        {tool}
                                      </Badge>
                                    ))}
                                  {entry.changeDetails.toolsAdded.length >
                                    5 && (
                                    <Badge
                                      variant="outline"
                                      className="text-xs text-slate-400"
                                    >
                                      +
                                      {entry.changeDetails.toolsAdded.length -
                                        5}{" "}
                                      more
                                    </Badge>
                                  )}
                                </div>
                              </div>
                            </div>
                          )}

                        {entry.changeDetails.toolsRemoved &&
                          entry.changeDetails.toolsRemoved.length > 0 && (
                            <div className="flex items-start gap-2">
                              <AlertCircle className="w-4 h-4 text-orange-400 mt-0.5" />
                              <div className="text-sm flex-1">
                                <span className="text-slate-400">
                                  Removed{" "}
                                  {entry.changeDetails.toolsRemoved.length}{" "}
                                  tool(s)
                                </span>
                                <div className="flex flex-wrap gap-1 mt-1">
                                  {entry.changeDetails.toolsRemoved
                                    .slice(0, 5)
                                    .map((tool, idx) => (
                                      <Badge
                                        key={idx}
                                        variant="outline"
                                        className="text-xs text-orange-300 border-orange-500/50"
                                      >
                                        {tool}
                                      </Badge>
                                    ))}
                                  {entry.changeDetails.toolsRemoved.length >
                                    5 && (
                                    <Badge
                                      variant="outline"
                                      className="text-xs text-slate-400"
                                    >
                                      +
                                      {entry.changeDetails.toolsRemoved.length -
                                        5}{" "}
                                      more
                                    </Badge>
                                  )}
                                </div>
                              </div>
                            </div>
                          )}

                        {entry.changeDetails.configChanged && (
                          <div className="flex items-start gap-2">
                            <GitBranch className="w-4 h-4 text-blue-400 mt-0.5" />
                            <div className="text-sm">
                              <span className="text-slate-400">
                                Deployment configuration updated
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Modified By and Rollback */}
                    <div className="flex items-center justify-between gap-2 mt-3 pt-3 border-t border-slate-600">
                      <div className="flex items-center gap-2">
                        <User className="w-3 h-3 text-slate-400" />
                        <span className="text-xs text-slate-400">
                          Modified by{" "}
                          <span className="text-slate-300">
                            {entry.modifiedByEmail ||
                              entry.changedBy ||
                              "Unknown user"}
                          </span>
                        </span>
                      </div>
                      {!isLatest && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={(e) => {
                            e.stopPropagation();
                            confirmRollback(entry.version);
                          }}
                          disabled={isRollingBack}
                          className="border-slate-600 text-slate-300 hover:bg-slate-700 hover:text-blue-400"
                        >
                          <RotateCcw className="w-3 h-3 mr-1" />
                          Rollback
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </ScrollArea>
        )}

        {/* Rollback Success Alert */}
        {rollbackSuccess && (
          <Alert className="bg-green-500/10 border-green-500/50">
            <CheckCircle className="h-4 w-4 text-green-400" />
            <AlertDescription className="text-slate-200">
              <div className="space-y-2">
                <p>
                  Successfully rolled back to version{" "}
                  <strong className="text-green-400">
                    v{rollbackSuccess.version}
                  </strong>
                </p>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    window.open(rollbackSuccess.downloadUrl, "_blank")
                  }
                  className="border-green-500/50 text-green-300 hover:bg-green-500/20"
                >
                  <Download className="w-3 h-3 mr-1" />
                  Download Package
                </Button>
              </div>
            </AlertDescription>
          </Alert>
        )}

        {/* Rollback Error Alert */}
        {rollbackError && (
          <Alert className="bg-red-500/10 border-red-500/50">
            <AlertCircle className="h-4 w-4 text-red-400" />
            <AlertDescription className="text-slate-200">
              <p className="font-semibold text-red-400">
                Failed to rollback server
              </p>
              <p className="text-sm mt-1">{rollbackError}</p>
            </AlertDescription>
          </Alert>
        )}

        <div className="flex justify-between items-center pt-4 border-t border-slate-700">
          <p className="text-sm text-slate-400">
            Click on a version to see detailed changes
          </p>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="border-slate-600 text-slate-300 hover:bg-slate-700"
          >
            Close
          </Button>
        </div>
      </DialogContent>

      {/* Rollback Confirmation Dialog */}
      <Dialog open={showRollbackConfirm} onOpenChange={setShowRollbackConfirm}>
        <DialogContent className="bg-slate-800 border-slate-700">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-slate-100">
              <AlertCircle className="w-5 h-5 text-orange-400" />
              Confirm Rollback
            </DialogTitle>
            <DialogDescription className="text-slate-400">
              Are you sure you want to rollback to version{" "}
              <strong className="text-blue-400">v{selectedVersion}</strong>?
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-4">
            <Alert className="bg-orange-500/10 border-orange-500/50">
              <AlertCircle className="h-4 w-4 text-orange-400" />
              <AlertDescription className="text-slate-200 text-sm">
                <p className="font-semibold mb-2">This action will:</p>
                <ul className="list-disc list-inside space-y-1">
                  <li>Restore the server configuration from this version</li>
                  <li>Regenerate the server package</li>
                  <li>Create a new version in the history</li>
                  <li>The current version will remain in history</li>
                </ul>
              </AlertDescription>
            </Alert>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowRollbackConfirm(false)}
              disabled={isRollingBack}
              className="border-slate-600 text-slate-300 hover:bg-slate-700"
            >
              Cancel
            </Button>
            <Button
              onClick={() => selectedVersion && handleRollback(selectedVersion)}
              disabled={isRollingBack}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              {isRollingBack ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Rolling Back...
                </>
              ) : (
                <>
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Confirm Rollback
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Dialog>
  );
}
