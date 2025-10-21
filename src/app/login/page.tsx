"use client";

import React, { useState, useEffect } from "react";
import { MotionDiv, MotionP, MotionButton, MotionH2, MotionForm } from "@/lib/motion";
import {
  Github,
  Shield,
  Lock,
  ArrowRight,
  Bot,
  Settings,
  Code,
  Workflow,
  Sparkles,
  Mail,
} from "lucide-react";
import { FcGoogle } from "react-icons/fc";
import { signIn } from "next-auth/react";
import { Logo } from "@/components/Logo";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

interface TypewriterTextProps {
  phrases: string[];
}

const TypewriterText: React.FC<TypewriterTextProps> = ({ phrases }) => {
  const [currentPhrase, setCurrentPhrase] = useState(0);
  const [text, setText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    let timeout: NodeJS.Timeout;

    const typeText = () => {
      const current = phrases[currentPhrase];
      if (!isDeleting) {
        if (text.length < current.length) {
          timeout = setTimeout(() => {
            setText(current.substring(0, text.length + 1));
          }, 50);
        } else {
          timeout = setTimeout(() => setIsDeleting(true), 2000);
        }
      } else {
        if (text.length > 0) {
          timeout = setTimeout(() => {
            setText(current.substring(0, text.length - 1));
          }, 30);
        } else {
          setIsDeleting(false);
          setCurrentPhrase((prev) => (prev + 1) % phrases.length);
        }
      }
    };

    typeText();
    return () => clearTimeout(timeout);
  }, [text, isDeleting, currentPhrase, phrases]);

  return (
    <MotionDiv
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="w-full px-4 py-6"
    >
      <div className="relative">
        {/* Background glow effect */}
        <div className="absolute -inset-2 bg-gradient-to-r from-blue-600/20 via-violet-600/20 to-purple-600/20 blur-xl rounded-lg" />

        {/* Text container */}
        <div className="relative p-2">
          <span className="text-2xl md:text-3xl font-bold inline-block w-full text-center">
            {/* Gradient background for text */}
            <span className="bg-gradient-to-r from-blue-400 via-violet-400 to-purple-400 text-transparent bg-clip-text">
              {text}
            </span>
            {/* Animated cursor */}
            <span className="animate-pulse ml-1 font-light text-blue-400">
              _
            </span>
          </span>
        </div>
      </div>
    </MotionDiv>
  );
};

const SignInButton: React.FC<{
  provider: "github" | "ibmw3id" | "google" | "credentials";
  icon: React.ReactNode;
  label: string;
  description: string;
  variant?: "primary" | "secondary";
  onClick?: () => void;
}> = ({ provider, icon, label, description, variant = "primary", onClick }) => {
  const handleSignIn = () => {
    if (onClick) {
      onClick();
    } else {
      signIn(provider, { callbackUrl: "/" });
    }
  };

  const gradientClass =
    variant === "primary"
      ? "bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
      : "bg-gray-800/70 hover:bg-gray-800";

  return (
    <MotionButton
      className={`w-full ${gradientClass} text-white p-5 rounded-xl shadow-2xl transition-all duration-300 group border border-gray-700/30`}
      onClick={handleSignIn}
      whileHover={{ scale: 1.02, y: -2 }}
      whileTap={{ scale: 0.98 }}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="p-2.5 bg-white/10 rounded-lg group-hover:bg-white/20 transition-colors flex items-center justify-center">
            {icon}
          </div>
          <div className="text-left">
            <h3 className="text-base font-semibold">{label}</h3>
            <p className="text-xs text-gray-200 opacity-90">{description}</p>
          </div>
        </div>
        <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
      </div>
    </MotionButton>
  );
};

