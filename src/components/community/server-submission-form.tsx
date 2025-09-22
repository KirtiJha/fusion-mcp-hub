"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  GitBranch,
  Package,
  FileText,
  CheckCircle,
  Loader2,
  AlertCircle,
  ExternalLink,
} from "lucide-react";

// Server submission form schema
const serverSubmissionSchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters"),
  description: z.string().min(20, "Description must be at least 20 characters"),
  category: z.string().min(1, "Please select a category"),
  tags: z.string().min(1, "Please add at least one tag"),
  githubUrl: z.string().url("Please provide a valid GitHub URL"),
  version: z
    .string()
    .regex(/^\d+\.\d+\.\d+$/, "Version must be in x.y.z format"),
  requirements: z.string().optional(),
  installation: z
    .string()
    .min(10, "Installation instructions must be at least 10 characters"),
  configuration: z.string().optional(),
  examples: z.string().optional(),
  authorName: z.string().min(2, "Author name must be at least 2 characters"),
  authorEmail: z.string().email("Please provide a valid email"),
  license: z.string().min(1, "Please specify a license"),

  // Hosting configuration
  hostingType: z.enum(["local", "remote", "both"], {
    required_error: "Please select a hosting type",
  }),
  remoteConfig: z
    .object({
      port: z.number().min(1).max(65535, "Port must be between 1-65535"),
      healthEndpoint: z.string().min(1, "Health endpoint is required"),
      environmentVariables: z.string().optional(),
      dockerImage: z.string().optional(),
      cpuRequirement: z.string().optional(),
      memoryRequirement: z.string().optional(),
    })
    .optional(),
});

type ServerSubmissionForm = z.infer<typeof serverSubmissionSchema>;

const CATEGORIES = [
  "Data Integration",
  "API Clients",
  "Development Tools",
  "Business Applications",
  "Analytics",
  "Security",
  "AI/ML",
  "Productivity",
  "DevOps",
  "Other",
];

const HOSTING_TYPES = [
  {
    value: "local",
    label: "Local Only",
    description: "Server runs only on user's local machine",
  },
  {
    value: "remote",
    label: "Remote Only",
    description: "Server will be hosted on Fusion MCP Hub infrastructure",
  },
  {
    value: "both",
    label: "Local & Remote",
    description: "Server can run both locally and remotely",
  },
];

const LICENSES = [
  "MIT",
  "Apache-2.0",
  "GPL-3.0",
  "BSD-3-Clause",
  "ISC",
  "MPL-2.0",
  "LGPL-3.0",
  "Custom",
];

interface ServerSubmissionFormProps {
  onSubmit?: (data: ServerSubmissionForm) => Promise<void>;
  onCancel?: () => void;
}

