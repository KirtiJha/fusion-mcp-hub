"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { FileJson, Plus, Loader2, CheckCircle, AlertCircle } from "lucide-react";
import { toast } from "sonner";

export function AddServerFromJSONModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [jsonInput, setJsonInput] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const validateJSON = (jsonString: string): boolean => {
    try {
      const parsed = JSON.parse(jsonString);
      
      // Required fields validation
      const requiredFields = ['name', 'description', 'version', 'language', 'category'];
      const missingFields = requiredFields.filter(field => !parsed[field]);
      
      if (missingFields.length > 0) {
        setValidationError(`Missing required fields: ${missingFields.join(', ')}`);
        return false;
      }

      // Tools array validation
      if (!Array.isArray(parsed.tools)) {
        setValidationError('Tools must be an array');
        return false;
      }

      setValidationError(null);
      return true;
    } catch (error) {
      setValidationError(`Invalid JSON: ${error instanceof Error ? error.message : 'Unknown error'}`);
      return false;
    }
  };

  const handleSubmit = async () => {
    if (!jsonInput.trim()) {
      toast.error("Please enter server JSON");
      return;
    }

    // Validate JSON
    if (!validateJSON(jsonInput)) {
      toast.error(validationError || "Invalid JSON format");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/servers/add-from-json", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ serverData: JSON.parse(jsonInput) }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to add server");
      }

      toast.success("Server added successfully!");
      setJsonInput("");
      setIsOpen(false);
      
      // Refresh the page to show the new server
      window.location.reload();
    } catch (error) {
      console.error("Error adding server:", error);
      toast.error(error instanceof Error ? error.message : "Failed to add server");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleJSONChange = (value: string) => {
    setJsonInput(value);
    if (value.trim()) {
      validateJSON(value);
    } else {
      setValidationError(null);
    }
  };

  const exampleJSON = `{
  "id": "example-server",
  "name": "Example MCP Server",
  "description": "An example server description",
  "version": "1.0.0",
  "language": "Python",
  "category": "Development",
  "features": [
    "Feature 1",
    "Feature 2"
  ],
  "tools": [
    {
      "name": "example_tool",
      "description": "Tool description",
      "parameters": ["param1", "param2"],
      "example": "Example usage"
    }
  ],
  "setupInstructions": [
    {
      "step": 1,
      "title": "Installation",
      "description": "Install dependencies",
      "code": "npm install"
    }
  ],
  "useCases": [
    "Use case 1",
    "Use case 2"
  ],
  "githubUrl": "https://github.com/username/repo",
  "icon": "🚀",
  "color": "from-blue-500 to-purple-600",
  "tags": ["tag1", "tag2"],
  "license": "MIT",
  "authorName": "Author Name"
}`;

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          className="flex items-center gap-2 border-green-600 text-green-400 hover:bg-green-600 hover:text-white"
        >
          <FileJson className="w-4 h-4" />
          <span className="hidden sm:inline">Add Server With JSON</span>
          <span className="sm:hidden">JSON</span>
        </Button>
      </DialogTrigger>

      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-slate-900 border-slate-700">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-white flex items-center gap-2">
            <FileJson className="w-6 h-6 text-green-400" />
            Add Server With JSON
          </DialogTitle>
          <DialogDescription className="text-slate-400">
            Paste the complete server specification in JSON format. The server will be added to the MongoDB collection and immediately available.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 mt-4">
          {/* JSON Input */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Server JSON Specification
            </label>
            <Textarea
              placeholder={exampleJSON}
              value={jsonInput}
              onChange={(e) => handleJSONChange(e.target.value)}
              className="min-h-[400px] font-mono text-sm bg-slate-800 border-slate-700 text-white"
            />
          </div>

          {/* Validation Feedback */}
          {validationError && (
            <div className="flex items-start gap-2 p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
              <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-red-400">Validation Error</p>
                <p className="text-xs text-red-300 mt-1">{validationError}</p>
              </div>
            </div>
          )}

          {!validationError && jsonInput.trim() && (
            <div className="flex items-start gap-2 p-3 bg-green-500/10 border border-green-500/20 rounded-lg">
              <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-green-400">Valid JSON</p>
                <p className="text-xs text-green-300 mt-1">Server data structure looks good!</p>
              </div>
            </div>
          )}

          {/* Example Template */}
          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4">
            <h4 className="text-sm font-semibold text-white mb-2">Required Fields:</h4>
            <ul className="text-xs text-slate-400 space-y-1 list-disc list-inside">
              <li>name, description, version, language, category</li>
              <li>tools (array with name, description, parameters, example)</li>
              <li>features (array of strings)</li>
              <li>setupInstructions (array with step, title, description, code)</li>
              <li>useCases (array of strings)</li>
              <li>githubUrl, icon, color, tags, license, authorName</li>
            </ul>
            <Button
              variant="ghost"
              size="sm"
              className="mt-2 text-blue-400 hover:text-blue-300"
              onClick={() => setJsonInput(exampleJSON)}
            >
              Load Example Template
            </Button>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-700">
            <Button
              variant="outline"
              onClick={() => setIsOpen(false)}
              disabled={isSubmitting}
              className="border-slate-600 text-slate-400 hover:bg-slate-800"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={isSubmitting || !jsonInput.trim() || !!validationError}
              className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white"
            >
              {isSubmitting ? (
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
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
