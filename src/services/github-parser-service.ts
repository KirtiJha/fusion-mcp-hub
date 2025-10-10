import { MCPServer, Tool, SetupStep } from "@/types/community";
import { LLMToolExtractionService } from "./llm-tool-extraction-service";

export interface GitHubRepoInfo {
  owner: string;
  repo: string;
  fullName: string;
  apiUrl: string;
  subPath?: string; // For monorepo subdirectories (e.g., "src/sequentialthinking")
  branch?: string; // For monorepo branch specification (defaults to "main")
}

export interface ParsedServerData {
  success: boolean;
  data?: Partial<MCPServer>;
  error?: string;
  warnings?: string[];
}

interface GitHubRepository {
  name: string;
  description: string | null;
  html_url: string;
  language: string | null;
  topics?: string[];
  updated_at: string;
}

interface PackageJson {
  name?: string;
  description?: string;
  version?: string;
  keywords?: string[];
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
  scripts?: Record<string, string>;
}

export class GitHubParserService {
  private static readonly GITHUB_API_BASE = "https://api.github.com";
  private static readonly MCP_KEYWORDS = [
    "mcp",
    "model-context-protocol",
    "claude",
    "anthropic",
    "mcp-server",
    "mcp server",
  ];

  /**
   * Parse GitHub URL and extract repository information
   * Supports both regular repos and monorepo subdirectories:
   * - https://github.com/owner/repo
   * - https://github.com/owner/repo/tree/main/src/package-name
   * - https://github.com/owner/repo/tree/master/packages/something
   */
  static parseGitHubUrl(url: string): GitHubRepoInfo | null {
    try {
      const cleanUrl = url.trim().replace(/\/+$/, "");

      // Match monorepo format: /owner/repo/tree/branch/path/to/package
      const monorepoMatch = cleanUrl.match(
        /github\.com\/([^\/]+)\/([^\/]+)\/tree\/([^\/]+)\/(.+)/
      );

      if (monorepoMatch) {
        const [, owner, repo, branch, subPath] = monorepoMatch;
        const repoName = repo.replace(/\.git$/, "");

        return {
          owner,
          repo: repoName,
          fullName: `${owner}/${repoName}`,
          apiUrl: `${this.GITHUB_API_BASE}/repos/${owner}/${repoName}`,
          subPath: subPath,
          branch: branch,
        };
      }

      // Match regular format: /owner/repo
      const match = cleanUrl.match(/github\.com\/([^\/]+)\/([^\/]+)/);

      if (!match) {
        return null;
      }

      const [, owner, repo] = match;
      const repoName = repo.replace(/\.git$/, "");

      return {
        owner,
        repo: repoName,
        fullName: `${owner}/${repoName}`,
        apiUrl: `${this.GITHUB_API_BASE}/repos/${owner}/${repoName}`,
      };
    } catch (error) {
      console.error("Error parsing GitHub URL:", error);
      return null;
    }
  }

  /**
   * Main method to parse a GitHub repository and extract MCP server data
   */
  static async parseRepository(githubUrl: string): Promise<ParsedServerData> {
    const repoInfo = this.parseGitHubUrl(githubUrl);
    if (!repoInfo) {
      return {
        success: false,
        error: "Invalid GitHub URL format",
      };
    }

    try {
      // Fetch repository metadata
      const repoData = await this.fetchRepositoryData(repoInfo);
      if (!repoData) {
        return {
          success: false,
          error: "Repository not found or not accessible",
        };
      }

      // Validate if it's an MCP server
      const isMCPServer = await this.validateMCPServer(repoInfo, repoData);
      if (!isMCPServer.isValid) {
        return {
          success: false,
          error:
            isMCPServer.reason ||
            "This doesn't appear to be an MCP server repository",
        };
      }

      // Extract server data
      const serverData = await this.extractServerData(repoInfo, repoData);

      return {
        success: true,
        data: serverData,
        warnings: isMCPServer.warnings,
      };
    } catch (error) {
      console.error("Error parsing repository:", error);
      return {
        success: false,
        error:
          error instanceof Error ? error.message : "Failed to parse repository",
      };
    }
  }