export default function LoginPage() {
  const [showEmailLogin, setShowEmailLogin] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [credentials, setCredentials] = useState({
    email: "",
    password: "",
  });

  const phrases = [
    "MCP Server Hub",
    "Enterprise Integration",
    "AI-Powered Tools",
    "Secure Authentication",
    "Developer Productivity",
    "Model Context Protocol",
    "Custom Servers",
    "GitHub Integration",
  ];

  const features = [
    {
      icon: <Bot className="w-6 h-6 text-blue-400" />,
      title: "AI-Powered MCP Servers",
      description:
        "Access intelligent model context protocol servers for enhanced development workflows",
    },
    {
      icon: <Settings className="w-6 h-6 text-purple-400" />,
      title: "Custom Server Builder",
      description:
        "Create, configure, and manage your own MCP servers with intuitive tools",
    },
    {
      icon: <Code className="w-6 h-6 text-green-400" />,
      title: "Enterprise Integration",
      description:
        "Seamlessly integrate with GitHub, Salesforce, Milvus, and more enterprise tools",
    },
    {
      icon: <Workflow className="w-6 h-6 text-cyan-400" />,
      title: "Server Composition",
      description:
        "Combine multiple MCP servers into powerful workflow compositions",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-950 text-white flex items-center justify-center relative overflow-hidden">
      {/* Background Effects */}
      <div className="fixed inset-0 bg-gray-950 z-0">
        {/* Gradient Orbs */}
        <div className="absolute top-20 left-20 w-72 h-72 bg-gradient-to-r from-blue-500/30 to-purple-500/30 rounded-full blur-3xl animate-pulse-slow"></div>
        <div className="absolute top-40 right-20 w-96 h-96 bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-full blur-3xl animate-float"></div>
        <div className="absolute bottom-20 left-1/3 w-64 h-64 bg-gradient-to-r from-cyan-500/25 to-blue-500/25 rounded-full blur-3xl animate-pulse-slow [animation-delay:2s]"></div>

        {/* Grid Pattern */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.05)_1px,transparent_1px)] bg-[size:50px_50px] [mask-image:radial-gradient(ellipse_80%_80%_at_50%_50%,black,transparent)]"></div>

        {/* Floating Particles */}
        <div className="absolute inset-0">
          <div className="absolute top-[20%] left-[15%] w-1 h-1 bg-white/30 rounded-full animate-pulse"></div>
          <div className="absolute top-[40%] right-[20%] w-1 h-1 bg-blue-400/40 rounded-full animate-pulse [animation-delay:1s]"></div>
          <div className="absolute bottom-[30%] left-[25%] w-1 h-1 bg-purple-400/40 rounded-full animate-pulse [animation-delay:2s]"></div>
          <div className="absolute bottom-[20%] right-[30%] w-1 h-1 bg-cyan-400/40 rounded-full animate-pulse [animation-delay:0.5s]"></div>
        </div>
      </div>

      {/* Main Content */}
      <div className="relative z-10 w-full max-w-6xl mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Side - Branding and Features */}
          <MotionDiv
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="space-y-8"
          >
            {/* Logo and Title */}
            <div className="text-center lg:text-left">
              <MotionDiv
                className="flex items-center justify-center lg:justify-start space-x-3 mb-6"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
              >
                <Logo size="lg" animated={true} />
                <h1 className="text-4xl lg:text-5xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-500">
                  Fusion MCP Hub
                </h1>
              </MotionDiv>

              <MotionP
                className="text-lg text-gray-300 mb-8 max-w-lg mx-auto lg:mx-0 leading-relaxed"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7 }}
              >
                Your gateway to{" "}
                <span className="text-blue-400 font-semibold">
                  AI-powered MCP servers
                </span>
                . Streamline development workflows with intelligent automation
                tools and{" "}
                <span className="text-purple-400 font-semibold">
                  enterprise-grade security
                </span>
                .
              </MotionP>

              {/* Typewriter Animation */}
              <MotionDiv
                className="relative mb-8 w-full max-w-md mx-auto lg:mx-0"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3, type: "spring", stiffness: 100 }}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-violet-500/10 blur-xl rounded-3xl animate-pulse-slow" />
                <div className="backdrop-blur-md bg-black/40 rounded-xl border border-gray-800/50 shadow-2xl hover:shadow-blue-500/10 transition-shadow duration-500">
                  <TypewriterText phrases={phrases} />
                </div>
              </MotionDiv>
            </div>

            {/* Features */}
            <div className="space-y-4">
              {features.map((feature, index) => (
                <MotionDiv
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{
                    delay: 0.3 + index * 0.15,
                    type: "spring",
                    stiffness: 100,
                  }}
                  whileHover={{ x: 5, scale: 1.02 }}
                  className="group flex items-start space-x-4 p-5 rounded-xl bg-gradient-to-br from-gray-900/50 to-gray-900/30 border border-gray-800/50 backdrop-blur-sm hover:border-gray-700 transition-all duration-300 cursor-pointer relative overflow-hidden"
                >
                  {/* Hover gradient effect */}
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-500/0 via-purple-500/0 to-pink-500/0 group-hover:from-blue-500/5 group-hover:via-purple-500/5 group-hover:to-pink-500/5 transition-all duration-500"></div>

                  <MotionDiv
                    className="flex-shrink-0 p-3 bg-gray-800/70 rounded-xl group-hover:bg-gray-800/90 transition-colors relative z-10"
                    whileHover={{ rotate: [0, -10, 10, 0], scale: 1.1 }}
                    transition={{ duration: 0.5 }}
                  >
                    {feature.icon}
                  </MotionDiv>
                  <div className="relative z-10">
                    <h3 className="font-semibold text-white mb-1 group-hover:text-blue-300 transition-colors">
                      {feature.title}
                    </h3>
                    <p className="text-sm text-gray-400 group-hover:text-gray-300 transition-colors">
                      {feature.description}
                    </p>
                  </div>
                </MotionDiv>
              ))}
            </div>
          </MotionDiv>

          {/* Right Side - Login Form */}
          <MotionDiv
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="max-w-md mx-auto w-full"
          >
            <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-800/50 p-8 shadow-2xl relative overflow-hidden">
              {/* Animated background gradient */}
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 via-purple-500/5 to-pink-500/5 animate-gradient"></div>

              {/* Login Header */}
              <div className="text-center mb-8 relative z-10">
                <MotionDiv
                  className="flex items-center justify-center space-x-2 mb-4"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 200, delay: 0.3 }}
                >
                  <div className="p-3 bg-gradient-to-br from-green-500/20 to-emerald-500/20 rounded-xl">
                    <Shield className="w-8 h-8 text-green-400" />
                  </div>
                  <div className="p-3 bg-gradient-to-br from-blue-500/20 to-cyan-500/20 rounded-xl">
                    <Lock className="w-6 h-6 text-blue-400" />
                  </div>
                </MotionDiv>
                <MotionH2
                  className="text-3xl font-bold text-white mb-3"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                >
                  Welcome Back
                </MotionH2>
                <MotionP
                  className="text-gray-400 text-sm"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 }}
                >
                  Sign in to access your MCP Hub dashboard and start building
                </MotionP>
              </div>

              {/* Login Buttons */}
              <div className="space-y-3 relative z-10">
                {!showEmailLogin ? (
                  <>
                    {/* OAuth Providers */}
                    <MotionDiv
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.6 }}
                    >
                      <SignInButton
                        provider="github"
                        icon={<Github className="w-6 h-6" />}
                        label="Continue with IBM GitHub"
                        description="Enterprise GitHub authentication"
                        variant="primary"
                      />
                    </MotionDiv>

                    <MotionDiv
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.65 }}
                    >
                      <SignInButton
                        provider="ibmw3id"
                        icon={
                          <div className="w-6 h-6 font-bold text-blue-400 flex items-center justify-center">
                            IBM
                          </div>
                        }
                        label="Continue with IBM W3ID"
                        description="IBM W3 SSO authentication"
                        variant="secondary"
                      />
                    </MotionDiv>

                    <MotionDiv
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.7 }}
                    >
                      <SignInButton
                        provider="google"
                        icon={<FcGoogle className="w-6 h-6" />}
                        label="Continue with Google"
                        description="Google OAuth authentication"
                        variant="secondary"
                      />
                    </MotionDiv>

                    {/* Divider */}
                    <MotionDiv
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.75 }}
                      className="relative py-3"
                    >
                      <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-gray-700"></div>
                      </div>
                      <div className="relative flex justify-center text-xs">
                        <span className="px-2 bg-gray-900/50 text-gray-400">
                          OR
                        </span>
                      </div>
                    </MotionDiv>

                    {/* Email/Password Button */}
                    <MotionDiv
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.8 }}
                    >
                      <SignInButton
                        provider="credentials"
                        icon={<Mail className="w-6 h-6" />}
                        label="Sign in with Email"
                        description="Use your email and password"
                        variant="secondary"
                        onClick={() => setShowEmailLogin(true)}
                      />
                    </MotionDiv>
                  </>
                ) : (
                  /* Email/Password Form */
                  <MotionForm
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    onSubmit={async (e: React.FormEvent) => {
                      e.preventDefault();
                      setIsLoading(true);
                      try {
                        const result = await signIn("credentials", {
                          email: credentials.email,
                          password: credentials.password,
                          redirect: false,
                        });

                        if (result?.error) {
                          toast.error("Invalid email or password");
                        } else {
                          window.location.href = "/";
                        }
                      } catch (error) {
                        console.error("Login error:", error);
                        toast.error("An error occurred during login");
                      } finally {
                        setIsLoading(false);
                      }
                    }}
                    className="space-y-4"
                  >
                    <div>
                      <Label
                        htmlFor="email"
                        className="text-gray-300 mb-2 block"
                      >
                        Email Address
                      </Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <Input
                          id="email"
                          type="email"
                          required
                          value={credentials.email}
                          onChange={(e) =>
                            setCredentials({
                              ...credentials,
                              email: e.target.value,
                            })
                          }
                          className="pl-11 bg-gray-800/50 border-gray-700 focus:border-blue-500 text-white"
                          placeholder="you@example.com"
                        />
                      </div>
                    </div>

                    <div>
                      <Label
                        htmlFor="password"
                        className="text-gray-300 mb-2 block"
                      >
                        Password
                      </Label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <Input
                          id="password"
                          type="password"
                          required
                          value={credentials.password}
                          onChange={(e) =>
                            setCredentials({
                              ...credentials,
                              password: e.target.value,
                            })
                          }
                          className="pl-11 bg-gray-800/50 border-gray-700 focus:border-blue-500 text-white"
                          placeholder="••••••••"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isLoading}
                      className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white p-4 rounded-xl font-semibold transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isLoading ? "Signing in..." : "Sign In"}
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowEmailLogin(false)}
                      className="w-full text-gray-400 hover:text-gray-300 text-sm transition-colors"
                    >
                      ← Back to other options
                    </button>
                  </MotionForm>
                )}
              </div>

              {/* Registration Link */}
              {!showEmailLogin && (
                <MotionDiv
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.85 }}
                  className="mt-4 text-center relative z-10"
                >
                  <p className="text-sm text-gray-400">
                    Don&apos;t have an account?{" "}
                    <Link
                      href="/auth/register"
                      className="text-blue-400 hover:text-blue-300 font-semibold"
                    >
                      Register
                    </Link>
                  </p>
                </MotionDiv>
              )}

              {/* Security Notice */}
              <MotionDiv
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8 }}
                className="mt-6 p-4 bg-gray-800/30 rounded-lg border border-gray-700/50 relative z-10"
              >
                <div className="flex items-start space-x-3 text-sm text-gray-300">
                  <Shield className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-white mb-1">
                      Enterprise Security
                    </p>
                    <p className="text-xs text-gray-400">
                      Your authentication is secured with enterprise-grade
                      encryption and IBM identity verification.
                    </p>
                  </div>
                </div>
              </MotionDiv>

              {/* Additional Info */}
              <MotionDiv
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1 }}
                className="mt-6 text-center relative z-10"
              >
                <div className="flex items-center justify-center space-x-2 text-xs text-gray-500">
                  <Sparkles className="w-3 h-3" />
                  <span>Powered by Model Context Protocol</span>
                  <Sparkles className="w-3 h-3" />
                </div>
              </MotionDiv>
            </div>
          </MotionDiv>
        </div>
      </div>
    </div>
  );
}
