"use client";

import {
  Github,
  ExternalLink,
  Mail,
  Globe,
  Code,
  Database,
  Bot,
  Heart,
  ArrowUp,
} from "lucide-react";
import { Logo } from "@/components/Logo";
import { MotionDiv, MotionButton } from "@/lib/motion";

export function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const footerLinks = {
    product: [
      { name: "MCP Servers", href: "/servers" },
      { name: "Documentation", href: "/docs" },
      { name: "Custom Server Builder", href: "/custom-server" },
      { name: "Server Composition", href: "/composition" },
    ],
    resources: [
      {
        name: "GitHub",
        href: "https://github.com/ibm/fusion-mcp-hub",
        icon: Github,
        external: true,
      },
      { name: "About Us", href: "/about", icon: Globe },
      { name: "Support", href: "/support", icon: Mail },
      { name: "Documentation", href: "/docs", icon: Code },
    ],
    technologies: [
      {
        name: "Salesforce",
        href: "https://www.salesforce.com",
        external: true,
      },
      {
        name: "Model Context Protocol",
        href: "https://modelcontextprotocol.io",
        external: true,
      },
      {
        name: "IBM Carbon Design",
        href: "https://carbondesignsystem.com",
        external: true,
      },
      { name: "Milvus Vector DB", href: "https://milvus.io", external: true },
    ],
  };

  return (
    <footer className="relative overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 to-slate-800/20 backdrop-blur-xl" />

      <div className="relative">
        {/* Main footer content */}
        <div className="max-w-6xl mx-auto px-4 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-6">
            {/* Brand section */}
            <div className="lg:col-span-1">
              <MotionDiv
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                viewport={{ once: true }}
                className="space-y-4"
              >
                <div className="flex items-center space-x-3">
                  <Logo size="sm" animated={false} />
                  <div>
                    <h3 className="text-lg font-bold text-white">
                      <span className="text-white">Fu</span>
                      <span className="text-gradient">sion</span>
                    </h3>
                    <p className="text-xs text-blue-300">MCP Hub</p>
                  </div>
                </div>
                <p className="text-sm text-gray-400 leading-relaxed">
                  Your comprehensive hub for Model Context Protocol servers.
                </p>
                <div className="flex space-x-3">
                  {[
                    { icon: Code, color: "text-blue-400" },
                    { icon: Database, color: "text-green-400" },
                    { icon: Bot, color: "text-purple-400" },
                  ].map((item, index) => (
                    <MotionDiv
                      key={index}
                      whileHover={{ scale: 1.1, rotate: 5 }}
                      className={`w-8 h-8 rounded-lg bg-gradient-to-br from-slate-700/40 to-slate-800/40 backdrop-blur-sm shadow-lg flex items-center justify-center cursor-pointer ${item.color}`}
                    >
                      <item.icon className="w-4 h-4" />
                    </MotionDiv>
                  ))}
                </div>
              </MotionDiv>
            </div>

            {/* Links sections */}
            <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Product links */}
              <MotionDiv
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
                viewport={{ once: true }}
              >
                <h4 className="text-sm font-semibold text-white mb-4">
                  Product
                </h4>
                <ul className="space-y-2">
                  {footerLinks.product.map((link, index) => (
                    <li key={index}>
                      <a
                        href={link.href}
                        className="text-sm text-gray-400 hover:text-white transition-colors duration-200 flex items-center group"
                      >
                        {link.name}
                      </a>
                    </li>
                  ))}
                </ul>
              </MotionDiv>

              {/* Resources links */}
              <MotionDiv
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                viewport={{ once: true }}
              >
                <h4 className="text-sm font-semibold text-white mb-4">
                  Resources
                </h4>
                <ul className="space-y-2">
                  {footerLinks.resources.map((link, index) => (
                    <li key={index}>
                      <a
                        href={link.href}
                        target={link.external ? "_blank" : undefined}
                        rel={link.external ? "noopener noreferrer" : undefined}
                        className="text-sm text-gray-400 hover:text-white transition-colors duration-200 flex items-center group"
                      >
                        {link.icon && <link.icon className="w-3 h-3 mr-2" />}
                        {link.name}
                        {link.external && (
                          <ExternalLink className="w-3 h-3 ml-1 opacity-0 group-hover:opacity-100 transition-opacity" />
                        )}
                      </a>
                    </li>
                  ))}
                </ul>
              </MotionDiv>

              {/* Technologies links */}
              <MotionDiv
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.3 }}
                viewport={{ once: true }}
              >
                <h4 className="text-sm font-semibold text-white mb-4">
                  Technologies
                </h4>
                <ul className="space-y-2">
                  {footerLinks.technologies.map((link, index) => (
                    <li key={index}>
                      <a
                        href={link.href}
                        target={link.external ? "_blank" : undefined}
                        rel={link.external ? "noopener noreferrer" : undefined}
                        className="text-sm text-gray-400 hover:text-white transition-colors duration-200 flex items-center group"
                      >
                        {link.name}
                        {link.external && (
                          <ExternalLink className="w-3 h-3 ml-1 opacity-0 group-hover:opacity-100 transition-opacity" />
                        )}
                      </a>
                    </li>
                  ))}
                </ul>
              </MotionDiv>
            </div>
          </div>

          {/* Separator */}
          <div className="border-t border-slate-700/30 pt-4">
            <div className="flex flex-col md:flex-row justify-between items-center space-y-3 md:space-y-0">
              {/* Copyright */}
              <MotionDiv
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.4 }}
                viewport={{ once: true }}
                className="flex items-center space-x-2 text-sm text-gray-500"
              >
                <span>© 2025 Fusion MCP Hub.</span>
                <span className="flex items-center">
                  Built with <Heart className="w-3 h-3 mx-1 text-red-400" /> for
                  developers.
                </span>
              </MotionDiv>

              {/* Scroll to top button */}
              <MotionButton
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.5 }}
                viewport={{ once: true }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={scrollToTop}
                className="bg-gradient-to-r from-slate-800/60 to-slate-700/60 hover:from-slate-700/80 hover:to-slate-600/80 backdrop-blur-sm shadow-lg rounded-lg px-3 py-2 text-gray-400 hover:text-white transition-all duration-200 flex items-center space-x-2"
              >
                <ArrowUp className="w-4 h-4" />
                <span className="text-sm">Back to top</span>
              </MotionButton>
            </div>
          </div>
        </div>

        {/* Decorative elements */}
        <div className="absolute top-0 left-1/4 w-px h-full bg-gradient-to-b from-transparent via-white/10 to-transparent opacity-50" />
        <div className="absolute top-0 right-1/4 w-px h-full bg-gradient-to-b from-transparent via-white/10 to-transparent opacity-50" />
      </div>
    </footer>
  );
}
