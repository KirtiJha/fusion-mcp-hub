"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { MCPServer } from "@/types/community";
import { Settings, Edit } from "lucide-react";
import { Button } from "@/components/ui/button";
import ServerDetailHeader from "@/components/ServerDetailHeader";
import ServerDetailTabs from "@/components/ServerDetailTabs";
import ServerOverview from "@/components/ServerOverview";
import ServerTools from "@/components/ServerTools";
import ServerInstallation from "@/components/ServerInstallation";
import { AdminServerEdit } from "@/components/admin/AdminServerEdit";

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
  const { data: session } = useSession();
  const [activeTab, setActiveTab] = useState<
    "overview" | "tools" | "installation" | "testing"
  >("overview");
  const [showEditModal, setShowEditModal] = useState(false);
  const [currentServer, setCurrentServer] = useState(server);

  // Check if user is admin
  const isAdmin = session?.user?.role === "admin";

  const handleServerUpdate = (updatedServer: MCPServer) => {
    setCurrentServer(updatedServer);
    // Optionally refresh the page or show success message
    window.location.reload();
  };

  const IconComponent =
    categoryIcons[currentServer.category as keyof typeof categoryIcons] ||
    Settings;

  const renderContent = () => {
    switch (activeTab) {
      case "tools":
        return <ServerTools server={currentServer} />;
      case "installation":
        return <ServerInstallation server={currentServer} />;
      default:
        return <ServerOverview server={currentServer} />;
    }
  };

  return (
    <div className="min-h-screen">
      <ServerDetailHeader
        server={currentServer}
        IconComponent={IconComponent}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Admin Edit Button */}
        {isAdmin && (
          <div className="mb-6 flex justify-end">
            <Button
              onClick={() => setShowEditModal(true)}
              variant="outline"
              className="flex items-center gap-2"
            >
              <Edit className="h-4 w-4" />
              Edit Server
            </Button>
          </div>
        )}

        <ServerDetailTabs activeTab={activeTab} setActiveTab={setActiveTab} />
        <div className="mt-8">{renderContent()}</div>
      </div>

      {/* Admin Edit Modal */}
      {isAdmin && showEditModal && (
        <AdminServerEdit
          server={currentServer}
          isOpen={showEditModal}
          onClose={() => setShowEditModal(false)}
          onUpdate={handleServerUpdate}
        />
      )}
    </div>
  );
}
