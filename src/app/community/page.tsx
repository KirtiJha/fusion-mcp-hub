"use client";

import { Suspense } from "react";
import { Navigation } from "@/components/navigation";
import { CommunityPageContent } from "@/components/community/community-page-content";

export default function CommunityPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <Suspense fallback={<div className="p-8">Loading...</div>}>
        <CommunityPageContent />
      </Suspense>
    </div>
  );
}
