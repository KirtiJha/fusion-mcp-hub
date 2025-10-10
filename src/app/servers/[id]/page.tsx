"use client";

import { useParams } from "next/navigation";
import { useState, useEffect } from "react";
import { MCPServer } from "@/types/community";
import { Database, Zap, Search, Settings, FileText, Code } from "lucide-react";
import ServerDetailHeader from "@/components/ServerDetailHeader";
import ServerDetailTabs from "@/components/ServerDetailTabs";
import ServerOverview from "@/components/ServerOverview";
import ServerTools from "@/components/ServerTools";
import ServerInstallation from "@/components/ServerInstallation";
// import ServerTestingTab from "@/components/ServerTestingTab"; // Hidden

// Category icons mapping
const categoryIcons = {
  "Salesforce Management": Zap,
  "Data Access": Database,
  "Vector Database": Search,
  Integration: Settings,
  Analytics: FileText,
  Development: Code,
};

export default function ServerDetailPage() {
  const params = useParams();
  const [activeTab, setActiveTab] = useState<
    "overview" | "tools" | "installation" | "testing"
  >("overview");
  const [server, setServer] = useState<MCPServer | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchServer = async () => {
      try {
        setLoading(true);
        const response = await fetch(`/api/servers/${params.id}`);
        const result = await response.json();

        if (result.success) {
          setServer(result.data);
        } else {
          setError(result.error || "Server not found");
        }
      } catch (err) {
        setError("Failed to fetch server data");
        console.error("Error fetching server:", err);
      } finally {
        setLoading(false);
      }
    };

    if (params.id) {
      fetchServer();
    }
  }, [params.id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
          <p className="text-white">Loading server details...</p>
        </div>
      </div>
    );
  }

  if (error || !server) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white mb-4">
            {error || "Server Not Found"}
          </h1>
        </div>
      </div>
    );
  }

  const IconComponent =
    categoryIcons[server.category as keyof typeof categoryIcons] || Settings;

  const renderContent = () => {
    switch (activeTab) {
      case "tools":
        return <ServerTools server={server} />;
      case "installation":
        return <ServerInstallation server={server} />;
      // Testing tab is hidden
      // case "testing":
      //   return <ServerTestingTab server={server} />;
      default:
        return <ServerOverview server={server} />;
    }
  };

  return (
    <div className="min-h-screen">
      <ServerDetailHeader server={server} IconComponent={IconComponent} />
      <ServerDetailTabs activeTab={activeTab} setActiveTab={setActiveTab} />
      {renderContent()}
    </div>
  );
}
