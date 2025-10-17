"use client";

import { useState } from "react";
import { Workspace } from "@/types/workspace";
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
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Loader2, Palette, Image as ImageIcon } from "lucide-react";

interface CreateWorkspaceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onWorkspaceCreated: (workspace: Workspace) => void;
}

const WORKSPACE_COLORS = [
  { name: "Purple", value: "#9333EA", class: "bg-purple-600" },
  { name: "Blue", value: "#3B82F6", class: "bg-blue-600" },
  { name: "Green", value: "#10B981", class: "bg-green-500" },
  { name: "Red", value: "#EF4444", class: "bg-red-500" },
  { name: "Orange", value: "#F59E0B", class: "bg-orange-500" },
  { name: "Pink", value: "#EC4899", class: "bg-pink-500" },
  { name: "Indigo", value: "#6366F1", class: "bg-indigo-500" },
  { name: "Teal", value: "#14B8A6", class: "bg-teal-500" },
];

const WORKSPACE_ICONS = [
  { name: "Team", emoji: "👥" },
  { name: "Project", emoji: "🚀" },
  { name: "Development", emoji: "💻" },
  { name: "Design", emoji: "🎨" },
  { name: "Marketing", emoji: "📢" },
  { name: "Sales", emoji: "💼" },
  { name: "Support", emoji: "🆘" },
  { name: "Analytics", emoji: "📊" },
  { name: "Research", emoji: "🔬" },
  { name: "Education", emoji: "📚" },
];

export function CreateWorkspaceDialog({
  open,
  onOpenChange,
  onWorkspaceCreated,
}: CreateWorkspaceDialogProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    icon: "👥",
    color: "#9333EA",
    isPersonal: false,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/workspaces", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to create workspace");
      }

      const { workspace } = await response.json();
      onWorkspaceCreated(workspace);

      // Reset form
      setFormData({
        name: "",
        description: "",
        icon: "👥",
        color: "#9333EA",
        isPersonal: false,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (!loading) {
      onOpenChange(false);
      setError(null);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="bg-gray-900 border-gray-800 text-white max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">
            Create New Workspace
          </DialogTitle>
          <DialogDescription className="text-gray-400">
            Create a collaborative workspace to share workflows, custom servers,
            and configurations with your team.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Workspace Name */}
          <div className="space-y-2">
            <Label htmlFor="name" className="text-white">
              Workspace Name *
            </Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              placeholder="e.g., Engineering Team, Marketing Hub"
              className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500"
              required
              disabled={loading}
            />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description" className="text-white">
              Description
            </Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              placeholder="Brief description of this workspace's purpose"
              className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500 min-h-[80px]"
              disabled={loading}
            />
          </div>

          {/* Icon Picker */}
          <div className="space-y-2">
            <Label className="text-white flex items-center space-x-2">
              <ImageIcon className="w-4 h-4" />
              <span>Workspace Icon</span>
            </Label>
            <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
              {WORKSPACE_ICONS.map((icon) => (
                <button
                  key={icon.emoji}
                  type="button"
                  onClick={() => setFormData({ ...formData, icon: icon.emoji })}
                  className={`p-3 text-2xl rounded-lg border-2 transition-all hover:scale-110 ${
                    formData.icon === icon.emoji
                      ? "border-blue-500 bg-blue-500/20"
                      : "border-gray-700 bg-gray-800 hover:border-gray-600"
                  }`}
                  disabled={loading}
                  title={icon.name}
                >
                  {icon.emoji}
                </button>
              ))}
            </div>
          </div>

          {/* Color Picker */}
          <div className="space-y-2">
            <Label className="text-white flex items-center space-x-2">
              <Palette className="w-4 h-4" />
              <span>Workspace Color</span>
            </Label>
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
              {WORKSPACE_COLORS.map((color) => (
                <button
                  key={color.value}
                  type="button"
                  onClick={() =>
                    setFormData({ ...formData, color: color.value })
                  }
                  className={`h-12 rounded-lg border-2 transition-all hover:scale-110 ${
                    color.class
                  } ${
                    formData.color === color.value
                      ? "border-white ring-2 ring-white/50"
                      : "border-gray-700"
                  }`}
                  disabled={loading}
                  title={color.name}
                />
              ))}
            </div>
          </div>

          {/* Personal Workspace Checkbox */}
          <div className="flex items-start space-x-3 p-4 rounded-lg bg-gray-800/50 border border-gray-700">
            <Checkbox
              id="isPersonal"
              checked={formData.isPersonal}
              onCheckedChange={(checked) =>
                setFormData({ ...formData, isPersonal: checked === true })
              }
              disabled={loading}
              className="mt-0.5"
            />
            <div className="flex-1">
              <Label
                htmlFor="isPersonal"
                className="text-white font-medium cursor-pointer"
              >
                Personal Workspace
              </Label>
              <p className="text-sm text-gray-400 mt-1">
                This workspace is only visible to you. You can convert it to a
                team workspace later by inviting members.
              </p>
            </div>
          </div>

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
              disabled={loading || !formData.name.trim()}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Creating...
                </>
              ) : (
                "Create Workspace"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
