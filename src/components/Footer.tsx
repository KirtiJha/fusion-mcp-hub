"use client";

import Link from "next/link";
import {
  Github,
  ExternalLink,
  Mail,
  Globe,
  Code,
  Heart,
  ArrowUp,
  ChevronDown,
  Layers,
  BookOpen,
  Wrench,
  Terminal,
} from "lucide-react";
import { Logo } from "@/components/Logo";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

export function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const footerLinks = {
    product: [
      { name: "MCP Servers", href: "/", icon: Layers },
      { name: "Documentation", href: "/docs", icon: BookOpen },
      { name: "Custom Server Builder", href: "/custom-server", icon: Wrench },
      { name: "Server Composition", href: "/composition", icon: Code },
      { name: "CLI Tool", href: "/cli", icon: Terminal },
    ],
    resources: [
      {
        name: "GitHub Repository",
        href: "https://github.com/ibm/fusion-mcp-hub",
        icon: Github,
        external: true,
      },
      { name: "About Us", href: "/about", icon: Globe },
      { name: "Support", href: "/support", icon: Mail },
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
    <footer className="border-t border-slate-800/50 backdrop-blur-xl bg-slate-950/80">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex flex-wrap items-center justify-between py-3 gap-4">
          {/* Left side - Logo and copyright */}
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-2 group">
              <Logo size="sm" animated={false} />
              <div className="flex flex-col">
                <span className="text-sm font-semibold leading-none">
                  <span className="text-white">Fu</span>
                  <span className="text-gradient">sion</span>
                </span>
                <span className="text-[9px] font-medium text-blue-400 tracking-wider mt-0.5">
                  MCP Hub
                </span>
              </div>
            </Link>
            <div className="hidden md:flex items-center text-xs text-slate-500">
              <span>© 2025</span>
              <span className="mx-2">•</span>
              <span className="flex items-center gap-1">
                Built with <Heart className="w-3 h-3 text-red-400" /> for
                developers
              </span>
            </div>
          </div>

          {/* Center - Navigation dropdowns */}
          <div className="flex items-center gap-2">
            {/* Product Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-slate-400 hover:text-white hover:bg-slate-800/60 h-8 text-xs"
                >
                  Product
                  <ChevronDown className="ml-1 h-3 w-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="center"
                className="w-56 bg-slate-900/95 backdrop-blur-xl border-slate-700"
              >
                <DropdownMenuLabel className="text-slate-400 text-xs">
                  Product
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-slate-700" />
                {footerLinks.product.map((link, index) => (
                  <DropdownMenuItem key={index} asChild>
                    <Link
                      href={link.href}
                      className="flex items-center cursor-pointer text-slate-300 hover:text-white hover:bg-slate-800/60"
                    >
                      <link.icon className="w-4 h-4 mr-2 text-blue-400" />
                      <span className="text-sm">{link.name}</span>
                    </Link>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Resources Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-slate-400 hover:text-white hover:bg-slate-800/60 h-8 text-xs"
                >
                  Resources
                  <ChevronDown className="ml-1 h-3 w-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="center"
                className="w-56 bg-slate-900/95 backdrop-blur-xl border-slate-700"
              >
                <DropdownMenuLabel className="text-slate-400 text-xs">
                  Resources
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-slate-700" />
                {footerLinks.resources.map((link, index) => (
                  <DropdownMenuItem key={index} asChild>
                    <a
                      href={link.href}
                      target={link.external ? "_blank" : undefined}
                      rel={link.external ? "noopener noreferrer" : undefined}
                      className="flex items-center cursor-pointer text-slate-300 hover:text-white hover:bg-slate-800/60"
                    >
                      <link.icon className="w-4 h-4 mr-2 text-green-400" />
                      <span className="text-sm">{link.name}</span>
                      {link.external && (
                        <ExternalLink className="w-3 h-3 ml-auto text-slate-500" />
                      )}
                    </a>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Technologies Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-slate-400 hover:text-white hover:bg-slate-800/60 h-8 text-xs"
                >
                  Technologies
                  <ChevronDown className="ml-1 h-3 w-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="center"
                className="w-64 bg-slate-900/95 backdrop-blur-xl border-slate-700"
              >
                <DropdownMenuLabel className="text-slate-400 text-xs">
                  Powered By
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-slate-700" />
                {footerLinks.technologies.map((link, index) => (
                  <DropdownMenuItem key={index} asChild>
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center cursor-pointer text-slate-300 hover:text-white hover:bg-slate-800/60"
                    >
                      <Code className="w-4 h-4 mr-2 text-purple-400" />
                      <span className="text-sm">{link.name}</span>
                      <ExternalLink className="w-3 h-3 ml-auto text-slate-500" />
                    </a>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Right side - Back to top */}
          <Button
            onClick={scrollToTop}
            variant="ghost"
            size="sm"
            className="text-slate-400 hover:text-white hover:bg-slate-800/60 h-8 text-xs gap-1"
          >
            <ArrowUp className="w-3 h-3" />
            <span className="hidden sm:inline">Top</span>
          </Button>
        </div>

        {/* Mobile copyright */}
        <div className="md:hidden pb-3 text-center text-xs text-slate-500 border-t border-slate-800/30 pt-2">
          © 2025 • Built with <Heart className="inline w-3 h-3 text-red-400" />{" "}
          for developers
        </div>
      </div>
    </footer>
  );
}
