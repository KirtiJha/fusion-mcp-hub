import { Hero } from "@/components/Hero";
import { Footer } from "@/components/Footer";
import { Navigation } from "@/components/navigation";
import { ServerGrid } from "@/components/ServerGrid";
import { CustomServerInstructions } from "@/components/CustomServerInstructions";
import { getServers } from "@/lib/server-data";
import { auth } from "@/auth";

/**
 * Home Page - Server Component
 * Data is fetched on the server for optimal performance
 */
export default async function Home() {
  // Fetch servers and session directly on the server
  const servers = await getServers();
  const session = await auth();

  return (
    <div className="min-h-screen bg-gray-950">
      <Navigation />

      {/* Hero Section with server stats */}
      <Hero servers={servers} isLoading={false} />

      {/* How to Use Custom Servers - Collapsible Instructions */}
      <CustomServerInstructions />

      {/* Server Grid - Client Component for interactivity */}
      <ServerGrid initialServers={servers} initialSession={session} />

      <Footer />
    </div>
  );
}
