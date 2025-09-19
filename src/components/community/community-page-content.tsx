"use client";

import { useSearchParams } from "next/navigation";
import { useState, useEffect } from "react";
import { CommunityHub } from "@/components/community/community-hub";
import { MCPServer } from "@/components/community/server-card";

// This would typically come from your API
const mockServers: MCPServer[] = [
  {
    _id: "1",
    name: "Weather MCP Server",
    description:
      "A comprehensive weather service that provides current conditions, forecasts, and historical weather data using multiple weather APIs including OpenWeatherMap and WeatherAPI.",
    category: "Data Integration",
    tags: ["weather", "api", "forecast", "climate"],
    githubUrl: "https://github.com/example/weather-mcp",
    version: "1.2.0",
    license: "MIT",
    authorName: "Weather Team",
    installation:
      "npm install weather-mcp-server\n\n# Set environment variables\nWEATHER_API_KEY=your_api_key\n\n# Start the server\nnpm start",
    configuration:
      "Set WEATHER_API_KEY environment variable with your OpenWeatherMap API key.",
    examples:
      "# Get current weather\ncurl http://localhost:3000/weather/current?city=London\n\n# Get 5-day forecast\ncurl http://localhost:3000/weather/forecast?city=London",
    status: "approved",
    downloads: 15420,
    rating: 4.7,
    ratingCount: 89,
    featured: true,
    createdAt: "2024-01-15T10:00:00Z",
    updatedAt: "2024-01-20T14:30:00Z",
  },
  {
    _id: "2",
    name: "Database Query MCP",
    description:
      "Universal database connector supporting PostgreSQL, MySQL, SQLite, and MongoDB. Provides secure query execution with built-in sanitization and connection pooling.",
    category: "Data Integration",
    tags: ["database", "sql", "mongodb", "postgresql", "mysql"],
    githubUrl: "https://github.com/example/db-mcp",
    version: "2.1.0",
    license: "Apache-2.0",
    authorName: "DB Solutions Inc",
    installation:
      "pip install db-mcp-server\n\n# Configure your database connections\ncp config.example.json config.json\n\n# Run the server\npython -m db_mcp_server",
    status: "approved",
    downloads: 8930,
    rating: 4.5,
    ratingCount: 56,
    featured: false,
    createdAt: "2024-01-10T08:00:00Z",
    updatedAt: "2024-01-15T12:00:00Z",
  },
  {
    _id: "3",
    name: "AI Model Hub MCP",
    description:
      "Centralized access to multiple AI models including GPT, Claude, Gemini, and local models. Features model switching, conversation management, and usage analytics.",
    category: "AI Services",
    tags: ["ai", "gpt", "claude", "machine-learning", "nlp"],
    githubUrl: "https://github.com/example/ai-hub-mcp",
    version: "3.0.0",
    license: "MIT",
    authorName: "AI Hub Team",
    installation:
      "docker pull aimcp/server:latest\n\n# Run with Docker\ndocker run -p 8080:8080 -e API_KEYS=your_keys aimcp/server:latest",
    configuration:
      "Configure API keys for supported AI providers in the environment variables or config file.",
    examples:
      '# Chat completion\nPOST /chat/completions\n{\n  "model": "gpt-4",\n  "messages": [{"role": "user", "content": "Hello"}]\n}',
    status: "approved",
    downloads: 23850,
    rating: 4.9,
    ratingCount: 187,
    featured: true,
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-21T18:00:00Z",
  },
];

export function CommunityPageContent() {
  const searchParams = useSearchParams();
  const [showSubmissionModal, setShowSubmissionModal] = useState(false);

  useEffect(() => {
    const shouldShowModal = searchParams.get("tab") === "submit";
    setShowSubmissionModal(shouldShowModal);
  }, [searchParams]);

  return (
    <CommunityHub
      initialServers={mockServers}
      isLoading={false}
      showSubmissionModal={showSubmissionModal}
    />
  );
}
