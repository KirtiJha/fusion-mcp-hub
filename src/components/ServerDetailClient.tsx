"use client";

import { useState } from "react";
import { MCPServer } from "@/types/community";
import { Settings } from "lucide-react";
import ServerDetailHeader from "@/components/ServerDetailHeader";
import ServerDetailTabs from "@/components/ServerDetailTabs";
import ServerOverview from "@/components/ServerOverview";
import ServerTools from "@/components/ServerTools";
import ServerInstallation from "@/components/ServerInstallation";

// Category icons mapping
import { Database, Zap, Search, FileText, Code } from "lucide-react";

const categoryIcons = {
  "Salesforce Management": Zap,
  "Data Access": Database,
  "Vector Database": Search,
  Integration: Settings,
  Analytics: FileText,
  Development: Code,
};

interface ServerDetailClientProps {
  server: MCPServer;
}

export function ServerDetailClient({ server }: ServerDetailClientProps) {
  const [activeTab, setActiveTab] = useState<
    "overview" | "tools" | "installation" | "testing"
  >("overview");

  const IconComponent =
    categoryIcons[server.category as keyof typeof categoryIcons] || Settings;

  const renderContent = () => {
    switch (activeTab) {
      case "tools":
        return <ServerTools server={server} />;
      case "installation":
        return <ServerInstallation server={server} />;
      default:
        return <ServerOverview server={server} />;
    }
  };

  return (
    <div className="min-h-screen">
      <ServerDetailHeader server={server} IconComponent={IconComponent} />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <ServerDetailTabs activeTab={activeTab} setActiveTab={setActiveTab} />
        <div className="mt-8">{renderContent()}</div>
      </div>
    </div>
  );
}
