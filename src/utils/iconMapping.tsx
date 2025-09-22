import { IconType } from "react-icons";
import {
  // Salesforce/CRM
  SiSalesforce,
  // GitHub
  SiGithub,
  // File Storage
  SiDropbox,
  // Collaboration
  SiJira,
  // Development
  SiTypescript,
  SiJavascript,
  SiPython,
  SiGo,
} from "react-icons/si";

import {
  // Generic icons from FontAwesome
  FaServer,
  FaBrain,
} from "react-icons/fa";

import {
  // React Icons
  RiAdminLine,
  RiTeamLine,
  RiCloudLine,
  RiDatabaseLine,
  RiCodeLine,
  RiRocketLine,
  RiBarChartLine,
} from "react-icons/ri";

export interface TechIcon {
  icon: IconType;
  color: string;
  bgColor: string;
}

// Technology-specific icon mapping
export const getTechIcon = (name: string, category?: string): TechIcon => {
  const normalizedName = name.toLowerCase();
  const normalizedCategory = category?.toLowerCase() || "";

  // Salesforce related
  if (
    normalizedName.includes("salesforce") ||
    normalizedCategory.includes("salesforce")
  ) {
    return {
      icon: SiSalesforce,
      color: "text-blue-500",
      bgColor: "bg-blue-500/10",
    };
  }

  // GitHub related
  if (
    normalizedName.includes("github") ||
    normalizedCategory.includes("github")
  ) {
    return {
      icon: SiGithub,
      color: "text-gray-300",
      bgColor: "bg-gray-500/10",
    };
  }

  // Vector Database / Milvus
  if (
    normalizedName.includes("milvus") ||
    normalizedName.includes("vector") ||
    normalizedCategory.includes("vector")
  ) {
    return {
      icon: FaBrain,
      color: "text-purple-500",
      bgColor: "bg-purple-500/10",
    };
  }

  // IBM/Carbon Design
  if (
    normalizedName.includes("carbon") ||
    normalizedName.includes("ibm") ||
    normalizedCategory.includes("design")
  ) {
    return {
      icon: FaBrain, // Using brain icon for design/intelligence
      color: "text-blue-600",
      bgColor: "bg-blue-600/10",
    };
  }

  // Box/File Storage
  if (
    normalizedName.includes("box") ||
    normalizedCategory.includes("storage") ||
    normalizedCategory.includes("file")
  ) {
    return {
      icon: SiDropbox,
      color: "text-blue-400",
      bgColor: "bg-blue-400/10",
    };
  }

  // Atlassian/Jira/Confluence
  if (
    normalizedName.includes("atlassian") ||
    normalizedName.includes("jira") ||
    normalizedName.includes("confluence")
  ) {
    return {
      icon: SiJira,
      color: "text-blue-600",
      bgColor: "bg-blue-600/10",
    };
  }

  // Admin tools
  if (
    normalizedName.includes("admin") ||
    normalizedCategory.includes("admin")
  ) {
    return {
      icon: RiAdminLine,
      color: "text-red-500",
      bgColor: "bg-red-500/10",
    };
  }

  // DevOps tools
  if (
    normalizedName.includes("devops") ||
    normalizedCategory.includes("devops") ||
    normalizedName.includes("deployment")
  ) {
    return {
      icon: RiRocketLine,
      color: "text-green-500",
      bgColor: "bg-green-500/10",
    };
  }

  // Developer tools
  if (
    normalizedName.includes("developer") ||
    normalizedName.includes("development") ||
    normalizedCategory.includes("development")
  ) {
    return {
      icon: RiCodeLine,
      color: "text-purple-500",
      bgColor: "bg-purple-500/10",
    };
  }

  // Business tools
  if (
    normalizedName.includes("business") ||
    normalizedCategory.includes("business")
  ) {
    return {
      icon: RiBarChartLine,
      color: "text-blue-500",
      bgColor: "bg-blue-500/10",
    };
  }

  // Language specific
  if (normalizedName.includes("typescript") || normalizedName.includes("ts")) {
    return {
      icon: SiTypescript,
      color: "text-blue-600",
      bgColor: "bg-blue-600/10",
    };
  }

  if (normalizedName.includes("javascript") || normalizedName.includes("js")) {
    return {
      icon: SiJavascript,
      color: "text-yellow-500",
      bgColor: "bg-yellow-500/10",
    };
  }

  if (normalizedName.includes("python") || normalizedName.includes("py")) {
    return {
      icon: SiPython,
      color: "text-green-500",
      bgColor: "bg-green-500/10",
    };
  }

  if (normalizedName.includes("go") || normalizedName.includes("golang")) {
    return {
      icon: SiGo,
      color: "text-cyan-500",
      bgColor: "bg-cyan-500/10",
    };
  }

  // Database related
  if (
    normalizedCategory.includes("database") ||
    normalizedName.includes("database") ||
    normalizedName.includes("db")
  ) {
    return {
      icon: RiDatabaseLine,
      color: "text-green-600",
      bgColor: "bg-green-600/10",
    };
  }

  // Cloud related
  if (
    normalizedCategory.includes("cloud") ||
    normalizedName.includes("cloud")
  ) {
    return {
      icon: RiCloudLine,
      color: "text-sky-500",
      bgColor: "bg-sky-500/10",
    };
  }

  // Collaboration
  if (
    normalizedCategory.includes("collaboration") ||
    normalizedCategory.includes("team")
  ) {
    return {
      icon: RiTeamLine,
      color: "text-orange-500",
      bgColor: "bg-orange-500/10",
    };
  }

  // Default fallback
  return {
    icon: FaServer,
    color: "text-gray-400",
    bgColor: "bg-gray-400/10",
  };
};

// Helper function to render icon component
export const TechIconComponent = ({
  name,
  category,
  size = "w-6 h-6",
  showBackground = true,
}: {
  name: string;
  category?: string;
  size?: string;
  showBackground?: boolean;
}) => {
  const { icon: IconComponent, color, bgColor } = getTechIcon(name, category);

  return (
    <div
      className={`inline-flex items-center justify-center p-2 rounded-lg ${
        showBackground ? bgColor : ""
      }`}
    >
      <IconComponent className={`${size} ${color}`} />
    </div>
  );
};
