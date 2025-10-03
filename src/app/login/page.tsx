"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Sparkles,
  Github,
  Shield,
  Zap,
  Lock,
  ArrowRight,
  Bot,
  Settings,
  Users,
} from "lucide-react";
import { signIn } from "next-auth/react";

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
    <motion.div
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
    </motion.div>
  );
};

const SignInButton: React.FC<{
  provider: "github" | "ibmw3id";
  icon: React.ReactNode;
  label: string;
  description: string;
}> = ({ provider, icon, label, description }) => {
  const handleSignIn = () => {
    signIn(provider, { callbackUrl: "/" });
  };

  return (
    <motion.button
      className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6 rounded-xl shadow-2xl hover:shadow-blue-500/25 transition-all duration-300 group"
      onClick={handleSignIn}
      whileHover={{ scale: 1.02, y: -2 }}
      whileTap={{ scale: 0.98 }}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="p-3 bg-white/10 rounded-lg group-hover:bg-white/20 transition-colors">
            {icon}
          </div>
          <div className="text-left">
            <h3 className="text-lg font-semibold">{label}</h3>
            <p className="text-sm text-blue-100 opacity-90">{description}</p>
          </div>
        </div>
        <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
      </div>
    </motion.button>
  );
};

export default function LoginPage() {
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
      title: "Custom Server Management",
      description:
        "Create, configure, and manage your own MCP servers with ease",
    },
    {
      icon: <Users className="w-6 h-6 text-green-400" />,
      title: "Community Servers",
      description:
        "Discover and contribute to a growing library of community-built servers",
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
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="space-y-8"
          >
            {/* Logo and Title */}
            <div className="text-center lg:text-left">
              <motion.div
                className="flex items-center justify-center lg:justify-start space-x-3 mb-6"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
              >
                <Sparkles className="w-10 h-10 text-blue-400" />
                <h1 className="text-4xl lg:text-5xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-500">
                  Fusion MCP Hub
                </h1>
              </motion.div>

              <motion.p
                className="text-lg text-gray-300 mb-8 max-w-lg mx-auto lg:mx-0"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7 }}
              >
                Your gateway to AI-powered MCP servers. Streamline development
                workflows with intelligent automation tools and enterprise-grade
                security.
              </motion.p>

              {/* Typewriter Animation */}
              <div className="relative mb-8 w-full max-w-md mx-auto lg:mx-0">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-violet-500/10 blur-xl rounded-3xl" />
                <div className="backdrop-blur-md bg-black/30 rounded-xl border border-gray-800/50 shadow-2xl">
                  <TypewriterText phrases={phrases} />
                </div>
              </div>
            </div>

            {/* Features */}
            <div className="space-y-4">
              {features.map((feature, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + index * 0.1 }}
                  className="flex items-start space-x-4 p-4 rounded-lg bg-gray-900/30 border border-gray-800/50 backdrop-blur-sm"
                >
                  <div className="flex-shrink-0 p-2 bg-gray-800/50 rounded-lg">
                    {feature.icon}
                  </div>
                  <div>
                    <h3 className="font-semibold text-white mb-1">
                      {feature.title}
                    </h3>
                    <p className="text-sm text-gray-400">
                      {feature.description}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Right Side - Login Form */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="max-w-md mx-auto w-full"
          >
            <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-800/50 p-8 shadow-2xl">
              {/* Login Header */}
              <div className="text-center mb-8">
                <div className="flex items-center justify-center space-x-2 mb-4">
                  <Shield className="w-8 h-8 text-green-400" />
                  <Lock className="w-6 h-6 text-blue-400" />
                </div>
                <h2 className="text-2xl font-bold text-white mb-2">
                  Secure Login
                </h2>
                <p className="text-gray-400">
                  Access your MCP Hub dashboard with enterprise authentication
                </p>
              </div>

              {/* Login Buttons */}
              <div className="space-y-4">
                <SignInButton
                  provider="github"
                  icon={<Github className="w-6 h-6" />}
                  label="Continue with IBM GitHub"
                  description="Enterprise GitHub authentication"
                />

                <SignInButton
                  provider="ibmw3id"
                  icon={<Zap className="w-6 h-6" />}
                  label="Continue with IBM W3ID"
                  description="IBM W3 Single Sign-On"
                />
              </div>

              {/* Security Notice */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1 }}
                className="mt-6 p-4 bg-gray-800/30 rounded-lg border border-gray-700/50"
              >
                <div className="flex items-center space-x-2 text-sm text-gray-300">
                  <Shield className="w-4 h-4 text-green-400 flex-shrink-0" />
                  <span>
                    Your authentication is secured with enterprise-grade
                    encryption and IBM identity verification.
                  </span>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
