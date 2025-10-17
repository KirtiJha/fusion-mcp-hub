"use client";

import { useState } from "react";
import { WorkspaceRole } from "@/types/workspace";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2, Mail, Shield, User, Eye, Plus, X } from "lucide-react";

interface InviteMemberDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  workspaceId: string;
  workspaceName: string;
  onInviteSent?: () => void;
}

interface InviteForm {
  email: string;
  role: WorkspaceRole;
}

export function InviteMemberDialog({
  open,
  onOpenChange,
  workspaceId,
  workspaceName,
  onInviteSent,
}: InviteMemberDialogProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [invites, setInvites] = useState<InviteForm[]>([
    { email: "", role: "member" },
  ]);

  const addInviteRow = () => {
    setInvites([...invites, { email: "", role: "member" }]);
  };

  const removeInviteRow = (index: number) => {
    if (invites.length === 1) return;
    setInvites(invites.filter((_, i) => i !== index));
  };

  const updateInvite = (
    index: number,
    field: keyof InviteForm,
    value: string
  ) => {
    const updated = [...invites];
    updated[index] = { ...updated[index], [field]: value };
    setInvites(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    // Validate emails
    const validInvites = invites.filter(
      (invite) => invite.email.trim() && invite.email.includes("@")
    );

    if (validInvites.length === 0) {
      setError("Please enter at least one valid email address");
      setLoading(false);
      return;
    }

    try {
      // Send invites sequentially
      const results = await Promise.allSettled(
        validInvites.map((invite) =>
          fetch(`/api/workspaces/${workspaceId}/members`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              email: invite.email.trim(),
              role: invite.role,
            }),
          })
        )
      );

      // Check for failures
      const failures = results.filter((r) => r.status === "rejected");
      if (failures.length > 0) {
        setError(
          `Failed to send ${failures.length} invitation${
            failures.length > 1 ? "s" : ""
          }`
        );
      } else {
        setSuccess(true);
        onInviteSent?.();

        // Auto-close after 2 seconds
        setTimeout(() => {
          onOpenChange(false);
          setInvites([{ email: "", role: "member" }]);
          setSuccess(false);
        }, 2000);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to send invitations"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (!loading) {
      onOpenChange(false);
      setError(null);
      setSuccess(false);
      setInvites([{ email: "", role: "member" }]);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="bg-gray-900 border-gray-800 text-white max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">
            Invite Team Members
          </DialogTitle>
          <DialogDescription className="text-gray-400">
            Invite people to collaborate in{" "}
            <span className="font-semibold text-white">{workspaceName}</span>
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Invite Rows */}
          <div className="space-y-3">
            {invites.map((invite, index) => (
              <div key={index} className="flex items-end space-x-2">
                {/* Email Input */}
                <div className="flex-1 space-y-2">
                  {index === 0 && (
                    <Label htmlFor={`email-${index}`} className="text-white">
                      Email Address *
                    </Label>
                  )}
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input
                      id={`email-${index}`}
                      type="email"
                      value={invite.email}
                      onChange={(e) =>
                        updateInvite(index, "email", e.target.value)
                      }
                      placeholder="colleague@example.com"
                      className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500 pl-10"
                      disabled={loading}
                    />
                  </div>
                </div>

                {/* Role Selector */}
                <div className="w-40 space-y-2">
                  {index === 0 && (
                    <Label htmlFor={`role-${index}`} className="text-white">
                      Role
                    </Label>
                  )}
                  <Select
                    value={invite.role}
                    onValueChange={(value) =>
                      updateInvite(index, "role", value as WorkspaceRole)
                    }
                    disabled={loading}
                  >
                    <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-gray-800 border-gray-700">
                      <SelectItem
                        value="admin"
                        className="text-white hover:bg-gray-700"
                      >
                        <div className="flex items-center space-x-2">
                          <Shield className="w-4 h-4 text-blue-400" />
                          <span>Admin</span>
                        </div>
                      </SelectItem>
                      <SelectItem
                        value="member"
                        className="text-white hover:bg-gray-700"
                      >
                        <div className="flex items-center space-x-2">
                          <User className="w-4 h-4 text-green-400" />
                          <span>Member</span>
                        </div>
                      </SelectItem>
                      <SelectItem
                        value="viewer"
                        className="text-white hover:bg-gray-700"
                      >
                        <div className="flex items-center space-x-2">
                          <Eye className="w-4 h-4 text-gray-400" />
                          <span>Viewer</span>
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Remove Button */}
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => removeInviteRow(index)}
                  disabled={loading || invites.length === 1}
                  className="text-gray-400 hover:text-red-400 hover:bg-red-500/10"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>

          {/* Add Another Button */}
          <Button
            type="button"
            variant="outline"
            onClick={addInviteRow}
            disabled={loading || invites.length >= 10}
            className="w-full border-gray-700 text-white hover:bg-gray-800"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Another Person
          </Button>

          {/* Role Descriptions */}
          <div className="p-4 rounded-lg bg-gray-800/50 border border-gray-700 space-y-2 text-sm">
            <h4 className="font-medium text-white">Role Permissions:</h4>
            <ul className="space-y-1 text-gray-400">
              <li className="flex items-start space-x-2">
                <Shield className="w-4 h-4 text-blue-400 mt-0.5" />
                <span>
                  <strong className="text-white">Admin:</strong> Can manage
                  settings, members, and all workspace content
                </span>
              </li>
              <li className="flex items-start space-x-2">
                <User className="w-4 h-4 text-green-400 mt-0.5" />
                <span>
                  <strong className="text-white">Member:</strong> Can create and
                  edit workspace content
                </span>
              </li>
              <li className="flex items-start space-x-2">
                <Eye className="w-4 h-4 text-gray-400 mt-0.5" />
                <span>
                  <strong className="text-white">Viewer:</strong> Can view but
                  not modify workspace content
                </span>
              </li>
            </ul>
          </div>

          {/* Success Message */}
          {success && (
            <div className="p-3 rounded-lg bg-green-500/10 border border-green-500/50 text-green-400 text-sm">
              Invitations sent successfully! Members will receive an email.
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/50 text-red-400 text-sm">
              {error}
            </div>
          )}

          {/* Footer Buttons */}
          <DialogFooter className="flex space-x-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={loading}
              className="border-gray-700 text-white hover:bg-gray-800"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading || invites.every((inv) => !inv.email.trim())}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Sending Invites...
                </>
              ) : (
                <>
                  <Mail className="w-4 h-4 mr-2" />
                  Send Invitations
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
