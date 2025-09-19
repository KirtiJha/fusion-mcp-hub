# MCP Hub Community Features - Phase 1 Implementation

## 🚀 Quick Start Implementation Plan

Based on your existing MongoDB infrastructure, here's a practical step-by-step implementation that we can start immediately.

## Step 1: Database Setup (15 minutes)

### Add to your existing MongoDB database:

```javascript
// MongoDB collections to create
// Run these in MongoDB Compass or CLI

// 1. Create mcp_servers collection
db.createCollection("mcp_servers");

// 2. Create initial indexes
db.mcp_servers.createIndex({ id: 1 }, { unique: true });
db.mcp_servers.createIndex({ status: 1 });
db.mcp_servers.createIndex({ category: 1 });
db.mcp_servers.createIndex({ submittedAt: -1 });
db.mcp_servers.createIndex({ downloadCount: -1 });
db.mcp_servers.createIndex({ ratingAvg: -1 });

// 3. Create submissions collection
db.createCollection("server_submissions");
db.server_submissions.createIndex({ submissionId: 1 }, { unique: true });
db.server_submissions.createIndex({ status: 1 });
db.server_submissions.createIndex({ submittedBy: 1 });

// 4. Create ratings collection
db.createCollection("server_ratings");
db.server_ratings.createIndex({ serverId: 1, userId: 1 }, { unique: true });
```

### Migration Script: Convert Static Data to MongoDB

```typescript
// scripts/migrate-static-data.ts
import { MongoClient } from "mongodb";
import { mcpServers } from "../src/data/mcpServers";

async function migrateStaticData() {
  const client = new MongoClient(process.env.MONGODB_URI!);
  await client.connect();

  const db = client.db(process.env.MONGODB_DB);
  const collection = db.collection("mcp_servers");

  // Convert static servers to MongoDB documents
  const serverDocuments = mcpServers.map((server) => ({
    ...server,
    status: "approved", // All existing servers are pre-approved
    submittedBy: "system",
    submittedAt: new Date(),
    approvedAt: new Date(),
    approvedBy: "system",
    downloadCount: Math.floor(Math.random() * 1000), // Mock data
    viewCount: Math.floor(Math.random() * 5000),
    ratingAvg: 4.2 + Math.random() * 0.8, // 4.2-5.0 range
    ratingCount: Math.floor(Math.random() * 50),
    lastUpdated: new Date(),
    tags: server.category.split(" "),
    author: {
      name: "MCP Hub Team",
      githubUsername: "mcp-hub",
    },
  }));

  await collection.insertMany(serverDocuments);
  console.log(`Migrated ${serverDocuments.length} servers to MongoDB`);

  await client.close();
}

// Run: npx tsx scripts/migrate-static-data.ts
```

## Step 2: Database Service Layer (30 minutes)

Copy the MongoDB connection pattern from your UI dev project:

```typescript
// src/lib/db/mcp-hub.ts
import { MongoClient, Db, Collection } from "mongodb";

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || "mcp_hub";

let client: MongoClient;
let clientPromise: Promise<MongoClient>;

if (!uri) {
  throw new Error("Please define the MONGODB_URI environment variable");
}

if (process.env.NODE_ENV === "development") {
  const globalWithMongo = global as typeof globalThis & {
    _mongoClientPromise?: Promise<MongoClient>;
  };

  if (!globalWithMongo._mongoClientPromise) {
    client = new MongoClient(uri);
    globalWithMongo._mongoClientPromise = client.connect();
  }
  clientPromise = globalWithMongo._mongoClientPromise;
} else {
  client = new MongoClient(uri);
  clientPromise = client.connect();
}

export async function getDatabase(): Promise<Db> {
  const client = await clientPromise;
  return client.db(dbName);
}

export async function getServersCollection() {
  const db = await getDatabase();
  return db.collection("mcp_servers");
}

export async function getSubmissionsCollection() {
  const db = await getDatabase();
  return db.collection("server_submissions");
}

export async function getRatingsCollection() {
  const db = await getDatabase();
  return db.collection("server_ratings");
}
```

## Step 3: Update Environment Variables

Add to your `.env.local`:

```bash
# MongoDB (reuse your existing connection)
MONGODB_URI=your_existing_mongodb_uri
MONGODB_DB=your_existing_db_name

# GitHub OAuth (for submissions)
GITHUB_CLIENT_ID=your_github_client_id
GITHUB_CLIENT_SECRET=your_github_client_secret

# API Settings
NEXT_PUBLIC_API_URL=http://localhost:3000
MCP_HUB_SECRET=your_secret_key_for_cli_auth
```

## Step 4: Create Basic API Routes (45 minutes)

### Simple Server Listing API

