import { NextRequest, NextResponse } from "next/server";

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const githubUrl = searchParams.get("url");

    if (!githubUrl) {
      return NextResponse.json(
        { error: "GitHub URL is required" },
        { status: 400 }
      );
    }

    // Extract owner/repo from URL
    const match = githubUrl.match(/github\.com\/([^\/]+)\/([^\/]+)/);
    if (!match) {
      return NextResponse.json(
        { error: "Invalid GitHub URL" },
        { status: 400 }
      );
    }

    const [, owner, repo] = match;
    const repoName = repo.replace(/\.git$/, "");
    const apiUrl = `https://api.github.com/repos/${owner}/${repoName}`;

    // Prepare headers with authentication
    const headers: Record<string, string> = {
      Accept: "application/vnd.github.v3+json",
      "User-Agent": "fusion-mcp-hub",
    };

    const githubToken =
      process.env.GITHUB_TOKEN || process.env.GITHUB_PERSONAL_ACCESS_TOKEN;
    if (githubToken && githubToken !== "your_github_token_here") {
      headers["Authorization"] = `token ${githubToken}`;
    }

    const response = await fetch(apiUrl, { headers });

    if (!response.ok) {
      if (response.status === 403) {
        return NextResponse.json(
          { error: "GitHub API rate limit exceeded" },
          { status: 403 }
        );
      }
      return NextResponse.json(
        { error: `GitHub API error: ${response.status}` },
        { status: response.status }
      );
    }

    const data = await response.json();

    // Calculate days since last update
    const lastUpdated = new Date(data.updated_at);
    const now = new Date();
    const daysDiff = Math.floor(
      (now.getTime() - lastUpdated.getTime()) / (1000 * 3600 * 24)
    );

    const stats = {
      stars: data.stargazers_count || 0,
      forks: data.forks_count || 0,
      lastUpdate:
        daysDiff === 0
          ? "Today"
          : daysDiff === 1
          ? "1 day ago"
          : daysDiff < 7
          ? `${daysDiff} days ago`
          : daysDiff < 30
          ? `${Math.floor(daysDiff / 7)} weeks ago`
          : `${Math.floor(daysDiff / 30)} months ago`,
      openIssues: data.open_issues_count || 0,
      watchers: data.watchers_count || 0,
    };

    return NextResponse.json(stats);
  } catch (error) {
    console.error("GitHub stats API error:", error);
    return NextResponse.json(
      { error: "Failed to fetch GitHub stats" },
      { status: 500 }
    );
  }
}
