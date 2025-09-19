"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { ServerSubmissionForm } from "@/components/community/server-submission-form";

export function SubmitModalHandler() {
  const searchParams = useSearchParams();
  const [showSubmissionForm, setShowSubmissionForm] = useState(false);

  // Check for submit parameter in URL
  useEffect(() => {
    const shouldShowModal = searchParams.get("tab") === "submit";
    setShowSubmissionForm(shouldShowModal);
  }, [searchParams]);

  const handleCloseModal = () => {
    setShowSubmissionForm(false);
    // Remove the tab parameter from URL
    const url = new URL(window.location.href);
    url.searchParams.delete("tab");
    window.history.replaceState({}, "", url.toString());
  };

  return (
    <Dialog open={showSubmissionForm} onOpenChange={handleCloseModal}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogTitle className="sr-only">Submit New MCP Server</DialogTitle>
        <ServerSubmissionForm onCancel={handleCloseModal} />
      </DialogContent>
    </Dialog>
  );
}
