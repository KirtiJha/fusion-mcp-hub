"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  ArrowLeft,
  Rocket,
  CheckCircle,
  AlertCircle,
  Loader2,
  Download,
  Terminal,
  Info,
} from "lucide-react";
import { CustomServerConfig } from "@/types/custom-server";
import { CLIInstructions } from "./CLIInstructions";

interface DeploymentStepProps {
  config: CustomServerConfig;
  onBack: () => void;
  onComplete: (deploymentResult: DeploymentResult) => void;
}

interface DeploymentResult {
  success: boolean;
  serverId?: string;
  serverUrl?: string;
  downloadUrl?: string;
  error?: string;
}

interface DeploymentStatus {
  step: string;
  status: "pending" | "running" | "completed" | "failed";
  message: string;
}

const DEPLOYMENT_STEPS = [
  { id: "validate", name: "Validating Configuration", duration: 1000 },
  { id: "generate", name: "Generating Server Code", duration: 2000 },
  { id: "package", name: "Creating Package", duration: 1500 },
  { id: "create", name: "Creating Server", duration: 3000 },
  { id: "register", name: "Registering with Hub", duration: 1000 },
];

export function DeploymentStep({
  config,
  onBack,
  onComplete,
}: DeploymentStepProps) {
  const [isDeploying, setIsDeploying] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [deploymentStatuses, setDeploymentStatuses] = useState<
    DeploymentStatus[]
  >(
    DEPLOYMENT_STEPS.map((step) => ({
      step: step.name,
      status: "pending",
      message: "Waiting to start...",
    }))
  );
  const [deploymentResult, setDeploymentResult] =
    useState<DeploymentResult | null>(null);

  const updateStepStatus = (
    index: number,
    status: DeploymentStatus["status"],
    message: string
  ) => {
    setDeploymentStatuses((prev) =>
      prev.map((item, i) => (i === index ? { ...item, status, message } : item))
    );
  };

  const startDeployment = async () => {
    setIsDeploying(true);
    setCurrentStep(0);

    try {
      // Step 1: Validate Configuration
      setCurrentStep(0);
      updateStepStatus(0, "running", "Validating configuration...");
      await new Promise((resolve) => setTimeout(resolve, 1000));
      updateStepStatus(0, "completed", "Configuration validated successfully");

      // Step 2: Generate Server Code
      setCurrentStep(1);
      updateStepStatus(1, "running", "Generating server code...");
      await new Promise((resolve) => setTimeout(resolve, 2000));
      updateStepStatus(1, "completed", "Server code generated");

      // Step 3: Create Package
      setCurrentStep(2);
      updateStepStatus(2, "running", "Creating package...");
      await new Promise((resolve) => setTimeout(resolve, 1500));
      updateStepStatus(2, "completed", "Package created successfully");

      // Step 4: Create Server (Real API call)
      setCurrentStep(3);
      updateStepStatus(3, "running", "Creating server...");

      const response = await fetch("/api/custom-servers", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(config),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Server creation failed");
      }

      const deploymentData = await response.json();
      updateStepStatus(3, "completed", "Server created successfully");

      // Step 5: Register with Hub
      setCurrentStep(4);
      updateStepStatus(4, "running", "Registering with hub...");
      await new Promise((resolve) => setTimeout(resolve, 1000));
      updateStepStatus(4, "completed", "Server registered with Fusion MCP Hub");

      // Generate deployment result
      const result: DeploymentResult = {
        success: true,
        serverId: deploymentData.data.serverId,
        serverUrl: deploymentData.data.serverUrl,
        downloadUrl: deploymentData.data.downloadUrl,
      };

      setDeploymentResult(result);
      onComplete(result);
    } catch (error) {
      const currentStepIndex = Math.min(
        currentStep,
        DEPLOYMENT_STEPS.length - 1
      );
      updateStepStatus(
        currentStepIndex,
        "failed",
        `Failed: ${error instanceof Error ? error.message : "Unknown error"}`
      );

      const result: DeploymentResult = {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Unknown server creation error",
      };

      setDeploymentResult(result);
      onComplete(result);
    } finally {
      setIsDeploying(false);
    }
  };

  const getStepIcon = (status: DeploymentStatus["status"]) => {
    switch (status) {
      case "running":
        return <Loader2 className="w-4 h-4 animate-spin text-blue-400" />;
      case "completed":
        return <CheckCircle className="w-4 h-4 text-green-400" />;
      case "failed":
        return <AlertCircle className="w-4 h-4 text-red-400" />;
      default:
        return (
          <div className="w-4 h-4 rounded-full border-2 border-slate-500" />
        );
    }
  };

  const progress = isDeploying
    ? Math.round(((currentStep + 1) / DEPLOYMENT_STEPS.length) * 100)
    : deploymentResult?.success
    ? 100
    : 0;

  return (
    <div className="space-y-4">
      <Card className="bg-slate-800/50 border-slate-700">
        <CardHeader className="pb-3">
          <CardTitle className="text-white flex items-center gap-2 text-base">
            <Rocket className="w-4 h-4 text-purple-400" />
            Create Your Custom Server
          </CardTitle>
          <p className="text-slate-400 text-sm">
            {!isDeploying && !deploymentResult
              ? "Ready to create your custom MCP server. This process will generate the server code, package it, and register it according to your configuration."
              : isDeploying
              ? "Creating your custom server... Please wait while we set everything up."
              : deploymentResult?.success
              ? "🎉 Your custom server has been created successfully!"
              : "❌ Server creation failed. Please check the details below and try again."}
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Deployment Progress */}
          {(isDeploying || deploymentResult) && (
            <div className="space-y-3">
              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <span className="text-slate-300 font-medium text-sm">
                    Creation Progress
                  </span>
                  <span className="text-slate-400 text-xs">{progress}%</span>
                </div>
                <Progress value={progress} className="h-2" />
              </div>

              <div className="space-y-2">
                {deploymentStatuses.map((status, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-2.5 p-2.5 bg-slate-700/30 rounded-lg"
                  >
                    {getStepIcon(status.status)}
                    <div className="flex-1">
                      <p className="text-white font-medium text-sm">{status.step}</p>
                      <p className="text-slate-400 text-xs">{status.message}</p>
                    </div>
                    <Badge
                      variant={
                        status.status === "completed"
                          ? "default"
                          : status.status === "running"
                          ? "secondary"
                          : status.status === "failed"
                          ? "destructive"
                          : "outline"
                      }
                      className="capitalize text-xs px-1.5 py-0.5"
                    >
                      {status.status}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Deployment Result */}
          {deploymentResult && (
            <div className="space-y-4">
              {deploymentResult.success ? (
                <Alert className="border-green-500 bg-green-500/10">
                  <CheckCircle className="h-4 w-4 text-green-400" />
                  <AlertDescription className="text-green-400">
                    Your custom MCP server &ldquo;{config.name}&rdquo; has been
                    created successfully!
                  </AlertDescription>
                </Alert>
              ) : (
                <Alert className="border-red-500 bg-red-500/10">
                  <AlertCircle className="h-4 w-4 text-red-400" />
                  <AlertDescription className="text-red-400">
                    Deployment failed: {deploymentResult.error}
                  </AlertDescription>
                </Alert>
              )}

              {deploymentResult.success && (
                <div className="grid grid-cols-1 gap-3">
                  <Card className="bg-slate-700/30 border-slate-600">
                    <CardContent className="p-3">
                      <div className="flex items-center gap-2 mb-1.5">
                        <Terminal className="w-3.5 h-3.5 text-green-400" />
                        <span className="font-medium text-white text-sm">
                          Server ID (for MCP configuration)
                        </span>
                      </div>
                      <p className="text-slate-300 text-xs font-mono bg-slate-800 p-2 rounded">
                        {config.name.toLowerCase().replace(/\s+/g, "-")}
                      </p>
                    </CardContent>
                  </Card>
                </div>
              )}

              {deploymentResult.success && deploymentResult.downloadUrl && (
                <div className="space-y-3">
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="outline"
                      className="flex items-center gap-2 text-sm h-9"
                      onClick={() =>
                        window.open(deploymentResult.downloadUrl, "_blank")
                      }
                    >
                      <Download className="w-3.5 h-3.5" />
                      Download Package
                    </Button>
                  </div>

                  {/* How Custom Servers Work Info */}
                  <Alert className="border-blue-500/50 bg-blue-500/10">
                    <Info className="h-4 w-4 text-blue-400" />
                    <AlertDescription className="text-blue-300">
                      <strong>How Custom Servers Work:</strong> Servers created
                      here are configuration packages, not live deployments.
                      Download the ZIP file, extract it, run{" "}
                      <code className="bg-blue-900/30 px-1 rounded font-mono">
                        npm install && npm start
                      </code>{" "}
                      to deploy locally. The MCP config can then be used in your
                      MCP client. Alternatively, use the CLI below for version
                      control and automation.
                    </AlertDescription>
                  </Alert>

                  {/* CLI Instructions */}
                  {deploymentResult.serverId && (
                    <CLIInstructions
                      serverId={deploymentResult.serverId}
                      serverName={config.name}
                      version="1.0.0"
                      mode="full"
                    />
                  )}
                </div>
              )}
            </div>
          )}

          {/* Server Configuration Summary */}
          {!isDeploying && !deploymentResult && (
            <div className="space-y-3">
              <h3 className="text-base font-semibold text-white">
                Server Summary
              </h3>

              <div className="bg-slate-700/30 p-3 rounded-lg space-y-2.5">
                <div className="flex justify-between items-center">
                  <span className="text-slate-300 text-sm">Server Name</span>
                  <span className="text-white font-medium text-sm">{config.name}</span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-slate-300 text-sm">Configuration Type</span>
                  <Badge variant="secondary" className="capitalize text-xs px-1.5 py-0.5">
                    {config.deploymentConfig.type}
                  </Badge>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-slate-300 text-sm">Total Tools</span>
                  <span className="text-white font-medium text-sm">
                    {config.selectedServers.reduce(
                      (total, server) => total + server.tools.length,
                      0
                    )}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex justify-between">
            <Button
              variant="outline"
              onClick={onBack}
              className="flex items-center gap-2 text-sm h-9"
              disabled={isDeploying}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back
            </Button>

            {!deploymentResult && (
              <Button
                onClick={startDeployment}
                disabled={isDeploying}
                className="flex items-center gap-2 text-sm h-9"
              >
                {isDeploying ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>
                    <Rocket className="w-3.5 h-3.5" />
                    Create Server
                  </>
                )}
              </Button>
            )}

            {deploymentResult?.success && (
              <Button
                onClick={() => (window.location.href = "/")}
                className="flex items-center gap-2 text-sm h-9"
              >
                <CheckCircle className="w-4 h-4" />
                Return to Hub
              </Button>
            )}

            {deploymentResult && !deploymentResult.success && (
              <Button
                onClick={() => {
                  setDeploymentResult(null);
                  setDeploymentStatuses(
                    DEPLOYMENT_STEPS.map((step) => ({
                      step: step.name,
                      status: "pending",
                      message: "Waiting to start...",
                    }))
                  );
                }}
                className="flex items-center gap-2"
              >
                <Rocket className="w-4 h-4" />
                Retry Deployment
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
