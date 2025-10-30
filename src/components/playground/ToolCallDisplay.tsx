"use client";

import { useState } from "react";
import { ToolCall } from "@/types/playground";
import {
  ChevronDown,
  ChevronRight,
  Loader2,
  CheckCircle2,
  XCircle,
  Wrench,
  Copy,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import 'highlight.js/styles/github-dark.css';

interface ToolCallDisplayProps {
  toolCall: ToolCall;
}

export default function ToolCallDisplay({ toolCall }: ToolCallDisplayProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [copiedArg, setCopiedArg] = useState(false);
  const [copiedResult, setCopiedResult] = useState(false);

  const copyToClipboard = async (text: string, type: 'arg' | 'result') => {
    await navigator.clipboard.writeText(text);
    if (type === 'arg') {
      setCopiedArg(true);
      setTimeout(() => setCopiedArg(false), 2000);
    } else {
      setCopiedResult(true);
      setTimeout(() => setCopiedResult(false), 2000);
    }
  };

  const formatJson = (data: unknown) => {
    return `\`\`\`json\n${JSON.stringify(data, null, 2)}\n\`\`\``;
  };

  const formatResult = (result: unknown) => {
    // If result is a string that looks like markdown or plain text, return as-is
    if (typeof result === 'string') {
      // Check if it's already formatted content (has markdown elements)
      if (result.includes('```') || result.includes('#') || result.includes('**')) {
        return result;
      }
      // For plain text results, present them nicely
      if (result.length < 500 && !result.includes('{') && !result.includes('[')) {
        return result; // Short plain text, show as-is
      }
      // Otherwise wrap in code block for JSON-like strings or long text
      return `\`\`\`\n${result}\n\`\`\``;
    }
    // For objects, format as JSON
    return formatJson(result);
  };

  const getStatusIcon = () => {
    switch (toolCall.status) {
      case "running":
      case "pending":
        return <Loader2 className="w-4 h-4 text-blue-500 animate-spin" />;
      case "success":
        return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      case "error":
        return <XCircle className="w-4 h-4 text-red-500" />;
      default:
        return <Wrench className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusColor = () => {
    switch (toolCall.status) {
      case "running":
      case "pending":
        return "border-blue-500/30 bg-blue-500/5";
      case "success":
        return "border-green-500/30 bg-green-500/5";
      case "error":
        return "border-red-500/30 bg-red-500/5";
      default:
        return "border-gray-500/30 bg-gray-500/5";
    }
  };

  return (
    <div
      className={`border rounded-xl overflow-hidden transition-all shadow-md hover:shadow-lg backdrop-blur-sm ${getStatusColor()}`}
    >
      {/* Header */}
      <Button
        variant="ghost"
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full p-4 flex items-center justify-between hover:bg-white/5 transition-colors"
      >
        <div className="flex items-center gap-3">
          {getStatusIcon()}
          <div className="text-left">
            <p className="text-sm font-medium text-white flex items-center gap-2">
              <Wrench className="w-3.5 h-3.5" />
              <span>{toolCall.toolName}</span>
            </p>
            <p className="text-xs text-gray-400">
              {toolCall.serverName}
              {toolCall.duration && (
                <span className="ml-2">• {toolCall.duration}ms</span>
              )}
            </p>
          </div>
        </div>

        {isExpanded ? (
          <ChevronDown className="w-4 h-4 text-gray-400" />
        ) : (
          <ChevronRight className="w-4 h-4 text-gray-400" />
        )}
      </Button>

      {/* Expanded Content */}
      {isExpanded && (
        <div className="border-t border-gray-700/50 p-4 space-y-4 bg-black/20 backdrop-blur-sm">
          {/* Arguments */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-semibold text-gray-300 uppercase tracking-wide">Arguments</p>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => copyToClipboard(JSON.stringify(toolCall.arguments, null, 2), 'arg')}
                className="h-7 px-2.5 text-xs text-gray-400 hover:text-gray-200 hover:bg-gray-800/50 rounded-lg transition-colors"
              >
                {copiedArg ? (
                  <>
                    <Check className="w-3 h-3 mr-1.5" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3 mr-1.5" />
                    Copy
                  </>
                )}
              </Button>
            </div>
            <div className="prose prose-invert prose-xs max-w-none 
              prose-pre:text-[11px] prose-pre:leading-relaxed
              prose-pre:bg-gray-950/80 prose-pre:border prose-pre:border-gray-700/50 prose-pre:rounded-lg prose-pre:shadow-inner
              prose-code:text-[11px] prose-code:bg-gray-800 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                rehypePlugins={[rehypeHighlight]}
              >
                {formatJson(toolCall.arguments)}
              </ReactMarkdown>
            </div>
          </div>

          {/* Result */}
          {toolCall.result !== undefined && (
            <div>
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-semibold text-gray-300 uppercase tracking-wide">Result</p>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => copyToClipboard(typeof toolCall.result === 'string' ? toolCall.result : JSON.stringify(toolCall.result, null, 2), 'result')}
                  className="h-7 px-2.5 text-xs text-gray-400 hover:text-gray-200 hover:bg-gray-800/50 rounded-lg transition-colors"
                >
                  {copiedResult ? (
                    <>
                      <Check className="w-3 h-3 mr-1.5" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3 mr-1.5" />
                      Copy
                    </>
                  )}
                </Button>
              </div>
              <div className="prose prose-invert prose-sm max-w-none max-h-[400px] overflow-y-auto
                prose-p:text-xs prose-p:leading-relaxed prose-p:text-gray-300
                prose-headings:text-sm prose-headings:text-white prose-headings:font-semibold prose-headings:mb-2
                prose-pre:text-[11px] prose-pre:leading-relaxed
                prose-pre:bg-gray-950/80 prose-pre:border prose-pre:border-gray-700/50 prose-pre:rounded-lg prose-pre:shadow-inner
                prose-code:text-[11px] prose-code:bg-gray-800 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded
                prose-ul:text-xs prose-ol:text-xs prose-li:text-gray-300
                prose-a:text-blue-400 prose-a:no-underline hover:prose-a:text-blue-300
                prose-strong:text-white prose-strong:text-xs
                scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-gray-900">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  rehypePlugins={[rehypeHighlight]}
                >
                  {formatResult(toolCall.result)}
                </ReactMarkdown>
              </div>
            </div>
          )}

          {/* Error */}
          {toolCall.error && (
            <div>
              <p className="text-xs font-medium text-red-400 mb-2">Error:</p>
              <div className="bg-red-900/20 border border-red-500/30 rounded p-2 text-xs text-red-300">
                {toolCall.error}
              </div>
            </div>
          )}

          {/* Metadata */}
          <div className="text-xs text-gray-500 pt-2 border-t border-gray-700/50">
            <div className="flex items-center justify-between">
              <span>Call ID: {toolCall.id}</span>
              <span>{new Date(toolCall.timestamp).toLocaleTimeString()}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
