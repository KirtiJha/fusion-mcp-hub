"use client";

import { useState, useEffect } from "react";
import { MotionDiv } from "@/lib/motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Sparkles,
  Loader2,
  Lightbulb,
  Wand2,
  ArrowRight,
  AlertCircle,
  Clock,
} from "lucide-react";

interface IntentCaptureProps {
  onAnalyze: (description: string) => void;
  isAnalyzing?: boolean;
}

const EXAMPLE_WORKFLOWS = [
  {
    title: "GitHub → Salesforce Sync",
    description:
      "Automatically create Salesforce cases when GitHub issues are created with 'bug' label",
    tags: ["github", "salesforce", "automation"],
    complexity: "moderate",
  },
  {
    title: "Code Review & Documentation",
    description:
      "Analyze code changes, run tests, and generate updated documentation",
    tags: ["code", "testing", "docs"],
    complexity: "simple",
  },
  {
    title: "Data Processing Pipeline",
    description:
      "Extract data from files, transform it, store in vector database, and generate analytics report",
    tags: ["data", "milvus", "analytics"],
    complexity: "complex",
  },
  {
    title: "Deployment Automation",
    description:
      "Deploy code to staging, run smoke tests, notify team, and promote to production if tests pass",
    tags: ["devops", "testing", "notification"],
    complexity: "complex",
  },
  {
    title: "Issue Tracking Sync",
    description: "Sync Jira tickets with GitHub issues and keep status updated",
    tags: ["jira", "github", "sync"],
    complexity: "moderate",
  },
  {
    title: "API Monitoring",
    description:
      "Monitor API endpoints, log failures, and send alerts to Slack",
    tags: ["monitoring", "api", "slack"],
    complexity: "simple",
  },
];

const QUICK_PROMPTS = [
  "sync",
  "monitor",
  "deploy",
  "analyze",
  "create",
  "notify",
  "transform",
  "test",
];

