"use client";

import { useState, useRef, useEffect } from "react";
import { usePlayground } from "@/contexts/PlaygroundContext";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, Paperclip, Loader2, User, Bot, X, FileText } from "lucide-react";
import ToolCallDisplay from "./ToolCallDisplay";
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import 'highlight.js/styles/github-dark.css';

export default function ChatInterface() {
  const { messages, isStreaming, sendMessage, clearMessages } = usePlayground();
  const [input, setInput] = useState("");
  const [attachedFiles, setAttachedFiles] = useState<File[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isStreaming) return;

    // TODO: Handle file attachments in the future
    await sendMessage(input);
    setInput("");
    setAttachedFiles([]);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setAttachedFiles((prev) => [...prev, ...files]);
  };

  const removeFile = (index: number) => {
    setAttachedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="relative bg-gray-900/50 backdrop-blur-sm border border-gray-800/50 rounded-2xl flex flex-col min-h-[calc(100vh-180px)] shadow-2xl overflow-hidden">
      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 via-purple-500/5 to-pink-500/5 pointer-events-none" />
      
      {/* Header with message count and clear button */}
      {messages.length > 0 && (
        <div className="relative z-10 border-b border-gray-800/50 px-6 py-3 bg-gray-900/30 backdrop-blur-sm flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-sm text-gray-400">
              {messages.length} message{messages.length !== 1 ? 's' : ''}
            </span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={clearMessages}
            className="text-xs text-gray-400 hover:text-red-400 h-auto py-1.5 px-3 rounded-lg hover:bg-red-500/10 transition-colors"
          >
            Clear chat
          </Button>
        </div>
      )}
      
      {/* Messages Area */}
      <ScrollArea className="flex-1 p-6 relative z-10" ref={scrollRef}>
        {messages.length === 0 ? (
          <div className="h-full flex items-center justify-center">
            <div className="text-center max-w-md">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center mx-auto mb-6 backdrop-blur-sm border border-blue-500/20">
                <Bot className="w-10 h-10 text-blue-400" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-3">
                Start a conversation
              </h3>
              <p className="text-sm text-gray-400 leading-relaxed">
                Add MCP servers and tools from the sidebar, then start chatting
                to test them with AI.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex items-start gap-4 ${
                  message.role === "user"
                    ? "flex-row-reverse"
                    : ""
                }`}
              >
                {/* Avatar */}
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                    message.role === "user" 
                      ? "bg-gradient-to-br from-blue-500 to-blue-600 shadow-lg shadow-blue-500/30" 
                      : "bg-gradient-to-br from-gray-700 to-gray-800 shadow-lg shadow-gray-900/30"
                  }`}
                >
                  {message.role === "user" ? (
                    <User className="w-5 h-5 text-white" />
                  ) : (
                    <Bot className="w-5 h-5 text-white" />
                  )}
                </div>

                {/* Message Content */}
                <div className="flex-1 min-w-0 max-w-[85%]">
                  {/* Tool Calls - Show BEFORE the response */}
                  {message.toolCalls && message.toolCalls.length > 0 && message.role === "assistant" && (
                    <div className="mb-4 space-y-3">
                      {message.toolCalls.map((toolCall) => (
                        <ToolCallDisplay key={toolCall.id} toolCall={toolCall} />
                      ))}
                    </div>
                  )}

                  {/* Message Bubble */}
                  {message.content && (
                    <div>
                      <div
                        className={`rounded-2xl p-5 shadow-lg ${
                          message.role === "user"
                            ? "bg-gradient-to-br from-blue-500/90 to-blue-600/90 text-white backdrop-blur-sm border border-blue-400/20"
                            : "bg-gray-800/80 text-gray-100 backdrop-blur-sm border border-gray-700/50"
                        }`}
                      >
                        <div className="prose prose-invert prose-sm max-w-none 
                          prose-p:leading-relaxed prose-p:my-2
                          prose-headings:font-semibold prose-headings:text-white prose-headings:mb-3
                          prose-code:text-xs prose-code:bg-gray-950/50 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:border prose-code:border-gray-700
                          prose-pre:bg-gray-950/80 prose-pre:border prose-pre:border-gray-700/50 prose-pre:shadow-xl prose-pre:my-4
                          prose-a:text-blue-400 prose-a:no-underline hover:prose-a:text-blue-300
                          prose-strong:text-white prose-strong:font-semibold
                          prose-ul:my-3 prose-ol:my-3 prose-li:my-1
                          prose-blockquote:border-l-blue-500 prose-blockquote:bg-blue-500/5 prose-blockquote:py-2">
                          <ReactMarkdown
                            remarkPlugins={[remarkGfm]}
                            rehypePlugins={[rehypeHighlight]}
                            components={{
                              code({ className, children, ...props }: React.HTMLAttributes<HTMLElement>) {
                                const inline = !className;
                                return inline ? (
                                  <code {...props}>
                                    {children}
                                  </code>
                                ) : (
                                  <code className={className} {...props}>
                                    {children}
                                  </code>
                                );
                              },
                              pre({ children, ...props }: React.HTMLAttributes<HTMLPreElement>) {
                                return (
                                  <pre {...props}>
                                    {children}
                                  </pre>
                                );
                              },
                              a({ children, href, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement>) {
                                return (
                                  <a
                                    href={href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    {...props}
                                  >
                                    {children}
                                  </a>
                                );
                              },
                            }}
                          >
                            {message.content}
                          </ReactMarkdown>
                        </div>
                      </div>
                      
                      <p className="text-xs text-gray-500 mt-2 px-2">
                        {new Date(message.timestamp).toLocaleTimeString()}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {isStreaming && (
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 bg-gradient-to-br from-gray-700 to-gray-800 shadow-lg">
                  <Bot className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1">
                  <div className="bg-gray-800/80 backdrop-blur-sm border border-gray-700/50 rounded-2xl p-5 shadow-lg">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1.5">
                        <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                        <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse delay-150"></div>
                        <div className="w-2 h-2 bg-pink-500 rounded-full animate-pulse delay-300"></div>
                      </div>
                      <span className="text-sm text-gray-400">AI is thinking...</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </ScrollArea>

      {/* Input Area */}
      <div className="border-t border-gray-800/50 p-6 relative z-10 bg-gray-900/30 backdrop-blur-sm">
        {/* Attached Files */}
        {attachedFiles.length > 0 && (
          <div className="mb-4 flex flex-wrap gap-2">
            {attachedFiles.map((file, index) => (
              <div
                key={index}
                className="flex items-center gap-2 bg-gray-800/60 backdrop-blur-sm border border-gray-700/50 rounded-lg px-3 py-2 text-sm shadow-md"
              >
                <FileText className="w-4 h-4 text-blue-400" />
                <span className="text-gray-300">{file.name}</span>
                <button
                  onClick={() => removeFile(index)}
                  className="text-gray-400 hover:text-red-400 transition-colors"
                  aria-label="Remove file"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="flex items-end gap-3">
          <input
            ref={fileInputRef}
            type="file"
            multiple
            className="hidden"
            onChange={handleFileSelect}
            aria-label="Attach files"
          />
          <Button
            variant="outline"
            size="icon"
            className="border-gray-700/50 hover:border-gray-600 bg-gray-800/50 hover:bg-gray-800 h-11 w-11 flex-shrink-0 rounded-xl backdrop-blur-sm transition-all shadow-md hover:shadow-lg"
            disabled={isStreaming}
            onClick={() => fileInputRef.current?.click()}
          >
            <Paperclip className="w-5 h-5 text-gray-400" />
          </Button>

          <div className="flex-1">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder="Type your message..."
              className="bg-gray-800/50 backdrop-blur-sm border-gray-700/50 text-white placeholder:text-gray-500 resize-none min-h-[44px] max-h-[200px] rounded-xl shadow-md focus:shadow-lg transition-all focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20"
              disabled={isStreaming}
            />
          </div>

          <Button
            onClick={handleSend}
            disabled={!input.trim() || isStreaming}
            className="bg-gradient-to-br from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white h-11 w-11 flex-shrink-0 p-0 rounded-xl shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            size="icon"
          >
            {isStreaming ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Send className="w-5 h-5" />
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