  /**
   * Get headers for GitHub API requests (with optional authentication)
   */
  private static getGitHubHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      Accept: "application/vnd.github.v3+json",
      "User-Agent": "fusion-mcp-hub",
    };

    // Add GitHub token if available (helps avoid rate limits)
    const githubToken =
      process.env.GITHUB_TOKEN || process.env.GITHUB_PERSONAL_ACCESS_TOKEN;
    if (githubToken && githubToken !== "your_github_token_here") {
      headers["Authorization"] = `token ${githubToken}`;
    }

    return headers;
  }

  /**
   * Fetch repository data from GitHub API
   */
  private static async fetchRepositoryData(
    repoInfo: GitHubRepoInfo
  ): Promise<GitHubRepository | null> {
    const response = await fetch(repoInfo.apiUrl, {
      headers: this.getGitHubHeaders(),
    });

    if (!response.ok) {
      if (response.status === 403) {
        throw new Error(
          `GitHub API rate limit exceeded. Consider adding a GITHUB_TOKEN to your .env.local file. Status: ${response.status}`
        );
      }
      throw new Error(`Failed to fetch repository data: ${response.status}`);
    }
    return await response.json();
  }

  /**
   * Validate if the repository is an MCP server
   */
  private static async validateMCPServer(
    repoInfo: GitHubRepoInfo,
    repoData: GitHubRepository
  ): Promise<{ isValid: boolean; reason?: string; warnings?: string[] }> {
    const warnings: string[] = [];

    // Check repository name and description
    const nameCheck = this.checkMCPKeywords(
      repoData.name + " " + (repoData.description || "")
    );
    if (nameCheck) {
      return { isValid: true, warnings };
    }

    // Check topics/tags
    if (repoData.topics && Array.isArray(repoData.topics)) {
      const topicsCheck = this.checkMCPKeywords(repoData.topics.join(" "));
      if (topicsCheck) {
        return { isValid: true, warnings };
      }
    }

    // Check package.json
    try {
      const packageJson = await this.fetchFileContent(repoInfo, "package.json");
      if (packageJson) {
        const pkg = JSON.parse(packageJson);
        const packageCheck = this.checkMCPKeywords(
          (pkg.name || "") +
            " " +
            (pkg.description || "") +
            " " +
            (pkg.keywords ? pkg.keywords.join(" ") : "")
        );
        if (packageCheck) {
          return { isValid: true, warnings };
        }

        // Check dependencies
        const deps = { ...pkg.dependencies, ...pkg.devDependencies };
        for (const dep of Object.keys(deps)) {
          if (this.checkMCPKeywords(dep)) {
            return { isValid: true, warnings };
          }
        }
      }
    } catch {
      warnings.push("Could not read package.json");
    }

    // Check README
    try {
      const readme =
        (await this.fetchFileContent(repoInfo, "README.md")) ||
        (await this.fetchFileContent(repoInfo, "readme.md")) ||
        (await this.fetchFileContent(repoInfo, "README.txt"));

      if (readme && this.checkMCPKeywords(readme)) {
        return { isValid: true, warnings };
      }
    } catch {
      warnings.push("Could not read README file");
    }

    return {
      isValid: false,
      reason:
        "Repository doesn't appear to be an MCP server. No MCP-related keywords found in name, description, package.json, or README.",
      warnings,
    };
  }

  /**
   * Check if text contains MCP-related keywords
   */
  private static checkMCPKeywords(text: string): boolean {
    const lowerText = text.toLowerCase();
    return this.MCP_KEYWORDS.some((keyword) => lowerText.includes(keyword));
  }

  /**
   * Extract server data from repository
   */
  private static async extractServerData(
    repoInfo: GitHubRepoInfo,
    repoData: GitHubRepository
  ): Promise<Partial<MCPServer>> {
    const packageJson = await this.getPackageJson(repoInfo);
    const readme = await this.getReadme(repoInfo);

    // For monorepos, use the last part of subPath as the package name
    const packageName = repoInfo.subPath
      ? repoInfo.subPath.split("/").pop() || repoInfo.repo
      : repoInfo.repo;

    // Use enhanced LLM tool extraction if README is available
    let extractionResult = null;
    if (readme) {
      try {
        extractionResult = await LLMToolExtractionService.extractToolsEnhanced(
          readme,
          packageName,
          repoInfo.subPath
            ? `${repoData.html_url}/tree/${repoInfo.branch || "main"}/${
                repoInfo.subPath
              }`
            : repoData.html_url
        );
      } catch (error) {
        console.warn(
          "LLM extraction failed, falling back to basic extraction:",
          error
        );
      }
    }

    const serverData: Partial<MCPServer> = {
      id: this.generateServerId(packageName),
      name:
        extractionResult?.overview?.name ||
        this.extractName(repoData, packageJson, packageName),
      description:
        extractionResult?.overview?.description ||
        this.extractDescription(repoData, packageJson, readme),
      version:
        extractionResult?.overview?.version || this.extractVersion(packageJson),
      language: this.detectLanguage(repoData, packageJson),
      category:
        extractionResult?.overview?.category ||
        this.inferCategory(repoData, packageJson, readme),
      features:
        extractionResult?.overview?.features || this.extractFeatures(readme),
      tools:
        extractionResult?.tools || (await this.extractTools(repoInfo, readme)),
      setupInstructions: extractionResult?.installation
        ? this.convertInstallationToSetup(extractionResult.installation)
        : await this.generateSetupInstructions(repoInfo, packageJson),
      useCases: this.extractUseCases(readme),
      githubUrl: repoInfo.subPath
        ? `${repoData.html_url}/tree/${repoInfo.branch || "main"}/${
            repoInfo.subPath
          }`
        : repoData.html_url,
      icon: this.generateIcon(packageName),
      color: this.generateColor(packageName),
      hostingType: "local" as const,
      isHosted: false,
      supportsHttp: true,
      supportsWebSocket: true,
    };

    return serverData;
  }

  /**
   * Convert LLM installation steps to SetupStep format
   */
  private static convertInstallationToSetup(
    installation: Array<{
      step: number;
      title: string;
      description: string;
      code?: string;
    }>
  ): SetupStep[] {
    return installation.map((step) => ({
      step: step.step,
      title: step.title,
      description: step.description,
      code: step.code,
    }));
  }

  /**
   * Fetch file content from repository
   * Handles both regular repos and monorepo subdirectories
   */
  private static async fetchFileContent(
    repoInfo: GitHubRepoInfo,
    path: string
  ): Promise<string | null> {
    try {
      // If this is a monorepo, prepend the subPath to the file path
      const fullPath = repoInfo.subPath ? `${repoInfo.subPath}/${path}` : path;

      // Use the branch if specified (for monorepos), otherwise use default branch
      const ref = repoInfo.branch ? `?ref=${repoInfo.branch}` : "";

      const response = await fetch(
        `${repoInfo.apiUrl}/contents/${fullPath}${ref}`,
        {
          headers: this.getGitHubHeaders(),
        }
      );
      if (!response.ok) return null;

      const data = await response.json();
      if (data.content && data.encoding === "base64") {
        return atob(data.content);
      }
      return null;
    } catch {
      return null;
    }
  }

  /**
   * Get and parse package.json
   */
  private static async getPackageJson(
    repoInfo: GitHubRepoInfo
  ): Promise<PackageJson | null> {
    try {
      const content = await this.fetchFileContent(repoInfo, "package.json");
      return content ? JSON.parse(content) : null;
    } catch {
      return null;
    }
  }

  /**
   * Get README content
   */
  private static async getReadme(
    repoInfo: GitHubRepoInfo
  ): Promise<string | null> {
    const readmeFiles = ["README.md", "readme.md", "README.txt", "readme.txt"];

    for (const file of readmeFiles) {
      const content = await this.fetchFileContent(repoInfo, file);
      if (content) return content;
    }

    return null;
  }

  /**
   * Generate unique server ID
   */
  private static generateServerId(repoName: string): string {
    return repoName
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "");
  }

  /**
   * Extract server name
   */
  private static extractName(
    repoData: GitHubRepository,
    packageJson: PackageJson | null,
    fallbackName?: string
  ): string {
    if (packageJson?.name) {
      return packageJson.name
        .replace(/^@[^/]+\//, "")
        .replace(/-/g, " ")
        .replace(/\b\w/g, (l: string) => l.toUpperCase());
    }

    // Use fallbackName (for monorepos) if provided, otherwise use repo name
    const baseName = fallbackName || repoData.name;
    return baseName
      .replace(/-/g, " ")
      .replace(/\b\w/g, (l: string) => l.toUpperCase());
  }

  /**
   * Extract description
   */
  private static extractDescription(
    repoData: GitHubRepository,
    packageJson: PackageJson | null,
    readme: string | null
  ): string {
    if (packageJson?.description) {
      return packageJson.description;
    }

    if (repoData.description) {
      return repoData.description;
    }

    if (readme) {
      // Extract first paragraph from README
      const lines = readme.split("\n").filter((line) => line.trim());
      for (const line of lines) {
        if (!line.startsWith("#") && line.length > 50 && line.length < 300) {
          return line.trim();
        }
      }
    }

    return `MCP server providing specialized tools and integrations`;
  }

  /**
   * Extract version
   */
  private static extractVersion(packageJson: PackageJson | null): string {
    return packageJson?.version || "1.0.0";
  }

  /**
   * Detect programming language
   */
  private static detectLanguage(
    repoData: GitHubRepository,
    packageJson: PackageJson | null
  ): string {
    if (packageJson) return "TypeScript";
    if (repoData.language) return repoData.language;
    return "TypeScript";
  }

  /**
   * Infer category based on content
   */
  private static inferCategory(
    repoData: GitHubRepository,
    packageJson: PackageJson | null,
    readme: string | null
  ): string {
    const text = `${repoData.name} ${repoData.description || ""} ${
      readme || ""
    }`.toLowerCase();

    if (
      text.includes("database") ||
      text.includes("sql") ||
      text.includes("mongodb")
    ) {
      return "Data Integration";
    }
    if (
      text.includes("api") ||
      text.includes("rest") ||
      text.includes("webhook")
    ) {
      return "API Integration";
    }
    if (
      text.includes("file") ||
      text.includes("filesystem") ||
      text.includes("storage")
    ) {
      return "File Management";
    }
    if (
      text.includes("workflow") ||
      text.includes("automation") ||
      text.includes("task")
    ) {
      return "Workflow Automation";
    }
    if (text.includes("salesforce") || text.includes("crm")) {
      return "Enterprise Integration";
    }

    return "Specialized Tools";
  }

  /**
   * Extract features from README and package.json
   */
  private static extractFeatures(readme: string | null): string[] {
    const features: string[] = [];

    if (readme) {
      // Look for bullet points or numbered lists
      const lines = readme.split("\n");
      for (const line of lines) {
        const trimmed = line.trim();
        if (trimmed.match(/^[-*+]\s+/) || trimmed.match(/^\d+\.\s+/)) {
          const feature = trimmed.replace(/^[-*+\d.]+\s*/, "").trim();
          if (feature.length > 10 && feature.length < 100) {
            features.push(feature);
          }
        }
      }
    }

    // Add default features if none found
    if (features.length === 0) {
      features.push(
        "Specialized MCP server tools",
        "GitHub-integrated repository",
        "Production-ready implementation"
      );
    }

    return features.slice(0, 5); // Limit to 5 features
  }

  /**
   * Extract tools from repository with multiple strategies
   */
  private static async extractTools(
    repoInfo: GitHubRepoInfo,
    readme: string | null
  ): Promise<Tool[]> {
    if (!readme) {
      return this.generateDefaultTools(repoInfo);
    }

    // Try multiple extraction strategies in order of sophistication
    const extractedTools: Tool[] = [];

    // Strategy 1: Extract from structured toolsets (like GitHub MCP server)
    const toolsetTools = this.extractToolsFromToolsets(readme);
    if (toolsetTools.length > 0) {
      extractedTools.push(...toolsetTools);
    }

    // Strategy 2: Extract from traditional tools sections
    const sectionTools = this.extractToolsFromToolsSection(readme);
    if (sectionTools.length > 0) {
      extractedTools.push(...sectionTools);
    }

    // Strategy 3: Extract from API documentation patterns
    const apiTools = this.extractToolsFromAPIDocs(readme);
    if (apiTools.length > 0) {
      extractedTools.push(...apiTools);
    }

    // Strategy 4: Extract from code blocks and function definitions
    const codeTools = [
      ...this.extractToolsFromCodeBlocks(readme),
      ...this.extractToolsFromFunctionsSection(readme),
    ];
    if (codeTools.length > 0) {
      extractedTools.push(...codeTools);
    }

    // Strategy 5: Extract from tables
    const tableTools = this.extractToolsFromTables(readme);
    if (tableTools.length > 0) {
      extractedTools.push(...tableTools);
    }

    // Strategy 6: Extract from schema/config files mentioned in README
    const schemaTools = await this.extractToolsFromSchemaFiles(
      repoInfo,
      readme
    );
    if (schemaTools.length > 0) {
      extractedTools.push(...schemaTools);
    }

    // Remove duplicates and validate
    const uniqueTools = this.deduplicateTools(extractedTools);

    if (uniqueTools.length === 0) {
      return this.generateDefaultTools(repoInfo);
    }

    // Return a reasonable number of tools (up to 50 for comprehensive servers)
    return uniqueTools.slice(0, 50);
  }

  /**
   * Extract tools from Tools/Commands/Functions sections
   */
  private static extractToolsFromToolsSection(readme: string): Tool[] {
    const tools: Tool[] = [];

    // Look for various section headers
    const sectionPatterns = [
      /##?\s*(Available\s+)?Tools?\s*\n([\s\S]*?)(?=\n##|\n#|$)/gi,
      /##?\s*(Available\s+)?Commands?\s*\n([\s\S]*?)(?=\n##|\n#|$)/gi,
      /##?\s*(Available\s+)?Functions?\s*\n([\s\S]*?)(?=\n##|\n#|$)/gi,
      /##?\s*API\s*(Reference|Endpoints?)?\s*\n([\s\S]*?)(?=\n##|\n#|$)/gi,
    ];

    for (const pattern of sectionPatterns) {
      let match;
      while ((match = pattern.exec(readme)) !== null) {
        const sectionContent = match[2];
        tools.push(...this.parseToolsFromSection(sectionContent));
      }
    }

    return tools;
  }

  /**
   * Parse tools from a section content
   */
  private static parseToolsFromSection(content: string): Tool[] {
    const tools: Tool[] = [];
    const lines = content.split("\n");

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();

      // Match various bullet point formats
      const bulletMatch = line.match(/^[-*+]\s*(?:`([^`]+)`\s*[-:]?\s*)?(.+)/);
      if (bulletMatch) {
        const toolName =
          bulletMatch[1] || bulletMatch[2].split(/\s*[-:]\s*/)[0];
        const description = bulletMatch[1]
          ? bulletMatch[2]
          : bulletMatch[2]
              .split(/\s*[-:]\s*/)
              .slice(1)
              .join(" ");

        if (this.isValidToolName(toolName)) {
          tools.push(
            this.createTool(
              toolName,
              description,
              this.extractParametersFromDescription(description)
            )
          );
        }
      }

      // Match numbered lists
      const numberedMatch = line.match(
        /^\d+\.\s*(?:`([^`]+)`\s*[-:]?\s*)?(.+)/
      );
      if (numberedMatch) {
        const toolName =
          numberedMatch[1] || numberedMatch[2].split(/\s*[-:]\s*/)[0];
        const description = numberedMatch[1]
          ? numberedMatch[2]
          : numberedMatch[2]
              .split(/\s*[-:]\s*/)
              .slice(1)
              .join(" ");

        if (this.isValidToolName(toolName)) {
          tools.push(
            this.createTool(
              toolName,
              description,
              this.extractParametersFromDescription(description)
            )
          );
        }
      }

      // Match function definitions
      const funcMatch = line.match(
        /(?:function\s+|def\s+|async\s+)?([a-zA-Z_][a-zA-Z0-9_]*)\s*\([^)]*\)/
      );
      if (funcMatch && this.isValidToolName(funcMatch[1])) {
        const nextLine = i + 1 < lines.length ? lines[i + 1].trim() : "";
        const description =
          nextLine.startsWith("//") ||
          nextLine.startsWith("#") ||
          nextLine.startsWith('"""')
            ? nextLine.replace(/^(\/\/|#|""")/, "").trim()
            : `${funcMatch[1]} function`;

        tools.push(
          this.createTool(
            funcMatch[1],
            description,
            this.extractParametersFromFunction(line)
          )
        );
      }
    }

    return tools;
  }

  /**
   * Extract tools from Functions sections
   */
  private static extractToolsFromFunctionsSection(readme: string): Tool[] {
    // Look for function definitions in various programming languages
    const functionPatterns = [
      /def\s+([a-zA-Z_][a-zA-Z0-9_]*)\s*\([^)]*\)/g, // Python functions
      /function\s+([a-zA-Z_][a-zA-Z0-9_]*)\s*\([^)]*\)/g, // JavaScript functions
      /async\s+function\s+([a-zA-Z_][a-zA-Z0-9_]*)\s*\([^)]*\)/g, // Async JS functions
      /([a-zA-Z_][a-zA-Z0-9_]*)\s*:\s*\([^)]*\)\s*=>/g, // Arrow functions
    ];

    const foundTools: Tool[] = [];

    for (const pattern of functionPatterns) {
      let match;
      while ((match = pattern.exec(readme)) !== null) {
        const funcName = match[1];
        if (this.isValidToolName(funcName)) {
          foundTools.push(
            this.createTool(
              funcName,
              `${funcName} function`,
              this.extractParametersFromFunction(match[0])
            )
          );
        }
      }
    }

    return foundTools;
  }

  /**
   * Extract tools from code blocks
   */
  private static extractToolsFromCodeBlocks(readme: string): Tool[] {
    const tools: Tool[] = [];
    const codeBlocks = readme.match(/```[\s\S]*?```/g) || [];

    for (const block of codeBlocks) {
      const lines = block.split("\n");

      for (const line of lines) {
        // Look for tool definitions in various formats
        const toolPatterns = [
          /["']([a-zA-Z_][a-zA-Z0-9_-]*?)["']\s*:\s*\{/g, // JSON tool definitions
          /tools\.([a-zA-Z_][a-zA-Z0-9_]*)/g, // tool.name patterns
          /mcp\.tool\(['"]([^'"]+)['"]/g, // MCP tool registrations
          /register_tool\(['"]([^'"]+)['"]/g, // register_tool calls
          /add_tool\(['"]([^'"]+)['"]/g, // add_tool calls
        ];

        for (const pattern of toolPatterns) {
          let match;
          while ((match = pattern.exec(line)) !== null) {
            const toolName = match[1];
            if (this.isValidToolName(toolName)) {
              tools.push(
                this.createTool(toolName, `${toolName} tool functionality`, [
                  "input",
                ])
              );
            }
          }
        }
      }
    }

    return tools;
  }

  /**
   * Extract tools from tables
   */
  private static extractToolsFromTables(readme: string): Tool[] {
    const tools: Tool[] = [];
    const tablePattern = /\|[^|\n]*Tool[^|\n]*\|[\s\S]*?(?=\n\n|\n#|$)/gi;
    const tables = readme.match(tablePattern) || [];

    for (const table of tables) {
      const rows = table.split("\n").filter((row) => row.includes("|"));

      for (const row of rows) {
        const cells = row
          .split("|")
          .map((cell) => cell.trim())
          .filter((cell) => cell);

        if (cells.length >= 2) {
          const potentialTool = cells[0] || cells[1];
          const description = cells[1] || cells[2] || "";

          // Remove markdown formatting
          const cleanTool = potentialTool.replace(/[`*_]/g, "").trim();

          if (
            this.isValidToolName(cleanTool) &&
            !cleanTool.toLowerCase().includes("tool")
          ) {
            tools.push(
              this.createTool(
                cleanTool,
                description,
                this.extractParametersFromDescription(description)
              )
            );
          }
        }
      }
    }

    return tools;
  }

  /**
   * Extract tools from API documentation patterns
   */
  private static extractToolsFromAPIDocs(readme: string): Tool[] {
    const tools: Tool[] = [];

    // Look for REST API endpoints that might be tools
    const endpointPatterns = [
      /(?:GET|POST|PUT|DELETE)\s+\/([a-zA-Z][a-zA-Z0-9_/-]*)/g,
      /\/api\/([a-zA-Z][a-zA-Z0-9_-]*)/g,
    ];

    for (const pattern of endpointPatterns) {
      let match;
      while ((match = pattern.exec(readme)) !== null) {
        const endpoint = match[1].replace(/[/-]/g, "_");
        if (this.isValidToolName(endpoint)) {
          tools.push(
            this.createTool(endpoint, `API endpoint: ${match[0]}`, [
              "request_data",
            ])
          );
        }
      }
    }

    return tools;
  }

  /**
   * Extract tools from structured toolsets (like GitHub MCP server)
   */
  private static extractToolsFromToolsets(readme: string): Tool[] {
    const tools: Tool[] = [];

    // Strategy 1: Extract from toolset tables (GitHub MCP format)
    const tablePattern = /\|\s*Toolset\s*\|[\s\S]*?\n\s*\n/gi;
    const tables = readme.match(tablePattern);

    if (tables && tables.length > 0) {
      console.log("Found toolset table, parsing...");
      for (const table of tables) {
        const rows = table
          .split("\n")
          .filter((row) => row.includes("|") && !row.includes("---"));

        for (const row of rows) {
          const cells = row
            .split("|")
            .map((cell) => cell.trim())
            .filter((cell) => cell);

          if (cells.length >= 2) {
            const toolsetName = cells[0].replace(/[`*_]/g, "").trim();
            const description = cells[1] || "";

            // Skip header rows
            if (toolsetName.toLowerCase() === "toolset" || !toolsetName)
              continue;

            if (this.isValidToolName(toolsetName)) {
              tools.push(
                this.createTool(toolsetName, `[Toolset] ${description}`, [
                  "toolset_parameters",
                ])
              );
            }
          }
        }
      }
    }

    // Strategy 2: Look for "Available Toolsets" section
    const toolsetSectionMatch = readme.match(
      /###?\s*Available Toolsets\s*\n([\s\S]*?)(?=\n###?|\n##|$)/i
    );
    if (toolsetSectionMatch) {
      const sectionContent = toolsetSectionMatch[1];
      const toolsetTools = this.parseToolsFromToolsetContent(
        sectionContent,
        "Toolsets"
      );
      tools.push(...toolsetTools);
    }

    // Strategy 3: Look for individual toolset patterns
    const toolsetPatterns = [
      /###?\s*([A-Za-z\s]+(?:Toolset|Tools?))\s*\n([\s\S]*?)(?=\n###?|\n##|$)/gi,
      /##?\s*([A-Za-z\s]+(?:Toolset|Tools?))\s*\n([\s\S]*?)(?=\n##|\n#|$)/gi,
    ];

    for (const pattern of toolsetPatterns) {
      let match;
      while ((match = pattern.exec(readme)) !== null) {
        const toolsetName = match[1].trim();
        const toolsetContent = match[2];

        // Skip if already processed in table
        if (toolsetName.toLowerCase().includes("available")) continue;

        const toolsetTools = this.parseToolsFromToolsetContent(
          toolsetContent,
          toolsetName
        );
        tools.push(...toolsetTools);
      }
    }

    // Strategy 4: Look for numbered tool lists with descriptions
    const numberedToolPattern = /(\d+)\.\s*`([^`]+)`\s*[-:]?\s*([^\n]+)/g;
    let match;
    while ((match = numberedToolPattern.exec(readme)) !== null) {
      const toolName = match[2];
      const description = match[3].trim();

      if (this.isValidToolName(toolName)) {
        tools.push(
          this.createTool(
            toolName,
            description,
            this.extractParametersFromDescription(description)
          )
        );
      }
    }

    return tools;
  }

  /**
   * Parse tools from toolset content
   */
  private static parseToolsFromToolsetContent(
    content: string,
    toolsetName: string
  ): Tool[] {
    const tools: Tool[] = [];
    const lines = content.split("\n");

    for (const line of lines) {
      const trimmed = line.trim();

      // Skip empty lines and markdown headers
      if (!trimmed || trimmed.startsWith("#") || trimmed.includes("---"))
        continue;

      // Match various formats:
      // - `tool_name` - description
      // - tool_name: description
      // - tool_name - description
      // | `tool_name` | description |
      const toolPatterns = [
        /^[-*+]\s*`([^`]+)`\s*[-:]?\s*(.+)/, // - `tool_name` - description
        /^[-*+]\s*([a-zA-Z_][a-zA-Z0-9_-]*)\s*[-:]?\s*(.+)/, // - tool_name - description
        /^\d+\.\s*`([^`]+)`\s*[-:]?\s*(.+)/, // 1. `tool_name` - description
        /^\d+\.\s*([a-zA-Z_][a-zA-Z0-9_-]*)\s*[-:]?\s*(.+)/, // 1. tool_name - description
        /^\|\s*`([^`]+)`\s*\|\s*([^|]+)\s*\|/, // | `tool_name` | description |
        /^`([^`]+)`\s*[-:]?\s*(.+)/, // `tool_name` - description (without bullet)
        /^([a-zA-Z_][a-zA-Z0-9_-]*)\s*[-:]\s*(.+)/, // tool_name - description (without backticks)
      ];

      for (const pattern of toolPatterns) {
        const match = trimmed.match(pattern);
        if (match) {
          const toolName = match[1];
          const description = match[2].trim();

          // Skip if description looks like a header or category
          if (
            description.toLowerCase().includes("toolset") ||
            description.toLowerCase().includes("category") ||
            description.length < 10
          ) {
            continue;
          }

          if (this.isValidToolName(toolName)) {
            const fullDescription =
              toolsetName !== "Tools" && toolsetName !== "Toolsets"
                ? `[${toolsetName}] ${description}`
                : description;

            tools.push(
              this.createTool(
                toolName,
                fullDescription,
                this.extractParametersFromDescription(description)
              )
            );
          }
          break; // Stop after first match
        }
      }
    }

    // If no tools found with patterns, try to extract from simple lists
    if (tools.length === 0) {
      const simpleToolMatches = content.match(/`([a-zA-Z_][a-zA-Z0-9_-]+)`/g);
      if (simpleToolMatches) {
        for (const match of simpleToolMatches) {
          const toolName = match.replace(/[`]/g, "");
          if (this.isValidToolName(toolName)) {
            tools.push(
              this.createTool(toolName, `${toolName} from ${toolsetName}`, [
                "input",
              ])
            );
          }
        }
      }
    }

    return tools;
  }

  /**
   * Extract tools from schema/config files mentioned in README
   */
  private static async extractToolsFromSchemaFiles(
    repoInfo: GitHubRepoInfo,
    readme: string
  ): Promise<Tool[]> {
    const tools: Tool[] = [];

    // Strategy 1: Look for references to schema or config files in README
    const schemaFilePatterns = [
      /(?:schema|config|tools?)\.(?:json|yaml|yml|ts|js)/gi,
      /(?:mcp\.json|\.mcp\.json)/gi,
      /(?:tools\/|src\/tools\/|lib\/tools\/)([a-zA-Z0-9_-]+\.(?:json|yaml|yml|ts|js))/gi,
    ];

    const foundFiles = new Set<string>();

    for (const pattern of schemaFilePatterns) {
      let match;
      while ((match = pattern.exec(readme)) !== null) {
        foundFiles.add(match[0]);
      }
    }

    // Strategy 2: Check common source code locations for tool definitions
    const commonSourcePaths = [
      // Go projects
      "pkg/github/actions.go",
      "pkg/github/repositories.go",
      "pkg/github/issues.go",
      "pkg/github/pullrequests.go",
      "pkg/github/search.go",
      "pkg/github/notifications.go",
      "pkg/github/gists.go",
      "pkg/github/discussions.go",
      "pkg/github/context_tools.go",
      "pkg/github/dynamic_tools.go",
      "pkg/github/code_scanning.go",
      "pkg/github/dependabot.go",
      "pkg/github/secret_scanning.go",
      "pkg/github/security_advisories.go",
      "cmd/main.go",
      "internal/tools.go",

      // Node.js/TypeScript projects
      "src/tools.ts",
      "src/tools.js",
      "src/index.ts",
      "src/index.js",
      "lib/tools.ts",
      "lib/tools.js",
      "tools/index.ts",
      "tools/index.js",

      // Python projects
      "src/tools.py",
      "src/__init__.py",
      "tools.py",
      "main.py",
      "server.py",

      // Other common patterns
      "tools.json",
      "mcp.json",
      "package.json",
    ];

    // Add common source paths to check
    commonSourcePaths.forEach((path) => foundFiles.add(path));

    // Try to fetch and parse these files
    for (const file of foundFiles) {
      try {
        const content = await this.fetchFileContent(repoInfo, file);
        if (content) {
          const fileTools = this.parseToolsFromSourceFile(content, file);
          tools.push(...fileTools);
        }
      } catch {
        // Ignore file fetch errors - file might not exist
      }
    }

    return tools;
  }

  /**
   * Parse tools from source code files (enhanced to handle Go, TypeScript, Python, etc.)
   */
  private static parseToolsFromSourceFile(
    content: string,
    filename: string
  ): Tool[] {
    const tools: Tool[] = [];

    try {
      // Handle Go source files
      if (filename.endsWith(".go")) {
        // Look for mcp.NewTool patterns
        const goToolPattern = /mcp\.NewTool\("([^"]+)"/g;
        let match;
        while ((match = goToolPattern.exec(content)) !== null) {
          const toolName = match[1];
          if (this.isValidToolName(toolName)) {
            // Try to extract description from the same context
            const lines = content.split("\n");
            const lineIndex =
              content.substring(0, match.index).split("\n").length - 1;
            let description = `${toolName} tool`;

            // Look for description in nearby lines or function comments
            for (
              let i = Math.max(0, lineIndex - 5);
              i < Math.min(lines.length, lineIndex + 3);
              i++
            ) {
              const line = lines[i];
              if (
                line.includes("WithDescription") ||
                line.includes("DESCRIPTION")
              ) {
                const descMatch = line.match(/["']([^"']+)["']/);
                if (descMatch && descMatch[1].length > 5) {
                  description = descMatch[1];
                  break;
                }
              }
            }

            tools.push(this.createTool(toolName, description, ["input"]));
          }
        }

        // Also look for function names that might be tools
        const funcPattern = /func\s+([A-Z][a-zA-Z0-9_]*)\s*\([^)]*mcp\.Tool/g;
        while ((match = funcPattern.exec(content)) !== null) {
          const funcName = this.camelToSnake(match[1]);
          if (this.isValidToolName(funcName)) {
            tools.push(
              this.createTool(funcName, `${match[1]} functionality`, ["input"])
            );
          }
        }
      }

      // Handle JSON files
      else if (filename.endsWith(".json")) {
        const data = JSON.parse(content);

        // Look for tools in various JSON structures
        if (data.tools && Array.isArray(data.tools)) {
          for (const tool of data.tools) {
            if (tool.name && typeof tool.name === "string") {
              tools.push(
                this.createTool(
                  tool.name,
                  tool.description || `${tool.name} tool`,
                  tool.parameters || ["input"]
                )
              );
            }
          }
        }

        // Look for tools as object keys
        if (data.tools && typeof data.tools === "object") {
          for (const [toolName, toolData] of Object.entries(data.tools)) {
            if (this.isValidToolName(toolName)) {
              const description =
                typeof toolData === "object" &&
                toolData &&
                "description" in toolData
                  ? String(toolData.description)
                  : `${toolName} tool`;

              tools.push(this.createTool(toolName, description, ["input"]));
            }
          }
        }

        // Check package.json for MCP server indicators
        if (filename.includes("package.json") && data.keywords) {
          const isMCPServer = data.keywords.some(
            (keyword: string) =>
              keyword.toLowerCase().includes("mcp") ||
              keyword.toLowerCase().includes("model-context-protocol")
          );

          if (isMCPServer && data.main) {
            // This indicates an MCP server, but tools are likely in the main file
            // We'll catch those in other files
          }
        }
      }

      // Handle TypeScript/JavaScript files
      else if (filename.endsWith(".ts") || filename.endsWith(".js")) {
        // Look for tool registrations and exports
        const patterns = [
          /(?:export\s+)?(?:async\s+)?function\s+([a-zA-Z_][a-zA-Z0-9_]*)/g,
          /addTool\([^)]*["']([^"']+)["']/g,
          /registerTool\([^)]*["']([^"']+)["']/g,
          /tools\[["']([^"']+)["']\]/g,
          /["']([a-z_][a-z0-9_]+)["']\s*:\s*(?:async\s+)?function/g,
        ];

        for (const pattern of patterns) {
          let match;
          while ((match = pattern.exec(content)) !== null) {
            const toolName = match[1];
            if (this.isValidToolName(toolName)) {
              tools.push(
                this.createTool(toolName, `${toolName} function`, ["input"])
              );
            }
          }
        }
      }

      // Handle Python files
      else if (filename.endsWith(".py")) {
        // Look for function definitions and tool registrations
        const patterns = [
          /def\s+([a-zA-Z_][a-zA-Z0-9_]*)\s*\(/g,
          /add_tool\([^)]*["']([^"']+)["']/g,
          /register_tool\([^)]*["']([^"']+)["']/g,
          /tools\[["']([^"']+)["']\]/g,
        ];

        for (const pattern of patterns) {
          let match;
          while ((match = pattern.exec(content)) !== null) {
            const toolName = match[1];
            if (this.isValidToolName(toolName)) {
              tools.push(
                this.createTool(toolName, `${toolName} function`, ["input"])
              );
            }
          }
        }
      }
    } catch {
      // If parsing fails, try to extract tool names from the content as text
      const toolMatches =
        content.match(/["\']([a-zA-Z_][a-zA-Z0-9_-]*)["\']:/g) || [];
      for (const match of toolMatches) {
        const toolName = match.replace(/["\':]/g, "");
        if (this.isValidToolName(toolName)) {
          tools.push(this.createTool(toolName, `${toolName} tool`, ["input"]));
        }
      }
    }

    return tools;
  }

  /**
   * Convert camelCase to snake_case
   */
  private static camelToSnake(str: string): string {
    return str
      .replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`)
      .replace(/^_/, "");
  }

  /**
   * Remove duplicate tools
   */
  private static deduplicateTools(tools: Tool[]): Tool[] {
    const seen = new Set<string>();
    const unique: Tool[] = [];

    for (const tool of tools) {
      const key = tool.name.toLowerCase().replace(/[_-]/g, "");
      if (!seen.has(key)) {
        seen.add(key);
        unique.push(tool);
      }
    }

    return unique;
  }

  /**
   * Check if a string is a valid tool name
   */
  private static isValidToolName(name: string): boolean {
    if (!name || typeof name !== "string") return false;

    const cleanName = name.trim().replace(/[`*_]/g, "");

    return (
      cleanName.length >= 2 &&
      cleanName.length <= 50 &&
      /^[a-zA-Z][a-zA-Z0-9_-]*$/.test(cleanName) &&
      !["tool", "function", "method", "api", "endpoint"].includes(
        cleanName.toLowerCase()
      )
    );
  }

  /**
   * Create a tool object
   */
  private static createTool(
    name: string,
    description: string,
    parameters: string[]
  ): Tool {
    const cleanName = name.trim().replace(/[`*_]/g, "");
    const cleanDescription = description.trim() || `${cleanName} functionality`;

    return {
      name: cleanName,
      description:
        cleanDescription.length > 200
          ? cleanDescription.substring(0, 200) + "..."
          : cleanDescription,
      parameters: parameters.length > 0 ? parameters : ["input"],
      example: `Example usage of ${cleanName}`,
    };
  }

  /**
   * Extract parameters from description
   */
  private static extractParametersFromDescription(
    description: string
  ): string[] {
    const params: string[] = [];

    // Look for parameter patterns in description
    const paramPatterns = [
      /\(([^)]+)\)/g, // (param1, param2)
      /parameters?:\s*([^.]+)/gi, // parameters: param1, param2
      /args?:\s*([^.]+)/gi, // args: param1, param2
    ];

    for (const pattern of paramPatterns) {
      const match = pattern.exec(description);
      if (match) {
        const paramString = match[1];
        const extractedParams = paramString
          .split(/[,\s]+/)
          .filter((p) => p.length > 0 && p.length < 20);
        params.push(...extractedParams);
      }
    }

    return params.length > 0 ? params.slice(0, 5) : ["input"];
  }

  /**
   * Extract parameters from function signature
   */
  private static extractParametersFromFunction(funcLine: string): string[] {
    const match = funcLine.match(/\(([^)]*)\)/);
    if (!match) return ["input"];

    const paramString = match[1];
    const params = paramString
      .split(",")
      .map((p) => p.trim().split(/[:\s=]/)[0])
      .filter((p) => p.length > 0 && p !== "self" && p !== "cls")
      .slice(0, 5);

    return params.length > 0 ? params : ["input"];
  }

  /**
   * Generate default tools based on repository info
   */
  private static generateDefaultTools(repoInfo: GitHubRepoInfo): Tool[] {
    const repoName = repoInfo.repo.replace(/-mcp-server|-mcp|-server/g, "");
    const baseName = repoName.replace(/-/g, "_");

    return [
      {
        name: `${baseName}_query`,
        description: `Query and retrieve information using ${repoName} functionality`,
        parameters: ["query", "options"],
        example: `Query ${repoName} for specific information`,
      },
      {
        name: `${baseName}_list`,
        description: `List available items or resources from ${repoName}`,
        parameters: ["filter", "limit"],
        example: `List resources from ${repoName}`,
      },
    ];
  }

  /**
   * Generate setup instructions
   */
  private static async generateSetupInstructions(
    repoInfo: GitHubRepoInfo,
    packageJson: PackageJson | null
  ): Promise<SetupStep[]> {
    const steps: SetupStep[] = [];

    // Clone repository
    steps.push({
      step: 1,
      title: "Clone Repository",
      description: `Clone the ${repoInfo.repo} repository`,
      code: `git clone https://github.com/${repoInfo.fullName}.git\ncd ${repoInfo.repo}`,
    });

    // Install dependencies
    if (packageJson) {
      steps.push({
        step: 2,
        title: "Install Dependencies",
        description: "Install required Node.js dependencies",
        code: "npm install",
      });

      // Build if build script exists
      if (packageJson.scripts?.build) {
        steps.push({
          step: 3,
          title: "Build Server",
          description: "Build the MCP server",
          code: "npm run build",
        });
      }
    }

    // Configuration step
    steps.push({
      step: steps.length + 1,
      title: "Configure Server",
      description: "Add server configuration to your Claude Desktop config",
      code: `{
  "mcpServers": {
    "${repoInfo.repo}": {
      "command": "node",
      "args": ["path/to/${repoInfo.repo}/build/index.js"]
    }
  }
}`,
    });

    return steps;
  }

  /**
   * Extract use cases
   */
  private static extractUseCases(readme: string | null): string[] {
    const useCases: string[] = [];

    if (readme) {
      // Look for use cases section
      const useCasesMatch = readme.match(
        /##?\s*(Use Cases?|Examples?|Applications?)\s*\n([\s\S]*?)(?=\n##|\n#|$)/i
      );
      if (useCasesMatch) {
        const section = useCasesMatch[2];
        const lines = section.split("\n").filter((line) => line.trim());

        for (const line of lines) {
          const trimmed = line.trim();
          if (trimmed.match(/^[-*+]\s+/) || trimmed.match(/^\d+\.\s+/)) {
            const useCase = trimmed.replace(/^[-*+\d.]+\s*/, "").trim();
            if (useCase.length > 10 && useCase.length < 150) {
              useCases.push(useCase);
            }
          }
        }
      }
    }

    // Default use cases if none found
    if (useCases.length === 0) {
      useCases.push(
        "Integration with Claude Desktop for enhanced AI capabilities",
        "Automated workflows and task management",
        "Data processing and analysis"
      );
    }

    return useCases.slice(0, 5);
  }

  /**
   * Generate icon based on repo name
   */
  private static generateIcon(repoName: string): string {
    // Simple icon mapping based on common patterns
    const name = repoName.toLowerCase();
    if (name.includes("database") || name.includes("db")) return "🗄️";
    if (name.includes("api")) return "🔌";
    if (name.includes("file")) return "📁";
    if (name.includes("weather")) return "🌤️";
    if (name.includes("github")) return "📦";
    if (name.includes("slack")) return "💬";
    if (name.includes("email")) return "📧";
    return "⚡";
  }

  /**
   * Generate color based on repo name
   */
  private static generateColor(repoName: string): string {
    // Generate consistent color based on repo name hash
    let hash = 0;
    for (let i = 0; i < repoName.length; i++) {
      hash = repoName.charCodeAt(i) + ((hash << 5) - hash);
    }

    const colors = [
      "bg-blue-500",
      "bg-green-500",
      "bg-purple-500",
      "bg-red-500",
      "bg-yellow-500",
      "bg-indigo-500",
      "bg-pink-500",
      "bg-teal-500",
    ];

    return colors[Math.abs(hash) % colors.length];
  }
}