export function IntentCapture({
  onAnalyze,
  isAnalyzing = false,
}: IntentCaptureProps) {
  const [description, setDescription] = useState("");
  const [selectedExample, setSelectedExample] = useState<number | null>(null);
  const [charCount, setCharCount] = useState(0);
  const [showExamples, setShowExamples] = useState(true);
  const [currentStep, setCurrentStep] = useState(0);

  // Simulate progress through stages when analyzing
  useEffect(() => {
    if (isAnalyzing) {
      setCurrentStep(0);
      
      // Stage 1: Decomposing workflow (0-2s)
      const timer1 = setTimeout(() => setCurrentStep(1), 1500);
      
      // Stage 2: Matching patterns (2-4s)
      const timer2 = setTimeout(() => setCurrentStep(2), 3000);
      
      // Stage 3: Retrieving tools (4-6s)
      const timer3 = setTimeout(() => setCurrentStep(3), 4500);
      
      // Stage 4: Applying compatibility (6-8s)
      const timer4 = setTimeout(() => setCurrentStep(4), 6000);
      
      // Stage 5: Validating with AI (8-10s)
      const timer5 = setTimeout(() => setCurrentStep(5), 7500);

      return () => {
        clearTimeout(timer1);
        clearTimeout(timer2);
        clearTimeout(timer3);
        clearTimeout(timer4);
        clearTimeout(timer5);
      };
    } else {
      setCurrentStep(0);
    }
  }, [isAnalyzing]);

  const handleDescriptionChange = (value: string) => {
    setDescription(value);
    setCharCount(value.length);
    if (value.length > 0 && showExamples) {
      setShowExamples(false);
    }
  };

  const handleExampleClick = (
    example: (typeof EXAMPLE_WORKFLOWS)[0],
    index: number
  ) => {
    setDescription(example.description);
    setCharCount(example.description.length);
    setSelectedExample(index);
    setShowExamples(false);
  };

  const handleQuickPromptClick = (prompt: string) => {
    const currentText = description.trim();
    const newText = currentText ? `${currentText} ${prompt}` : prompt;
    setDescription(newText);
    setCharCount(newText.length);
  };

  const handleAnalyze = () => {
    if (description.trim().length >= 10) {
      onAnalyze(description.trim());
    }
  };

  const isValid = description.trim().length >= 10;
  const isTooShort =
    description.trim().length > 0 && description.trim().length < 10;

  // Show loading overlay when analyzing
  if (isAnalyzing) {
    const stages = [
      { 
        label: "Decomposing workflow into task graph", 
        description: "Breaking down your workflow into individual tasks"
      },
      { 
        label: "Matching workflow patterns", 
        description: "Finding similar workflows from our library"
      },
      { 
        label: "Retrieving task-specific tools", 
        description: "Searching for the best tools for each task"
      },
      { 
        label: "Applying compatibility boosting", 
        description: "Optimizing tool combinations"
      },
      { 
        label: "Validating with AI", 
        description: "Final quality check and recommendations"
      },
    ];

    return (
      <div className="space-y-6">
        <MotionDiv
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex items-center justify-center min-h-[600px]"
        >
          <Card className="bg-slate-800 border-slate-700 p-8 max-w-md mx-4">
            <CardContent className="space-y-6 pt-6">
              <div className="flex flex-col items-center space-y-4">
                <div className="relative">
                  <Loader2 className="w-16 h-16 text-purple-400 animate-spin" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Sparkles className="w-8 h-8 text-purple-300" />
                  </div>
                </div>

                <div className="text-center space-y-2">
                  <h3 className="text-xl font-semibold text-white">
                    Analyzing Your Workflow
                  </h3>
                  <p className="text-sm text-slate-400">
                    {stages[currentStep]?.description || "Processing your request..."}
                  </p>
                </div>

                <div className="w-full space-y-3 mt-4">
                  {stages.map((stage, index) => {
                    const isActive = index === currentStep;
                    const isCompleted = index < currentStep;
                    
                    return (
                      <MotionDiv
                        key={index}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1 * index }}
                        className={`flex items-center text-sm ${
                          isActive 
                            ? "text-purple-300 font-medium" 
                            : isCompleted 
                            ? "text-green-400" 
                            : "text-slate-500"
                        }`}
                      >
                        {isActive && (
                          <Loader2 className="w-4 h-4 mr-2 text-purple-400 animate-spin flex-shrink-0" />
                        )}
                        {isCompleted && (
                          <svg 
                            className="w-4 h-4 mr-2 text-green-400 flex-shrink-0" 
                            fill="none" 
                            strokeWidth="2" 
                            stroke="currentColor" 
                            viewBox="0 0 24 24"
                          >
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                          </svg>
                        )}
                        {!isActive && !isCompleted && (
                          <div className="w-4 h-4 mr-2 rounded-full border-2 border-slate-600 flex-shrink-0" />
                        )}
                        <span className="line-clamp-1">{stage.label}</span>
                      </MotionDiv>
                    );
                  })}
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-500 mt-4">
                  <Clock className="w-3 h-3" />
                  <span>Stage {currentStep + 1} of {stages.length} • Usually takes 8-12 seconds</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </MotionDiv>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card className="bg-slate-800/30 border-slate-700">
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <CardTitle className="text-white flex items-center gap-2">
                <Wand2 className="w-5 h-5 text-purple-400" />
                Describe Your Workflow
              </CardTitle>
              <p className="text-sm text-slate-400">
                Tell us what you want to automate in natural language
              </p>
            </div>
            <Badge
              variant="outline"
              className="bg-purple-500/10 text-purple-300 border-purple-500/30"
            >
              <Sparkles className="w-3 h-3 mr-1" />
              AI-Powered
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Text Area */}
          <div className="relative">
            <textarea
              value={description}
              onChange={(e) => handleDescriptionChange(e.target.value)}
              placeholder="Example: Create Salesforce cases when GitHub issues with 'bug' label are created..."
              className={`w-full min-h-[120px] p-4 bg-slate-700/50 border rounded-lg text-slate-200 placeholder:text-slate-500 focus:outline-none focus:ring-2 transition-all resize-none ${
                isValid
                  ? "border-green-500/50 focus:ring-green-500/30"
                  : isTooShort
                  ? "border-yellow-500/50 focus:ring-yellow-500/30"
                  : "border-slate-600 focus:ring-blue-500/30"
              }`}
              disabled={isAnalyzing}
            />
            <div className="absolute bottom-3 right-3 flex items-center gap-2">
              <span
                className={`text-xs ${
                  isValid
                    ? "text-green-400"
                    : isTooShort
                    ? "text-yellow-400"
                    : "text-slate-500"
                }`}
              >
                {charCount} / 500
              </span>
            </div>
          </div>

          {/* Validation Message */}
          {isTooShort && (
            <MotionDiv
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-2 text-sm text-yellow-400 bg-yellow-500/10 px-3 py-2 rounded-lg"
            >
              <AlertCircle className="w-4 h-4" />
              Please provide at least 10 characters for better analysis
            </MotionDiv>
          )}

          {/* Quick Prompts */}
          {!showExamples && description.length < 50 && (
            <div className="space-y-2">
              <p className="text-xs text-slate-400 flex items-center gap-1">
                <Lightbulb className="w-3 h-3" />
                Quick prompts:
              </p>
              <div className="flex flex-wrap gap-2">
                {QUICK_PROMPTS.map((prompt) => (
                  <Button
                    key={prompt}
                    variant="outline"
                    size="sm"
                    onClick={() => handleQuickPromptClick(prompt)}
                    disabled={isAnalyzing}
                    className="text-xs bg-slate-700/50 border-slate-600 hover:bg-slate-700 hover:border-blue-500/50 text-slate-300"
                  >
                    {prompt}
                  </Button>
                ))}
              </div>
            </div>
          )}

          {/* Analyze Button */}
          <Button
            onClick={handleAnalyze}
            disabled={!isValid || isAnalyzing}
            className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-medium"
            size="lg"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Analyzing Workflow...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 mr-2" />
                Generate Workflow
                <ArrowRight className="w-4 h-4 ml-2" />
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Example Workflows */}
      {showExamples && (
        <MotionDiv
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <div className="flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-yellow-400" />
            <h3 className="text-lg font-semibold text-white">
              Example Workflows
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {EXAMPLE_WORKFLOWS.map((example, index) => (
              <MotionDiv
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card
                  className={`bg-slate-800/50 border cursor-pointer transition-all hover:bg-slate-700/50 hover:border-blue-500/50 ${
                    selectedExample === index
                      ? "border-blue-500 bg-slate-700/50"
                      : "border-slate-700"
                  }`}
                  onClick={() => handleExampleClick(example, index)}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-2">
                      <CardTitle className="text-sm font-medium text-white">
                        {example.title}
                      </CardTitle>
                      <Badge
                        variant="outline"
                        className={`text-xs shrink-0 ${
                          example.complexity === "simple"
                            ? "bg-green-500/10 text-green-300 border-green-500/30"
                            : example.complexity === "moderate"
                            ? "bg-yellow-500/10 text-yellow-300 border-yellow-500/30"
                            : "bg-red-500/10 text-red-300 border-red-500/30"
                        }`}
                      >
                        {example.complexity}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <p className="text-sm text-slate-300 line-clamp-2">
                      {example.description}
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {example.tags.map((tag) => (
                        <Badge
                          key={tag}
                          variant="secondary"
                          className="text-xs bg-slate-700/50 text-slate-400"
                        >
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </MotionDiv>
            ))}
          </div>
        </MotionDiv>
      )}
    </div>
  );
}
