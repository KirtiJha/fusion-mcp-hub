"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle,
  User,
  Calendar,
  Package,
  GitBranch,
  ExternalLink,
  Mail,
  Tag,
  Loader2,
} from "lucide-react";
import type { ServerSubmissionDocument } from "@/types/community";

interface SubmissionReviewModalProps {
  submission: ServerSubmissionDocument;
  isOpen: boolean;
  onClose: () => void;
  onReviewComplete: () => void;
}

export function SubmissionReviewModal({
  submission,
  isOpen,
  onClose,
  onReviewComplete,
}: SubmissionReviewModalProps) {
  const [reviewNotes, setReviewNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleReview = async (action: "approve" | "reject") => {
    if (!reviewNotes.trim()) {
      setError("Please provide review notes");
      return;
    }

    setIsSubmitting(true);
    setError("");

    try {
      const response = await fetch(
        `/api/admin/submissions/${submission.submissionId}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action,
            reviewNotes: reviewNotes.trim(),
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to submit review");
      }

      onReviewComplete();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to submit review");
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending":
        return <Clock className="h-4 w-4 text-yellow-500" />;
      case "approved":
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "rejected":
        return <XCircle className="h-4 w-4 text-red-500" />;
      case "needs_changes":
        return <AlertTriangle className="h-4 w-4 text-orange-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20";
      case "approved":
        return "bg-green-500/10 text-green-500 border-green-500/20";
      case "rejected":
        return "bg-red-500/10 text-red-500 border-red-500/20";
      case "needs_changes":
        return "bg-orange-500/10 text-orange-500 border-orange-500/20";
      default:
        return "bg-gray-500/10 text-gray-500 border-gray-500/20";
    }
  };

  const serverData = submission.serverData;
  const validationResults = submission.validationResults;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-gray-900 border-gray-800 text-white">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <Package className="h-5 w-5 text-blue-500" />
            {serverData.name}
            <Badge className={`border ${getStatusColor(submission.status)}`}>
              <div className="flex items-center gap-1">
                {getStatusIcon(submission.status)}
                <span className="capitalize">
                  {submission.status.replace("_", " ")}
                </span>
              </div>
            </Badge>
          </DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid w-full grid-cols-4 bg-gray-800">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="details">Details</TabsTrigger>
            <TabsTrigger value="validation">Validation</TabsTrigger>
            <TabsTrigger value="review">Review</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <Card className="bg-gray-800/50 border-gray-700">
              <CardHeader>
                <CardTitle className="text-lg text-white">
                  Basic Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-300">
                      Name
                    </label>
                    <p className="text-white">{serverData.name}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-300">
                      Version
                    </label>
                    <p className="text-white flex items-center gap-2">
                      <GitBranch className="h-4 w-4" />
                      {serverData.version}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-300">
                      Category
                    </label>
                    <p className="text-white">{serverData.category}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-300">
                      Language
                    </label>
                    <p className="text-white">{serverData.language}</p>
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-300">
                    Description
                  </label>
                  <p className="text-white mt-1">{serverData.description}</p>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-300">
                    Tags
                  </label>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {serverData.tags?.map((tag, index) => (
                      <Badge
                        key={index}
                        variant="outline"
                        className="border-gray-600"
                      >
                        <Tag className="h-3 w-3 mr-1" />
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gray-800/50 border-gray-700">
              <CardHeader>
                <CardTitle className="text-lg text-white">
                  Author Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-300">
                      Author
                    </label>
                    <p className="text-white flex items-center gap-2">
                      <User className="h-4 w-4" />
                      {serverData.author?.name}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-300">
                      Email
                    </label>
                    <p className="text-white flex items-center gap-2">
                      <Mail className="h-4 w-4" />
                      {serverData.author?.email}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gray-800/50 border-gray-700">
              <CardHeader>
                <CardTitle className="text-lg text-white">
                  Submission Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-300">
                      Submitted
                    </label>
                    <p className="text-white flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      {new Date(submission.submittedAt).toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-300">
                      Submission Type
                    </label>
                    <p className="text-white">{submission.submissionType}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Details Tab */}
          <TabsContent value="details" className="space-y-6">
            <Card className="bg-gray-800/50 border-gray-700">
              <CardHeader>
                <CardTitle className="text-lg text-white">
                  Repository & Links
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {serverData.githubUrl && (
                  <div>
                    <label className="text-sm font-medium text-gray-300">
                      GitHub Repository
                    </label>
                    <a
                      href={serverData.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-400 hover:text-blue-300 flex items-center gap-2 mt-1"
                    >
                      <GitBranch className="h-4 w-4" />
                      {serverData.githubUrl}
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                )}

                {serverData.npmPackage && (
                  <div>
                    <label className="text-sm font-medium text-gray-300">
                      NPM Package
                    </label>
                    <p className="text-white mt-1">{serverData.npmPackage}</p>
                  </div>
                )}

                {serverData.license && (
                  <div>
                    <label className="text-sm font-medium text-gray-300">
                      License
                    </label>
                    <p className="text-white mt-1">{serverData.license}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {serverData.features && serverData.features.length > 0 && (
              <Card className="bg-gray-800/50 border-gray-700">
                <CardHeader>
                  <CardTitle className="text-lg text-white">Features</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {serverData.features.map((feature, index) => (
                      <li
                        key={index}
                        className="text-white flex items-start gap-2"
                      >
                        <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            {serverData.setupInstructions &&
              serverData.setupInstructions.length > 0 && (
                <Card className="bg-gray-800/50 border-gray-700">
                  <CardHeader>
                    <CardTitle className="text-lg text-white">
                      Setup Instructions
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {serverData.setupInstructions.map(
                        (instruction, index) => (
                          <div
                            key={index}
                            className="border-l-2 border-blue-500 pl-4"
                          >
                            <h4 className="font-medium text-white">
                              Step {instruction.step}: {instruction.title}
                            </h4>
                            <p className="text-gray-300 mt-1">
                              {instruction.description}
                            </p>
                            {instruction.code && (
                              <pre className="bg-gray-900 p-3 rounded mt-2 text-sm overflow-x-auto">
                                <code className="text-green-400">
                                  {instruction.code}
                                </code>
                              </pre>
                            )}
                          </div>
                        )
                      )}
                    </div>
                  </CardContent>
                </Card>
              )}
          </TabsContent>

          {/* Validation Tab */}
          <TabsContent value="validation" className="space-y-6">
            <Card className="bg-gray-800/50 border-gray-700">
              <CardHeader>
                <CardTitle className="text-lg text-white">
                  Validation Results
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-3 gap-4">
                  <div className="flex items-center gap-2">
                    {validationResults.schemaValid ? (
                      <CheckCircle className="h-4 w-4 text-green-500" />
                    ) : (
                      <XCircle className="h-4 w-4 text-red-500" />
                    )}
                    <span className="text-sm text-gray-300">Schema Valid</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {validationResults.githubAccessible ? (
                      <CheckCircle className="h-4 w-4 text-green-500" />
                    ) : (
                      <XCircle className="h-4 w-4 text-red-500" />
                    )}
                    <span className="text-sm text-gray-300">
                      GitHub Accessible
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {validationResults.npmPackageExists ? (
                      <CheckCircle className="h-4 w-4 text-green-500" />
                    ) : (
                      <XCircle className="h-4 w-4 text-red-500" />
                    )}
                    <span className="text-sm text-gray-300">
                      NPM Package Exists
                    </span>
                  </div>
                </div>

                {validationResults.errors.length > 0 && (
                  <Alert className="border-red-500/20 bg-red-500/10">
                    <XCircle className="h-4 w-4 text-red-500" />
                    <AlertDescription className="text-red-300">
                      <div className="font-medium mb-2">Validation Errors:</div>
                      <ul className="space-y-1">
                        {validationResults.errors.map((error, index) => (
                          <li key={index} className="text-sm">
                            • {error}
                          </li>
                        ))}
                      </ul>
                    </AlertDescription>
                  </Alert>
                )}

                {validationResults.warnings.length > 0 && (
                  <Alert className="border-yellow-500/20 bg-yellow-500/10">
                    <AlertTriangle className="h-4 w-4 text-yellow-500" />
                    <AlertDescription className="text-yellow-300">
                      <div className="font-medium mb-2">
                        Validation Warnings:
                      </div>
                      <ul className="space-y-1">
                        {validationResults.warnings.map((warning, index) => (
                          <li key={index} className="text-sm">
                            • {warning}
                          </li>
                        ))}
                      </ul>
                    </AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Review Tab */}
          <TabsContent value="review" className="space-y-6">
            <Card className="bg-gray-800/50 border-gray-700">
              <CardHeader>
                <CardTitle className="text-lg text-white">
                  Review Submission
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-300 mb-2 block">
                    Review Notes
                  </label>
                  <Textarea
                    value={reviewNotes}
                    onChange={(e) => setReviewNotes(e.target.value)}
                    placeholder="Provide detailed feedback about this submission..."
                    className="min-h-[120px] bg-gray-800 border-gray-700 text-white resize-none"
                  />
                </div>

                {error && (
                  <Alert className="border-red-500/20 bg-red-500/10">
                    <XCircle className="h-4 w-4 text-red-500" />
                    <AlertDescription className="text-red-300">
                      {error}
                    </AlertDescription>
                  </Alert>
                )}

                <div className="flex gap-3 pt-4">
                  <Button
                    onClick={() => handleReview("approve")}
                    disabled={isSubmitting || !reviewNotes.trim()}
                    className="flex-1 bg-green-600 hover:bg-green-700"
                  >
                    {isSubmitting ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <CheckCircle className="h-4 w-4 mr-2" />
                    )}
                    Approve Submission
                  </Button>
                  <Button
                    onClick={() => handleReview("reject")}
                    disabled={isSubmitting || !reviewNotes.trim()}
                    variant="destructive"
                    className="flex-1"
                  >
                    {isSubmitting ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <XCircle className="h-4 w-4 mr-2" />
                    )}
                    Reject Submission
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
