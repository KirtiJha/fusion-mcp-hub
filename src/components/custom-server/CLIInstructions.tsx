"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import {
  Terminal,
  Copy,
  Check,
  Download,
  Upload,
  GitBranch,
  Info,
  ExternalLink,
} from "lucide-react";

interface CLIInstructionsProps {
  serverId: string;
  serverName: string;
  version?: string;
  mode?: "full" | "compact"; // full for deployment success, compact for details tab
}

export function CLIInstructions({
  serverId,
  serverName,
  mode = "full",
}: CLIInstructionsProps) {
  const [copiedCommand, setCopiedCommand] = useState<string | null>(null);

  const copyToClipboard = (text: string, commandId: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCommand(commandId);
    setTimeout(() => setCopiedCommand(null), 2000);
  };

  const commands = {
    install: "npx fmcp --version",
    installGlobal: "npm install -g fusion-mcp-cli",
    login: "npx fmcp auth login",
    pull: `npx fmcp server pull ${serverId}`,
    push: `npx fmcp server push ${serverId} --patch -m "Updated server configuration"`,
    pushMinor: `npx fmcp server push ${serverId} --minor -m "Added new features"`,
    pushMajor: `npx fmcp server push ${serverId} --major -m "Breaking changes"`,
    status: "npx fmcp auth status",
    listWorkspaces: "npx fmcp workspace list",
    alias: 'alias fmcp="npx fmcp"',
  };

  const CommandBlock = ({
    command,
    description,
    commandId,
  }: {
    command: string;
    description: string;
    commandId: string;
  }) => (
    <div className="space-y-1.5">
      <p className="text-xs text-gray-400">{description}</p>
      <div className="flex items-center gap-2 bg-gray-950 border border-gray-800 rounded-lg p-2.5">
        <Terminal className="w-3.5 h-3.5 text-blue-400 flex-shrink-0" />
        <code className="flex-1 text-xs text-gray-300 font-mono">
          {command}
        </code>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => copyToClipboard(command, commandId)}
          className="flex-shrink-0 h-7 w-7 p-0"
        >
          {copiedCommand === commandId ? (
            <Check className="w-3.5 h-3.5 text-green-400" />
          ) : (
            <Copy className="w-3.5 h-3.5 text-gray-400" />
          )}
        </Button>
      </div>
    </div>
  );

  if (mode === "compact") {
    return (
      <div className="space-y-3">
        <Alert className="border-blue-500/50 bg-blue-500/10">
          <Info className="h-3.5 w-3.5 text-blue-400" />
          <AlertDescription className="text-blue-300 text-xs">
            Use the Fusion MCP CLI (
            <code className="font-mono bg-blue-900/30 px-1 rounded text-xs">
              fmcp
            </code>
            ) to manage this server with version control, pull/push workflows,
            and automated deployments.
          </AlertDescription>
        </Alert>

        <div className="space-y-2.5">
          <h4 className="font-semibold text-white flex items-center gap-2 text-sm">
            <Terminal className="w-3.5 h-3.5 text-blue-400" />
            Quick CLI Commands
          </h4>

          <CommandBlock
            command={commands.pull}
            description="Pull this server to your local machine for editing"
            commandId="pull"
          />

          <CommandBlock
            command={commands.push}
            description="Push changes back with automatic patch version bump"
            commandId="push"
          />

          <div className="bg-gray-900/50 border border-gray-800 rounded-lg p-3 space-y-2">
            <h5 className="text-xs font-medium text-white flex items-center gap-1.5">
              <GitBranch className="w-3.5 h-3.5 text-purple-400" />
              Version Bumping Options
            </h5>
            <div className="space-y-1 text-xs text-gray-400">
              <div className="flex items-start gap-2">
                <Badge variant="outline" className="text-xs px-1.5 py-0.5">
                  --patch
                </Badge>
                <span>Bug fixes and minor changes (1.0.0 → 1.0.1)</span>
              </div>
              <div className="flex items-start gap-2">
                <Badge variant="outline" className="text-xs px-1.5 py-0.5">
                  --minor
                </Badge>
                <span>New features, backward compatible (1.0.0 → 1.1.0)</span>
              </div>
              <div className="flex items-start gap-2">
                <Badge variant="outline" className="text-xs px-1.5 py-0.5">
                  --major
                </Badge>
                <span>Breaking changes (1.0.0 → 2.0.0)</span>
              </div>
            </div>
          </div>

          <div className="pt-1.5">
            <Button
              variant="link"
              className="text-blue-400 hover:text-blue-300 p-0 h-auto text-xs"
              onClick={() => window.open("/docs#cli-reference", "_blank")}
            >
              View complete CLI documentation
              <ExternalLink className="w-3 h-3 ml-1" />
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Full mode for deployment success page
  return (
    <Card className="bg-gray-900 border-gray-800">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-white text-base">
          <Terminal className="w-4 h-4 text-blue-400" />
          CLI Access & Management
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Installation */}
        <div className="space-y-2.5">
          <h3 className="font-semibold text-white flex items-center gap-1.5 text-sm">
            <Terminal className="w-3.5 h-3.5 text-green-400" />
            1. Run CLI (No Installation Required)
          </h3>
          <CommandBlock
            command={commands.install}
            description="Test the CLI - runs directly with npx, no installation needed"
            commandId="install"
          />
          <div className="bg-blue-900/20 border border-blue-800/50 rounded-lg p-2.5">
            <p className="text-xs text-blue-300 flex items-start gap-1.5">
              <Info className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
              <span>
                <strong>Tip:</strong> Use{" "}
                <code className="bg-blue-950/50 px-1.5 py-0.5 rounded text-xs">
                  npx fmcp
                </code>{" "}
                for all commands. Or create an alias:{" "}
                <code className="bg-blue-950/50 px-1.5 py-0.5 rounded text-xs">
                  {commands.alias}
                </code>
              </span>
            </p>
          </div>
        </div>

        {/* Authentication */}
        <div className="space-y-2.5">
          <h3 className="font-semibold text-white flex items-center gap-1.5 text-sm">
            <Check className="w-3.5 h-3.5 text-green-400" />
            2. Authenticate
          </h3>
          <CommandBlock
            command={commands.login}
            description="Login with your API token (generate from your profile)"
            commandId="login"
          />
        </div>

        {/* Pull Server */}
        <div className="space-y-2.5">
          <h3 className="font-semibold text-white flex items-center gap-1.5 text-sm">
            <Download className="w-3.5 h-3.5 text-blue-400" />
            3. Pull Server Locally
          </h3>
          <CommandBlock
            command={commands.pull}
            description="Download this server to your local machine for editing"
            commandId="pull"
          />
          <Alert className="border-gray-700 bg-gray-800/50">
            <Info className="h-3.5 w-3.5 text-gray-400" />
            <AlertDescription className="text-gray-300 text-xs">
              This downloads the server to{" "}
              <code className="font-mono bg-gray-900 px-1 rounded text-xs">
                ./mcp-servers/{serverName}
              </code>
            </AlertDescription>
          </Alert>
        </div>

        {/* Push Changes */}
        <div className="space-y-2.5">
          <h3 className="font-semibold text-white flex items-center gap-1.5 text-sm">
            <Upload className="w-3.5 h-3.5 text-purple-400" />
            4. Push Changes
          </h3>
          <div className="space-y-2.5">
            <CommandBlock
              command={commands.push}
              description="Push changes with patch version bump (bug fixes)"
              commandId="push-patch"
            />
            <CommandBlock
              command={commands.pushMinor}
              description="Push with minor version bump (new features)"
              commandId="push-minor"
            />
            <CommandBlock
              command={commands.pushMajor}
              description="Push with major version bump (breaking changes)"
              commandId="push-major"
            />
          </div>
        </div>

        {/* Version Control Info */}
        <div className="bg-blue-900/20 border border-blue-800/30 rounded-lg p-3 space-y-2.5">
          <h4 className="font-semibold text-white flex items-center gap-1.5 text-sm">
            <GitBranch className="w-3.5 h-3.5 text-blue-400" />
            Semantic Versioning
          </h4>
          <p className="text-xs text-gray-300">
            The CLI automatically manages versions following semantic
            versioning:
          </p>
          <div className="space-y-2 text-xs">
            <div className="flex items-start gap-2.5">
              <Badge
                variant="outline"
                className="text-blue-400 border-blue-400 text-xs px-1.5 py-0.5"
              >
                --patch
              </Badge>
              <div className="flex-1">
                <div className="text-white font-medium text-xs">
                  Patch Release (X.X.1)
                </div>
                <div className="text-gray-400 text-xs">
                  Bug fixes and minor updates
                </div>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Badge
                variant="outline"
                className="text-purple-400 border-purple-400 text-xs px-1.5 py-0.5"
              >
                --minor
              </Badge>
              <div className="flex-1">
                <div className="text-white font-medium text-xs">
                  Minor Release (X.1.0)
                </div>
                <div className="text-gray-400 text-xs">
                  New features, backward compatible
                </div>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Badge
                variant="outline"
                className="text-red-400 border-red-400 text-xs px-1.5 py-0.5"
              >
                --major
              </Badge>
              <div className="flex-1">
                <div className="text-white font-medium text-xs">
                  Major Release (2.0.0)
                </div>
                <div className="text-gray-400 text-xs">
                  Breaking changes, major updates
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Additional Commands */}
        <div className="space-y-2.5">
          <h4 className="font-semibold text-white text-sm">Useful Commands</h4>
          <div className="grid grid-cols-1 gap-2.5">
            <CommandBlock
              command={commands.status}
              description="Check authentication status"
              commandId="status"
            />
            <CommandBlock
              command={commands.listWorkspaces}
              description="List all your workspaces"
              commandId="workspaces"
            />
          </div>
        </div>

        {/* Documentation Link */}
        <div className="pt-3 border-t border-gray-800">
          <Button
            variant="outline"
            className="w-full text-sm h-9"
            onClick={() => window.open("/docs#cli-reference", "_blank")}
          >
            <ExternalLink className="w-3.5 h-3.5 mr-2" />
            View Complete CLI Documentation
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
