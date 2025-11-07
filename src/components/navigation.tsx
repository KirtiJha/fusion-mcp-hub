"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Menu,
  X,
  Home,
  Wrench,
  Sparkles,
  LogOut,
  LogIn,
  Shield,
  Users,
  ChevronDown,
  Settings,
  Terminal,
  Play,
  Network,
} from "lucide-react";
import { Logo } from "@/components/Logo";
import { WorkspaceSelector } from "@/components/workspace";
import { useWorkspaceContext } from "@/contexts/WorkspaceContext";
import { signOutFormAction } from "@/app/actions/auth";

function UserMenu() {
  const { data: session, status } = useSession();

  if (status === "loading") {
    return (
      <div className="flex items-center space-x-2">
        <div className="w-8 h-8 bg-gradient-to-br from-slate-700 to-slate-800 rounded-full animate-pulse"></div>
      </div>
    );
  }

  if (!session) {
    return (
      <Link href="/login">
        <Button
          variant="default"
          size="sm"
          className="bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white shadow-lg shadow-blue-500/20 transition-all duration-200"
        >
          <LogIn className="w-4 h-4 mr-2" />
          <span>Sign In</span>
        </Button>
      </Link>
    );
  }

  const initials =
    session.user?.name
      ?.split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) ||
    session.user?.email?.[0].toUpperCase() ||
    "U";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="flex items-center space-x-2 hover:bg-slate-800/60 transition-colors duration-200"
        >
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-xs font-semibold shadow-md">
            {initials}
          </div>
          <span className="hidden lg:inline text-sm font-medium text-slate-200">
            {session.user?.name?.split(" ")[0] ||
              session.user?.email?.split("@")[0]}
          </span>
          <ChevronDown className="w-4 h-4 text-slate-400" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="w-56 bg-slate-900/95 backdrop-blur-xl border-slate-700"
      >
        <DropdownMenuLabel className="text-slate-300">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium leading-none">
              {session.user?.name || "User"}
            </p>
            <p className="text-xs leading-none text-slate-500">
              {session.user?.email}
            </p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator className="bg-slate-700" />
        <DropdownMenuItem asChild>
          <Link
            href="/settings"
            className="flex items-center cursor-pointer text-slate-300 hover:text-white hover:bg-slate-800/60"
          >
            <Settings className="w-4 h-4 mr-2" />
            <span>Settings</span>
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator className="bg-slate-700" />
        <DropdownMenuItem
          className="text-red-400 hover:text-red-300 hover:bg-red-950/30 cursor-pointer"
          onSelect={async (e) => {
            e.preventDefault();
            await signOutFormAction();
          }}
        >
          <LogOut className="w-4 h-4 mr-2" />
          <span>Sign Out</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function Navigation() {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();
  const { data: session } = useSession();
  const { currentWorkspace, switchWorkspace } = useWorkspaceContext();

  const isActive = (path: string) => pathname === path;
  const isAdmin = session?.user?.role === "admin";
  const isLoggedIn = !!session;

  const navLinks = [
    { href: "/", label: "Home", icon: Home, show: true },
    { href: "/playground", label: "Playground", icon: Play, show: isLoggedIn },
    { href: "/composition", label: "Composition", icon: Sparkles, show: isLoggedIn },
    {
      href: "/custom-server",
      label: "Custom Server",
      icon: Wrench,
      show: isLoggedIn,
    },
    { href: "/cli", label: "CLI", icon: Terminal, show: isLoggedIn },
    { href: "/docs/proxy", label: "Proxy", icon: Network, show: isLoggedIn },
  ];

  return (
    <nav className="sticky top-0 z-50 border-b border-slate-800/50 backdrop-blur-xl bg-slate-950/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand */}
          <Link
            href="/"
            className="flex items-center space-x-3 group flex-shrink-0"
          >
            <Logo
              size="md"
              animated={false}
              className="transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3"
            />
            <div className="hidden sm:flex flex-col">
              <span className="text-xl font-black tracking-tight leading-none">
                <span className="text-white">Fu</span>
                <span className="text-gradient">sion</span>
              </span>
              <span className="text-[10px] font-medium text-blue-400 tracking-wider">
                MCP Hub
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-3 flex-1 justify-end">
            {/* Main Nav Links */}
            <div className="flex items-center space-x-1 ml-6">
              {navLinks.map((link) =>
                link.show ? (
                  <Link key={link.href} href={link.href}>
                    <Button
                      variant={isActive(link.href) ? "default" : "ghost"}
                      size="sm"
                      className={`
                        flex items-center space-x-2 transition-all duration-200
                        ${
                          isActive(link.href)
                            ? "bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-lg shadow-blue-500/20"
                            : "text-slate-300 hover:text-white hover:bg-slate-800/60"
                        }
                      `}
                    >
                      <link.icon className="w-4 h-4" />
                      <span className="font-medium">{link.label}</span>
                    </Button>
                  </Link>
                ) : null
              )}
            </div>

            {/* Workspace & Team Section */}
            {session && (
              <>
                <Separator
                  orientation="vertical"
                  className="h-6 bg-slate-700/50 mx-2"
                />
                <div className="flex items-center space-x-2">
                  <WorkspaceSelector
                    value={currentWorkspace?.id}
                    onChange={(workspace) => {
                      switchWorkspace(workspace?.id || null);
                    }}
                  />
                  <Link href="/workspaces" prefetch={true}>
                    <Button
                      variant={isActive("/workspaces") ? "default" : "ghost"}
                      size="sm"
                      className={`
                        transition-all duration-200
                        ${
                          isActive("/workspaces")
                            ? "bg-gradient-to-r from-purple-600 to-purple-500 text-white shadow-lg shadow-purple-500/20"
                            : "text-slate-300 hover:text-white hover:bg-slate-800/60"
                        }
                      `}
                    >
                      <Users className="w-4 h-4" />
                    </Button>
                  </Link>
                </div>
              </>
            )}

            {/* Admin Section */}
            {isAdmin && (
              <>
                <Separator
                  orientation="vertical"
                  className="h-6 bg-slate-700/50 mx-2"
                />
                <Link href="/admin" prefetch={true}>
                  <Button
                    variant={isActive("/admin") ? "default" : "ghost"}
                    size="sm"
                    className={`
                      transition-all duration-200
                      ${
                        isActive("/admin")
                          ? "bg-gradient-to-r from-red-600 to-red-500 text-white shadow-lg shadow-red-500/20"
                          : "text-slate-300 hover:text-white hover:bg-slate-800/60"
                      }
                    `}
                  >
                    <Shield className="w-4 h-4 mr-2" />
                    <span className="font-medium">Admin</span>
                  </Button>
                </Link>
              </>
            )}

            {/* User Menu */}
            <Separator
              orientation="vertical"
              className="h-6 bg-slate-700/50 mx-2"
            />
            <UserMenu />
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsOpen(!isOpen)}
              className="text-white hover:bg-slate-800/60"
            >
              {isOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isOpen && (
          <div className="md:hidden border-t border-slate-800/50 backdrop-blur-xl bg-slate-950/95">
            <div className="px-2 pt-4 pb-4 space-y-2">
              {/* Workspace Selector for Mobile */}
              {session && (
                <div className="mb-4 px-2">
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                    Workspace
                  </p>
                  <WorkspaceSelector
                    value={currentWorkspace?.id}
                    onChange={(workspace) => {
                      switchWorkspace(workspace?.id || null);
                      setIsOpen(false);
                    }}
                  />
                </div>
              )}

              {/* Navigation Section */}
              <div className="space-y-1">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-2 mb-2">
                  Navigation
                </p>
                {navLinks.map((link) =>
                  link.show ? (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setIsOpen(false)}
                    >
                      <Button
                        variant={isActive(link.href) ? "default" : "ghost"}
                        className={`
                          w-full justify-start transition-all duration-200
                          ${
                            isActive(link.href)
                              ? "bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-lg shadow-blue-500/20"
                              : "text-slate-300 hover:text-white hover:bg-slate-800/60"
                          }
                        `}
                      >
                        <link.icon className="w-4 h-4 mr-3" />
                        <span className="font-medium">{link.label}</span>
                      </Button>
                    </Link>
                  ) : null
                )}
              </div>

              {/* Team Section */}
              {session && (
                <div className="space-y-1 pt-2">
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-2 mb-2">
                    Team
                  </p>
                  <Link href="/workspaces" onClick={() => setIsOpen(false)}>
                    <Button
                      variant={isActive("/workspaces") ? "default" : "ghost"}
                      className={`
                        w-full justify-start transition-all duration-200
                        ${
                          isActive("/workspaces")
                            ? "bg-gradient-to-r from-purple-600 to-purple-500 text-white shadow-lg shadow-purple-500/20"
                            : "text-slate-300 hover:text-white hover:bg-slate-800/60"
                        }
                      `}
                    >
                      <Users className="w-4 h-4 mr-3" />
                      <span className="font-medium">Workspaces</span>
                    </Button>
                  </Link>
                </div>
              )}

              {/* Admin Section */}
              {isAdmin && (
                <div className="space-y-1 pt-2">
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-2 mb-2">
                    Admin
                  </p>
                  <Link href="/admin" onClick={() => setIsOpen(false)}>
                    <Button
                      variant={isActive("/admin") ? "default" : "ghost"}
                      className={`
                        w-full justify-start transition-all duration-200
                        ${
                          isActive("/admin")
                            ? "bg-gradient-to-r from-red-600 to-red-500 text-white shadow-lg shadow-red-500/20"
                            : "text-slate-300 hover:text-white hover:bg-slate-800/60"
                        }
                      `}
                    >
                      <Shield className="w-4 h-4 mr-3" />
                      <span className="font-medium">Admin Panel</span>
                    </Button>
                  </Link>
                </div>
              )}

              {/* User Section */}
              <Separator className="my-4 bg-slate-700/50" />
              {session ? (
                <div className="space-y-2">
                  <div className="px-3 py-2 rounded-lg bg-slate-800/40 border border-slate-700/50">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-sm font-semibold shadow-md">
                        {session.user?.name
                          ?.split(" ")
                          .map((n) => n[0])
                          .join("")
                          .toUpperCase()
                          .slice(0, 2) || "U"}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-white truncate">
                          {session.user?.name || "User"}
                        </p>
                        <p className="text-xs text-slate-400 truncate">
                          {session.user?.email}
                        </p>
                      </div>
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full justify-start border-red-600/50 text-red-400 hover:bg-red-950/30 hover:border-red-500 hover:text-red-300 transition-all duration-200"
                    onClick={async () => {
                      await signOutFormAction();
                    }}
                  >
                    <LogOut className="w-4 h-4 mr-3" />
                    <span className="font-medium">Sign Out</span>
                  </Button>
                </div>
              ) : (
                <Link href="/login" onClick={() => setIsOpen(false)}>
                  <Button
                    variant="default"
                    className="w-full justify-start bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white shadow-lg shadow-blue-500/20 transition-all duration-200"
                  >
                    <LogIn className="w-4 h-4 mr-3" />
                    <span className="font-medium">Sign In</span>
                  </Button>
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
