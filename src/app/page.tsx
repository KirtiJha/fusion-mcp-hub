import { Suspense } from "react";
import { Hero } from "@/components/Hero";
import { Footer } from "@/components/Footer";
import { Navigation } from "@/components/navigation";
import { ServerGrid } from "@/components/ServerGrid";
import { ServerCardSkeletonGrid } from "@/components/skeletons/ServerCardSkeleton";
import { getServers } from "@/lib/server-data";

/**
 * Home Page - Server Component
 * Data is fetched on the server for optimal performance
 */
export default async function Home() {
  // Fetch servers directly on the server (much faster than client-side API calls)
  const servers = await getServers();

  return (
    <div className="min-h-screen bg-gray-950">
      <Navigation />
      
      {/* Hero Section with server stats */}
      <Hero servers={servers} isLoading={false} />

      {/* Server Grid - Client Component for interactivity */}
      <Suspense fallback={<ServerCardSkeletonGrid count={8} />}>
        <ServerGrid initialServers={servers} />
      </Suspense>

      <Footer />
    </div>
  );
}
