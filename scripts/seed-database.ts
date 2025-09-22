import { config } from "dotenv";
import { getServersCollection } from "../src/lib/db/mongodb";
import { mcpServers } from "../src/data/mcpServers";

// Load environment variables
config();

// Debug environment variables
console.log("Environment check:");
console.log("MONGODB_URI exists:", !!process.env.MONGODB_URI);
console.log("MONGODB_DB:", process.env.MONGODB_DB);

// Function to convert MCP server data to MongoDB format
function convertMCPServerToMongoFormat(mcpServer: (typeof mcpServers)[0]) {
  return {
    // Keep original fields for MCPServerCard compatibility
    id: mcpServer.id,
    name: mcpServer.name,
    description: mcpServer.description,
    version: mcpServer.version,
    language: mcpServer.language,
    category: mcpServer.category,
    features: mcpServer.features,
    tools: mcpServer.tools,
    setupInstructions: mcpServer.setupInstructions,
    useCases: mcpServer.useCases,
    githubUrl: mcpServer.githubUrl,
    icon: mcpServer.icon,
    color: mcpServer.color,
    defaultEndpoint: mcpServer.defaultEndpoint,

    // New connection modes for dual connection support
    connectionModes: mcpServer.connectionModes,

    // Hosting configuration - all existing servers support both local and remote
    hostingType: "both" as const,
    remoteConfig: {
      port:
        mcpServer.connectionModes?.http?.port ||
        mcpServer.connectionModes?.websocket?.port ||
        8080,
      healthEndpoint:
        mcpServer.connectionModes?.http?.healthEndpoint || "/health",
      environmentVariables: {
        NODE_ENV: "production",
        PORT: (
          mcpServer.connectionModes?.http?.port ||
          mcpServer.connectionModes?.websocket?.port ||
          8080
        ).toString(),
      },
      resourceRequirements: {
        cpu: "500m",
        memory: "1Gi",
      },
      endpoints: {
        websocket: mcpServer.connectionModes?.websocket?.endpoint,
        http: mcpServer.connectionModes?.http?.endpoint,
      },
    },
    isHosted: true, // All existing servers are considered hosted

    // Additional MongoDB fields for community features
    tags: [mcpServer.language, ...mcpServer.features.slice(0, 5)],
    license: "MIT",
    authorName: "IBM ISC Team",
    installation: mcpServer.setupInstructions
      .map(
        (step) =>
          `# Step ${step.step}: ${step.title}\n${step.description}${
            step.code ? `\n\n${step.code}` : ""
          }`
      )
      .join("\n\n"),
    configuration: `Configure the ${mcpServer.name} by following the setup instructions and ensure all required dependencies are installed.`,
    examples: mcpServer.tools
      .slice(0, 3)
      .map(
        (tool) =>
          `# ${tool.name}\n${tool.description}\n${
            tool.example || `Example: ${tool.parameters.join(", ")}`
          }`
      )
      .join("\n\n"),
    status: "approved" as const,
    downloads: Math.floor(Math.random() * 50000) + 5000,
    rating: 4.5 + Math.random() * 0.4,
    ratingCount: Math.floor(Math.random() * 200) + 50,
    featured: mcpServer.id === "salesforce-mcp-server",
    createdAt: new Date("2024-01-01T00:00:00Z"),
    updatedAt: new Date(),
  };
}

async function seedDatabase() {
  try {
    console.log("Connecting to MongoDB...");
    const collection = await getServersCollection();

    // Clear existing data
    console.log("Clearing existing servers...");
    await collection.deleteMany({});

    // Convert MCP servers to MongoDB format
    console.log("Converting MCP server data...");
    const mongoServers = mcpServers.map(convertMCPServerToMongoFormat);

    // Insert converted data
    console.log("Inserting MCP servers...");
    const result = await collection.insertMany(mongoServers);

    console.log(`Successfully inserted ${result.insertedCount} MCP servers:`);
    mongoServers.forEach((server, index) => {
      console.log(`  ${index + 1}. ${server.name} (${server.category})`);
    });

    console.log(
      "\nDatabase seeded successfully with your actual MCP server data!"
    );

    process.exit(0);
  } catch (error) {
    console.error("Error seeding database:", error);
    process.exit(1);
  }
}

seedDatabase();