```typescript
// src/app/api/servers/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getServersCollection } from "@/lib/db/mcp-hub";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    const search = searchParams.get("search");
    const limit = parseInt(searchParams.get("limit") || "50");

    const collection = await getServersCollection();

    let query: any = { status: "approved" };

    if (category && category !== "all") {
      query.category = category;
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    const servers = await collection
      .find(query)
      .sort({ downloadCount: -1 })
      .limit(limit)
      .toArray();

    return NextResponse.json({
      success: true,
      data: servers,
      count: servers.length,
    });
  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch servers" },
      { status: 500 }
    );
  }
}
```

### Simple Server Submission API

```typescript
// src/app/api/servers/submit/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getSubmissionsCollection } from "@/lib/db/mcp-hub";
import { generateUUID } from "@/lib/utils";

export async function POST(request: NextRequest) {
  try {
    const serverData = await request.json();

    // Basic validation
    const requiredFields = [
      "name",
      "description",
      "version",
      "language",
      "category",
    ];
    for (const field of requiredFields) {
      if (!serverData[field]) {
        return NextResponse.json(
          { success: false, error: `Missing required field: ${field}` },
          { status: 400 }
        );
      }
    }

    const collection = await getSubmissionsCollection();

    const submission = {
      submissionId: `sub_${Date.now()}_${generateUUID().slice(0, 8)}`,
      serverData,
      submissionType: "ui",
      status: "pending",
      submittedBy: "anonymous", // Update when auth is added
      submittedAt: new Date(),
      validationResults: {
        schemaValid: true,
        errors: [],
        warnings: [],
      },
    };

    await collection.insertOne(submission);

    return NextResponse.json({
      success: true,
      data: submission,
      message: "Server submitted for review",
    });
  } catch (error) {
    console.error("Submission Error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to submit server" },
      { status: 500 }
    );
  }
}
```

## Step 5: Update Data Layer to Use MongoDB (30 minutes)

Create a hybrid approach that uses MongoDB for approved servers:

```typescript
// src/lib/server-data.ts
import { getServersCollection } from "@/lib/db/mcp-hub";
import { mcpServers as staticServers } from "@/data/mcpServers";

export async function getAllServers(useDatabase = true) {
  if (!useDatabase) {
    return staticServers; // Fallback to static data
  }

  try {
    const collection = await getServersCollection();
    const servers = await collection
      .find({ status: "approved" })
      .sort({ downloadCount: -1 })
      .toArray();

    return servers.length > 0 ? servers : staticServers;
  } catch (error) {
    console.error("Database error, falling back to static data:", error);
    return staticServers;
  }
}

export async function getServerById(id: string) {
  try {
    const collection = await getServersCollection();
    const server = await collection.findOne({ id, status: "approved" });

    if (server) {
      // Increment view count
      await collection.updateOne({ id }, { $inc: { viewCount: 1 } });
    }

    return server || staticServers.find((s) => s.id === id);
  } catch (error) {
    console.error("Database error:", error);
    return staticServers.find((s) => s.id === id);
  }
}

export async function getServersByCategory(category: string) {
  try {
    const collection = await getServersCollection();
    return await collection
      .find({ category, status: "approved" })
      .sort({ downloadCount: -1 })
      .toArray();
  } catch (error) {
    console.error("Database error:", error);
    return staticServers.filter((s) => s.category === category);
  }
}
```

## Step 6: Create Server Submission Form (45 minutes)

Basic submission form component:

