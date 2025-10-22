"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  MessageSquare,
  Send,
  Bug,
  Lightbulb,
  MessageCircle,
  Star,
  CheckCircle,
  Loader2,
} from "lucide-react";
import { FeedbackType } from "@/types/feedback";

export function FeedbackButton() {
  const { data: session } = useSession();
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    type: "suggestion" as FeedbackType,
    title: "",
    description: "",
  });

  // Reset form when dialog closes
  useEffect(() => {
    if (!isOpen) {
      setFormData({
        type: "suggestion",
        title: "",
        description: "",
      });
      setError(null);
      setShowSuccess(false);
    }
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!formData.title.trim() || !formData.description.trim()) {
      setError("Please fill in all required fields");
      return;
    }

    setIsSubmitting(true);

    try {
      // Collect metadata
      const metadata = {
        url: window.location.href,
        userAgent: navigator.userAgent,
        browser: getBrowserInfo(),
        os: getOSInfo(),
      };

      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          metadata,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to submit feedback");
      }

      setShowSuccess(true);
      setTimeout(() => {
        setIsOpen(false);
      }, 2000);
    } catch (err) {
      const error = err as Error;
      setError(error.message || "Failed to submit feedback. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Helper functions
  const getBrowserInfo = () => {
    const ua = navigator.userAgent;
    if (ua.includes("Chrome")) return "Chrome";
    if (ua.includes("Firefox")) return "Firefox";
    if (ua.includes("Safari")) return "Safari";
    if (ua.includes("Edge")) return "Edge";
    return "Unknown";
  };

  const getOSInfo = () => {
    const ua = navigator.userAgent;
    if (ua.includes("Mac")) return "macOS";
    if (ua.includes("Win")) return "Windows";
    if (ua.includes("Linux")) return "Linux";
    if (ua.includes("Android")) return "Android";
    if (ua.includes("iOS")) return "iOS";
    return "Unknown";
  };

  const typeIcons = {
    bug: <Bug className="w-4 h-4" />,
    feature: <Star className="w-4 h-4" />,
    suggestion: <Lightbulb className="w-4 h-4" />,
    other: <MessageCircle className="w-4 h-4" />,
  };

  const typeLabels = {
    bug: "Bug Report",
    feature: "Feature Request",
    suggestion: "Suggestion",
    other: "Other",
  };

  const typeColors = {
    bug: "text-red-500",
    feature: "text-purple-500",
    suggestion: "text-yellow-500",
    other: "text-blue-500",
  };

  // Don't show if not logged in
  if (!session?.user) {
    return null;
  }

  return (
    <>
      {/* Floating Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-4 right-4 z-50 group"
        aria-label="Give Feedback"
        title="Give Feedback"
      >
        <div className="relative">
          {/* Pulse animation - only on hover */}
          <div className="absolute inset-0 bg-blue-500 rounded-full opacity-0 group-hover:opacity-50 animate-pulse transition-opacity" />

          {/* Main button */}
          <div className="relative flex items-center justify-center gap-1.5 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-3 py-2 rounded-full shadow-md hover:shadow-lg transition-all duration-200 group-hover:scale-105">
            <MessageSquare className="w-4 h-4" />
            <span className="text-xs font-medium hidden sm:inline">Feedback</span>
          </div>
        </div>
      </button>

      {/* Feedback Dialog */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-[600px] bg-gray-900 border-gray-800">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-white flex items-center gap-2">
              <MessageSquare className="w-6 h-6 text-blue-400" />
              Share Your Feedback
            </DialogTitle>
            <DialogDescription className="text-gray-400">
              Help us improve Fusion MCP Hub by sharing your thoughts, reporting
              bugs, or suggesting new features.
            </DialogDescription>
          </DialogHeader>

          {showSuccess ? (
            <div className="py-8 text-center">
              <div className="flex justify-center mb-4">
                <CheckCircle className="w-16 h-16 text-green-500" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">
                Thank You!
              </h3>
              <p className="text-gray-400">
                Your feedback has been submitted successfully.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              {/* Type Selection */}
              <div className="space-y-2">
                <Label htmlFor="type" className="text-white">
                  What would you like to share? *
                </Label>
                <Select
                  value={formData.type}
                  onValueChange={(value: FeedbackType) =>
                    setFormData({ ...formData, type: value })
                  }
                >
                  <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-800 border-gray-700">
                    {(Object.keys(typeLabels) as FeedbackType[]).map((type) => (
                      <SelectItem
                        key={type}
                        value={type}
                        className="text-white hover:bg-gray-700"
                      >
                        <div className="flex items-center gap-2">
                          <span className={typeColors[type]}>
                            {typeIcons[type]}
                          </span>
                          {typeLabels[type]}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Title */}
              <div className="space-y-2">
                <Label htmlFor="title" className="text-white">
                  Title *
                </Label>
                <Input
                  id="title"
                  placeholder="Brief summary of your feedback"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500"
                  required
                />
              </div>

              {/* Description */}
              <div className="space-y-2">
                <Label htmlFor="description" className="text-white">
                  Description *
                </Label>
                <Textarea
                  id="description"
                  placeholder="Provide detailed information about your feedback..."
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500 min-h-[120px]"
                  required
                />
                <p className="text-xs text-gray-500">
                  {formData.description.length} characters
                </p>
              </div>

              {/* Error Alert */}
              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              {/* Action Buttons */}
              <div className="flex justify-end gap-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsOpen(false)}
                  className="border-gray-700 text-gray-300 hover:bg-gray-800"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4 mr-2" />
                      Submit Feedback
                    </>
                  )}
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