export function ServerSubmissionForm({
  onSubmit,
  onCancel,
}: ServerSubmissionFormProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const form = useForm<ServerSubmissionForm>({
    resolver: zodResolver(serverSubmissionSchema),
    defaultValues: {
      name: "",
      description: "",
      category: "",
      tags: "",
      githubUrl: "",
      version: "1.0.0",
      requirements: "",
      installation: "",
      configuration: "",
      examples: "",
      authorName: "",
      authorEmail: "",
      license: "MIT",
      hostingType: "local" as const,
      remoteConfig: {
        port: 8080,
        healthEndpoint: "/health",
        environmentVariables: "",
        dockerImage: "",
        cpuRequirement: "",
        memoryRequirement: "",
      },
    },
  });

  const watchedHostingType = form.watch("hostingType");

  const steps = [
    {
      title: "Basic Information",
      description: "Server name, description, and categorization",
      icon: Package,
      fields: ["name", "description", "category", "tags"],
    },
    {
      title: "Source & Version",
      description: "GitHub repository and version information",
      icon: GitBranch,
      fields: ["githubUrl", "version", "license"],
    },
    {
      title: "Hosting Configuration",
      description: "Deployment and hosting requirements",
      icon: GitBranch,
      fields: ["hostingType", "remoteConfig"],
    },
    {
      title: "Documentation",
      description: "Installation and usage instructions",
      icon: FileText,
      fields: ["requirements", "installation", "configuration", "examples"],
    },
    {
      title: "Author Information",
      description: "Contact details and attribution",
      icon: CheckCircle,
      fields: ["authorName", "authorEmail"],
    },
  ];

  const currentStepProgress = ((currentStep + 1) / steps.length) * 100;

  const validateCurrentStep = async () => {
    const currentStepFields = steps[currentStep].fields;
    const result = await form.trigger(
      currentStepFields as (keyof ServerSubmissionForm)[]
    );
    return result;
  };

  const handleNext = async () => {
    const isValid = await validateCurrentStep();
    if (isValid && currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async (data: ServerSubmissionForm) => {
    setIsSubmitting(true);
    try {
      if (onSubmit) {
        await onSubmit(data);
      } else {
        // Transform form data to match API expectations
        const transformedData = {
          name: data.name,
          description: data.description,
          version: data.version,
          language: "TypeScript", // Default language since form doesn't have this field
          category: data.category,
          icon: "🔧", // Default icon
          color: "#3b82f6", // Default color
          githubUrl: data.githubUrl,
          license: data.license,
          tags: formatTags(data.tags),
          author: {
            name: data.authorName,
            email: data.authorEmail,
          },
          hostingType: data.hostingType,
          remoteConfig:
            data.hostingType !== "local"
              ? {
                  port: data.remoteConfig?.port || 8080,
                  healthEndpoint:
                    data.remoteConfig?.healthEndpoint || "/health",
                  environmentVariables: data.remoteConfig?.environmentVariables
                    ? parseEnvironmentVariables(
                        data.remoteConfig.environmentVariables
                      )
                    : {},
                  dockerImage: data.remoteConfig?.dockerImage || undefined,
                  resourceRequirements: {
                    cpu: data.remoteConfig?.cpuRequirement || "100m",
                    memory: data.remoteConfig?.memoryRequirement || "512Mi",
                  },
                }
              : undefined,
          features: [],
          useCases: [],
          tools: [],
          setupInstructions: [
            {
              step: 1,
              title: "Requirements",
              description: data.requirements || "No special requirements",
            },
            {
              step: 2,
              title: "Installation",
              description: data.installation,
            },
            {
              step: 3,
              title: "Configuration",
              description: data.configuration || "No configuration required",
            },
          ],
        };

        // Default submission logic
        const response = await fetch("/api/servers/submit", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(transformedData),
        });

        if (!response.ok) {
          throw new Error("Failed to submit server");
        }
      }
      setSubmitSuccess(true);
    } catch (error) {
      console.error("Submission error:", error);
      form.setError("root", {
        message: "Failed to submit server. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatTags = (tagsString: string) => {
    return tagsString
      .split(",")
      .map((tag) => tag.trim())
      .filter((tag) => tag.length > 0);
  };

  const parseEnvironmentVariables = (
    envString: string
  ): Record<string, string> => {
    const env: Record<string, string> = {};
    envString.split("\n").forEach((line) => {
      const trimmed = line.trim();
      if (trimmed && trimmed.includes("=")) {
        const [key, ...valueParts] = trimmed.split("=");
        if (key.trim()) {
          env[key.trim()] = valueParts.join("=").trim();
        }
      }
    });
    return env;
  };

  if (submitSuccess) {
    return (
      <Card className="max-w-2xl mx-auto">
        <CardContent className="pt-6">
          <div className="text-center space-y-4">
            <CheckCircle className="h-16 w-16 text-green-500 mx-auto" />
            <h3 className="text-2xl font-semibold">Submission Successful!</h3>
            <p className="text-muted-foreground">
              Your MCP server has been submitted for review. You&apos;ll receive
              an email notification once it&apos;s been processed.
            </p>
            <Button onClick={() => window.location.reload()} className="mt-4">
              Submit Another Server
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Progress Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Submit MCP Server</CardTitle>
              <CardDescription>
                Share your Model Context Protocol server with the community
              </CardDescription>
            </div>
            <Badge variant="outline">
              Step {currentStep + 1} of {steps.length}
            </Badge>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>{steps[currentStep].title}</span>
              <span>{Math.round(currentStepProgress)}% Complete</span>
            </div>
            <Progress value={currentStepProgress} className="h-2" />
          </div>
        </CardHeader>
      </Card>

      {/* Form Content */}
      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
          <Tabs value={currentStep.toString()} className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              {steps.map((step, index) => {
                const StepIcon = step.icon;
                return (
                  <TabsTrigger
                    key={index}
                    value={index.toString()}
                    disabled={index > currentStep}
                    className="flex items-center gap-2"
                  >
                    <StepIcon className="h-4 w-4" />
                    <span className="hidden sm:inline">{step.title}</span>
                  </TabsTrigger>
                );
              })}
            </TabsList>

            {/* Step 1: Basic Information */}
            <TabsContent value="0" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Package className="h-5 w-5" />
                    Basic Information
                  </CardTitle>
                  <CardDescription>
                    Provide the essential details about your MCP server
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Server Name</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="e.g., Weather MCP Server"
                            {...field}
                          />
                        </FormControl>
                        <FormDescription>
                          A clear, descriptive name for your server
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Description</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Provide weather data and forecasts through various APIs..."
                            className="min-h-[100px]"
                            {...field}
                          />
                        </FormControl>
                        <FormDescription>
                          Detailed description of what your server does and its
                          capabilities
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="category"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Category</FormLabel>
                          <Select
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select a category" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {CATEGORIES.map((category) => (
                                <SelectItem key={category} value={category}>
                                  {category}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="tags"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Tags</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="weather, api, forecast, data"
                              {...field}
                            />
                          </FormControl>
                          <FormDescription>
                            Comma-separated tags for better discoverability
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  {form.watch("tags") && (
                    <div className="flex flex-wrap gap-2">
                      {formatTags(form.watch("tags")).map((tag, index) => (
                        <Badge key={index} variant="secondary">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Step 2: Source & Version */}
            <TabsContent value="1" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <GitBranch className="h-5 w-5" />
                    Source & Version
                  </CardTitle>
                  <CardDescription>
                    Repository information and version details
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <FormField
                    control={form.control}
                    name="githubUrl"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>GitHub Repository URL</FormLabel>
                        <FormControl>
                          <div className="flex">
                            <Input
                              placeholder="https://github.com/username/repo"
                              {...field}
                            />
                            {field.value && (
                              <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                className="ml-2"
                                onClick={() =>
                                  window.open(field.value, "_blank")
                                }
                              >
                                <ExternalLink className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                        </FormControl>
                        <FormDescription>
                          Public GitHub repository containing your MCP server
                          code
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="version"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Version</FormLabel>
                          <FormControl>
                            <Input placeholder="1.0.0" {...field} />
                          </FormControl>
                          <FormDescription>
                            Semantic version (x.y.z format)
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="license"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>License</FormLabel>
                          <Select
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select a license" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {LICENSES.map((license) => (
                                <SelectItem key={license} value={license}>
                                  {license}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Step 3: Hosting Configuration */}
            <TabsContent value="2" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <GitBranch className="h-5 w-5" />
                    Hosting Configuration
                  </CardTitle>
                  <CardDescription>
                    Specify how your MCP server should be deployed and hosted
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <FormField
                    control={form.control}
                    name="hostingType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Hosting Type</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select hosting type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {HOSTING_TYPES.map((type) => (
                              <SelectItem key={type.value} value={type.value}>
                                <div>
                                  <div className="font-medium">
                                    {type.label}
                                  </div>
                                  <div className="text-xs text-slate-500">
                                    {type.description}
                                  </div>
                                </div>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormDescription>
                          Choose whether your server runs locally, remotely, or
                          both
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {(watchedHostingType === "remote" ||
                    watchedHostingType === "both") && (
                    <div className="space-y-4 p-4 bg-slate-800/30 rounded-lg">
                      <h4 className="text-sm font-medium text-slate-300">
                        Remote Hosting Configuration
                      </h4>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="remoteConfig.port"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Port</FormLabel>
                              <FormControl>
                                <Input
                                  type="number"
                                  {...field}
                                  onChange={(e) =>
                                    field.onChange(Number(e.target.value))
                                  }
                                  placeholder="8080"
                                />
                              </FormControl>
                              <FormDescription>
                                Port number your server listens on
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="remoteConfig.healthEndpoint"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Health Check Endpoint</FormLabel>
                              <FormControl>
                                <Input {...field} placeholder="/health" />
                              </FormControl>
                              <FormDescription>
                                Endpoint for health checks
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <FormField
                        control={form.control}
                        name="remoteConfig.environmentVariables"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Environment Variables</FormLabel>
                            <FormControl>
                              <Textarea
                                {...field}
                                placeholder="API_KEY=your_key&#10;DATABASE_URL=your_db_url&#10;DEBUG=true"
                                rows={3}
                              />
                            </FormControl>
                            <FormDescription>
                              Environment variables required (one per line,
                              KEY=value format)
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="remoteConfig.cpuRequirement"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>CPU Requirement</FormLabel>
                              <FormControl>
                                <Input {...field} placeholder="100m" />
                              </FormControl>
                              <FormDescription>
                                CPU requirements (e.g., 100m, 0.5, 1)
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="remoteConfig.memoryRequirement"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Memory Requirement</FormLabel>
                              <FormControl>
                                <Input {...field} placeholder="512Mi" />
                              </FormControl>
                              <FormDescription>
                                Memory requirements (e.g., 128Mi, 1Gi)
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <FormField
                        control={form.control}
                        name="remoteConfig.dockerImage"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Docker Image (Optional)</FormLabel>
                            <FormControl>
                              <Input {...field} placeholder="node:18-alpine" />
                            </FormControl>
                            <FormDescription>
                              Base Docker image if you have specific
                              requirements
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Step 4: Documentation */}
            <TabsContent value="3" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    Documentation
                  </CardTitle>
                  <CardDescription>
                    Help users understand how to install and use your server
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <FormField
                    control={form.control}
                    name="requirements"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Requirements (Optional)</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Node.js 18+, API key from service provider..."
                            {...field}
                          />
                        </FormControl>
                        <FormDescription>
                          System requirements, dependencies, or prerequisites
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="installation"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Installation Instructions</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="npm install your-mcp-server
git clone https://github.com/username/repo..."
                            className="min-h-[100px]"
                            {...field}
                          />
                        </FormControl>
                        <FormDescription>
                          Step-by-step installation guide
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="configuration"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Configuration (Optional)</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Set API_KEY environment variable
Configure settings in config.json..."
                            {...field}
                          />
                        </FormControl>
                        <FormDescription>
                          Configuration steps and options
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="examples"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Usage Examples (Optional)</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Example commands, API calls, or configuration..."
                            {...field}
                          />
                        </FormControl>
                        <FormDescription>
                          Code examples or usage demonstrations
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>
            </TabsContent>

            {/* Step 5: Author Information */}
            <TabsContent value="4" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CheckCircle className="h-5 w-5" />
                    Author Information
                  </CardTitle>
                  <CardDescription>
                    Contact details for attribution and support
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="authorName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Author Name</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Your name or organization"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="authorEmail"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Contact Email</FormLabel>
                          <FormControl>
                            <Input
                              type="email"
                              placeholder="your.email@example.com"
                              {...field}
                            />
                          </FormControl>
                          <FormDescription>
                            For notifications and support (not publicly
                            displayed)
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <Alert>
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                      By submitting your server, you agree to the community
                      guidelines and confirm that you have the right to share
                      this code.
                    </AlertDescription>
                  </Alert>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          {/* Form Error */}
          {form.formState.errors.root && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                {form.formState.errors.root.message}
              </AlertDescription>
            </Alert>
          )}

          {/* Navigation */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex justify-between">
                <Button
                  type="button"
                  variant="outline"
                  onClick={currentStep === 0 ? onCancel : handlePrevious}
                  disabled={isSubmitting}
                >
                  {currentStep === 0 ? "Cancel" : "Previous"}
                </Button>

                {currentStep < steps.length - 1 ? (
                  <Button
                    type="button"
                    onClick={handleNext}
                    disabled={isSubmitting}
                  >
                    Next
                  </Button>
                ) : (
                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      "Submit Server"
                    )}
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </form>
      </Form>
    </div>
  );
}