```typescript
// src/components/server-submission-form.tsx
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const CATEGORIES = [
  "Salesforce Management",
  "Salesforce Administration",
  "Salesforce Development",
  "Salesforce DevOps",
  "Salesforce Business Operations",
  "Data Management",
  "API Integration",
  "Development Tools",
  "Other",
];

const LANGUAGES = [
  "TypeScript",
  "JavaScript",
  "Python",
  "Node.js",
  "Go",
  "Rust",
  "Java",
  "Other",
];

export function ServerSubmissionForm() {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    version: "1.0.0",
    language: "",
    category: "",
    icon: "🔧",
    color: "from-blue-500 to-indigo-600",
    githubUrl: "",
    npmPackage: "",
    defaultEndpoint: "",
    features: [""],
    useCases: [""],
    tools: [{ name: "", description: "", parameters: [""] }],
    setupInstructions: [{ step: 1, title: "", description: "", code: "" }],
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState<any>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitResult(null);

    try {
      // Clean up form data
      const cleanData = {
        ...formData,
        id: `${formData.name
          .toLowerCase()
          .replace(/[^a-z0-9]/g, "-")}-${Date.now()}`,
        features: formData.features.filter((f) => f.trim()),
        useCases: formData.useCases.filter((u) => u.trim()),
        tools: formData.tools.filter((t) => t.name.trim()),
        setupInstructions: formData.setupInstructions.filter((s) =>
          s.title.trim()
        ),
      };

      const response = await fetch("/api/servers/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cleanData),
      });

      const result = await response.json();
      setSubmitResult(result);

      if (result.success) {
        // Reset form on success
        setFormData({
          name: "",
          description: "",
          version: "1.0.0",
          language: "",
          category: "",
          icon: "🔧",
          color: "from-blue-500 to-indigo-600",
          githubUrl: "",
          npmPackage: "",
          defaultEndpoint: "",
          features: [""],
          useCases: [""],
          tools: [{ name: "", description: "", parameters: [""] }],
          setupInstructions: [
            { step: 1, title: "", description: "", code: "" },
          ],
        });
      }
    } catch (error) {
      setSubmitResult({ success: false, error: "Network error occurred" });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">Submit Your MCP Server</h1>

      {submitResult && (
        <div
          className={`p-4 rounded-lg mb-6 ${
            submitResult.success
              ? "bg-green-100 border border-green-400 text-green-700"
              : "bg-red-100 border border-red-400 text-red-700"
          }`}
        >
          {submitResult.success ? (
            <div>
              <p className="font-medium">✅ Server submitted successfully!</p>
              <p className="text-sm mt-1">
                Submission ID: {submitResult.data.submissionId}
              </p>
              <p className="text-sm">
                Your server will be reviewed within 2-3 business days.
              </p>
            </div>
          ) : (
            <p>❌ {submitResult.error}</p>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Basic Information</h2>

          <div>
            <label className="block text-sm font-medium mb-2">
              Server Name *
            </label>
            <Input
              value={formData.name}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, name: e.target.value }))
              }
              placeholder="e.g., My Awesome MCP Server"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Description *
            </label>
            <Textarea
              value={formData.description}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  description: e.target.value,
                }))
              }
              placeholder="Describe what your MCP server does and its key capabilities..."
              rows={3}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                Version *
              </label>
              <Input
                value={formData.version}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, version: e.target.value }))
                }
                placeholder="1.0.0"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Language *
              </label>
              <Select
                value={formData.language}
                onValueChange={(value) =>
                  setFormData((prev) => ({ ...prev, language: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select language" />
                </SelectTrigger>
                <SelectContent>
                  {LANGUAGES.map((lang) => (
                    <SelectItem key={lang} value={lang}>
                      {lang}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Category *</label>
            <Select
              value={formData.category}
              onValueChange={(value) =>
                setFormData((prev) => ({ ...prev, category: value }))
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Repository Information */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Repository Information</h2>

          <div>
            <label className="block text-sm font-medium mb-2">GitHub URL</label>
            <Input
              value={formData.githubUrl}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, githubUrl: e.target.value }))
              }
              placeholder="https://github.com/username/repo"
              type="url"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              NPM Package Name
            </label>
            <Input
              value={formData.npmPackage}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, npmPackage: e.target.value }))
              }
              placeholder="@username/package-name"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Default Endpoint
            </label>
            <Input
              value={formData.defaultEndpoint}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  defaultEndpoint: e.target.value,
                }))
              }
              placeholder="npx your-package or node server.js"
            />
          </div>
        </div>

        <Button
          type="submit"
          disabled={
            isSubmitting ||
            !formData.name ||
            !formData.description ||
            !formData.category
          }
          className="w-full"
        >
          {isSubmitting ? "Submitting..." : "Submit Server for Review"}
        </Button>
      </form>
    </div>
  );
}
```

## Step 7: Add Submit Page Route (10 minutes)

```typescript
// src/app/submit/page.tsx
import { ServerSubmissionForm } from "@/components/server-submission-form";

export default function SubmitPage() {
  return (
    <div className="container mx-auto py-8">
      <ServerSubmissionForm />
    </div>
  );
}
```

## Step 8: Update Navigation (5 minutes)

Add a "Submit Server" link to your navigation:

```typescript
// In your navigation component
<Link
  href="/submit"
  className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-4 py-2 rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all duration-200"
>
  Submit Your Server
</Link>
```

## Step 9: Testing & Validation

1. **Start MongoDB** and ensure your connection works
2. **Run the migration script** to move static data to MongoDB
3. **Test the submission form** with sample data
4. **Verify API endpoints** work correctly
5. **Check database collections** are populated correctly

## Next Steps (Phase 2)

Once this basic system is working:

1. **Add authentication** (GitHub OAuth)
2. **Create admin review interface**
3. **Add rating/review system**
4. **Implement CLI tool**
5. **Add automated testing**
6. **Create analytics dashboard**

This implementation gives you a working community submission system in about 3-4 hours of development time, building on your existing MongoDB infrastructure.
