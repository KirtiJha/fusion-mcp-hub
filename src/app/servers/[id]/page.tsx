'use client';

import { useParams } from 'next/navigation';
import { useState } from 'react';
import { mcpServers } from '@/data/mcpServers';
import { Database, Zap, Search, Settings, FileText, Code } from 'lucide-react';
import ServerDetailHeader from '@/components/ServerDetailHeader';
import ServerDetailTabs from '@/components/ServerDetailTabs';
import ServerOverview from '@/components/ServerOverview';
import ServerTools from '@/components/ServerTools';
import ServerInstallation from '@/components/ServerInstallation';
import ServerTestingTab from '@/components/ServerTestingTab';

// Category icons mapping
const categoryIcons = {
  'Salesforce Management': Zap,
  'Data Access': Database,
  'Vector Database': Search,
  'Integration': Settings,
  'Analytics': FileText,
  'Development': Code
};

export default function ServerDetailPage() {
  const params = useParams();
  const [activeTab, setActiveTab] = useState<'overview' | 'tools' | 'installation' | 'testing'>('overview');

  const server = mcpServers.find(s => s.id === params.id);
  
  if (!server) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white mb-4">Server Not Found</h1>
        </div>
      </div>
    );
  }

  const IconComponent = categoryIcons[server.category as keyof typeof categoryIcons] || Settings;

  const renderContent = () => {
    switch (activeTab) {
      case 'tools':
        return <ServerTools server={server} />;
      case 'installation':
        return <ServerInstallation server={server} />;
      case 'testing':
        return <ServerTestingTab server={server} />;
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