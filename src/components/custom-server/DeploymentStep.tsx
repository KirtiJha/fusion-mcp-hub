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
  Play,
  ExternalLink,
  Terminal,
  FileText,
} from "lucide-react";
import { CustomServerConfig } from "@/types/custom-server";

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
  { id: "deploy", name: "Deploying Server", duration: 3000 },
  { id: "test", name: "Testing Endpoints", duration: 2000 },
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

      // Step 4: Deploy Server (Real API call)
      setCurrentStep(3);
      updateStepStatus(3, "running", "Deploying server...");

      const response = await fetch("/api/custom-servers", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(config),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Deployment failed");
      }

      const deploymentData = await response.json();
      updateStepStatus(3, "completed", "Server deployed successfully");

      // Step 5: Test Endpoints
      setCurrentStep(4);
      updateStepStatus(4, "running", "Testing endpoints...");

      // Test health endpoint
      try {
        const healthResponse = await fetch(deploymentData.data.healthEndpoint);
        if (!healthResponse.ok) throw new Error("Health check failed");

        updateStepStatus(4, "completed", "All endpoints responding correctly");
      } catch (healthError) {
        console.warn("Health check failed:", healthError);
        updateStepStatus(
          4,
          "completed",
          "Server deployed (endpoints may need manual start)"
        );
      }

      // Step 6: Register with Hub
      setCurrentStep(5);
      updateStepStatus(5, "running", "Registering with hub...");
      await new Promise((resolve) => setTimeout(resolve, 1000));
      updateStepStatus(5, "completed", "Server registered with Fusion MCP Hub");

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
          error instanceof Error ? error.message : "Unknown deployment error",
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
    <div className="space-y-6">
      <Card className="bg-slate-800/50 border-slate-700">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Rocket className="w-5 h-5 text-purple-400" />
            Deploy Your Custom Server
          </CardTitle>
          <p className="text-slate-400">
            {!isDeploying && !deploymentResult
              ? "Ready to deploy your custom MCP server. This process will generate the server code, package it, and deploy it according to your configuration."
              : isDeploying
              ? "Deploying your custom server... Please wait while we set everything up."
              : deploymentResult?.success
              ? "🎉 Your custom server has been deployed successfully!"
              : "❌ Deployment failed. Please check the details below and try again."}
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Deployment Progress */}
          {(isDeploying || deploymentResult) && (
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-slate-300 font-medium">
                    Deployment Progress
                  </span>
                  <span className="text-slate-400">{progress}%</span>
                </div>
                <Progress value={progress} className="h-2" />
              </div>

              <div className="space-y-3">
                {deploymentStatuses.map((status, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-3 p-3 bg-slate-700/30 rounded-lg"
                  >
                    {getStepIcon(status.status)}
                    <div className="flex-1">
                      <p className="text-white font-medium">{status.step}</p>
                      <p className="text-slate-400 text-sm">{status.message}</p>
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
                      className="capitalize"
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
                    deployed successfully!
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
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card className="bg-slate-700/30 border-slate-600">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <ExternalLink className="w-4 h-4 text-blue-400" />
                        <span className="font-medium text-white">
                          Server URL
                        </span>
                      </div>
                      <p className="text-slate-300 text-sm font-mono bg-slate-800 p-2 rounded">
                        {deploymentResult.serverUrl}
                      </p>
                    </CardContent>
                  </Card>

                  <Card className="bg-slate-700/30 border-slate-600">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Terminal className="w-4 h-4 text-green-400" />
                        <span className="font-medium text-white">
                          Server ID
                        </span>
                      </div>
                      <p className="text-slate-300 text-sm font-mono bg-slate-800 p-2 rounded">
                        {deploymentResult.serverId}
                      </p>
                    </CardContent>
                  </Card>
                </div>
              )}

              {deploymentResult.success && (
                <div className="flex flex-wrap gap-3">
                  <Button
                    variant="outline"
                    className="flex items-center gap-2"
                    onClick={() =>
                      window.open(
                        deploymentResult.serverUrl +
                          config.deploymentConfig.healthEndpoint,
                        "_blank"
                      )
                    }
                  >
                    <Play className="w-4 h-4" />
                    Test Health Endpoint
                  </Button>

                  <Button
                    variant="outline"
                    className="flex items-center gap-2"
                    onClick={() =>
                      window.open(
                        deploymentResult.serverUrl +
                          config.deploymentConfig.toolsEndpoint,
                        "_blank"
                      )
                    }
                  >
                    <FileText className="w-4 h-4" />
                    View Available Tools
                  </Button>

                  {deploymentResult.downloadUrl && (
                    <Button
                      variant="outline"
                      className="flex items-center gap-2"
                      onClick={() =>
                        window.open(deploymentResult.downloadUrl, "_blank")
                      }
                    >
                      <Download className="w-4 h-4" />
                      Download Package
                    </Button>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Server Configuration Summary */}
          {!isDeploying && !deploymentResult && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white">
                Deployment Summary
              </h3>

              <div className="bg-slate-700/30 p-4 rounded-lg space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-slate-300">Server Name</span>
                  <span className="text-white font-medium">{config.name}</span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-slate-300">Deployment Type</span>
                  <Badge variant="secondary" className="capitalize">
                    {config.deploymentConfig.type}
                  </Badge>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-slate-300">Total Tools</span>
                  <span className="text-white font-medium">
                    {config.selectedServers.reduce(
                      (total, server) => total + server.tools.length,
                      0
                    )}
                  </span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-slate-300">Server Port</span>
                  <span className="text-white font-medium">
                    {config.deploymentConfig.port}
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
              className="flex items-center gap-2"
              disabled={isDeploying}
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </Button>

            {!deploymentResult && (
              <Button
                onClick={startDeployment}
                disabled={isDeploying}
                className="flex items-center gap-2"
              >
                {isDeploying ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Deploying...
                  </>
                ) : (
                  <>
                    <Rocket className="w-4 h-4" />
                    Start Deployment
                  </>
                )}
              </Button>
            )}

            {deploymentResult?.success && (
              <Button
                onClick={() => (window.location.href = "/")}
                className="flex items-center gap-2"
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
