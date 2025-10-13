"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import {
  Menu,
  X,
  Home,
  Wrench,
  Sparkles,
  User,
  LogOut,
  LogIn,
  Shield,
} from "lucide-react";
import { Logo } from "@/components/Logo";
import { signOutFormAction } from "@/app/actions/auth";

function UserMenu() {
  const { data: session, status } = useSession();

  if (status === "loading") {
    return (
      <div className="flex items-center space-x-2">
        <div className="w-8 h-8 bg-gray-700 rounded-full animate-pulse"></div>
      </div>
    );
  }

  if (!session) {
    return (
      <Link href="/login">
        <Button
          variant="outline"
          className="flex items-center space-x-2 border-blue-600 text-blue-400 hover:bg-blue-600 hover:text-white"
        >
          <LogIn className="w-4 h-4" />
          <span>Sign In</span>
        </Button>
      </Link>
    );
  }

  return (
    <div className="flex items-center space-x-3">
      <div className="flex items-center space-x-2 text-sm text-gray-300">
        <User className="w-4 h-4" />
        <span className="hidden lg:inline">
          {session.user?.name || session.user?.email}
        </span>
      </div>
      <form action={signOutFormAction}>
        <Button
          type="submit"
          variant="outline"
          size="sm"
          className="flex items-center space-x-2 border-red-600 text-red-400 hover:bg-red-600 hover:text-white"
        >
          <LogOut className="w-4 h-4" />
          <span className="hidden lg:inline">Sign Out</span>
        </Button>
      </form>
    </div>
  );
}

export function Navigation() {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();
  const { data: session } = useSession();

  const isActive = (path: string) => pathname === path;
  const isAdmin = session?.user?.role === "admin";

  return (
    <nav className="bg-slate-900/95 backdrop-blur-sm border-b border-slate-800 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo and brand */}
          <div className="flex items-center">
            <Link href="/" className="flex items-center space-x-3 group">
              <Logo
                size="md"
                animated={false}
                className="transition-transform duration-300 group-hover:scale-105"
              />
              <div className="flex flex-col">
                <span className="text-xl font-black tracking-tight leading-none">
                  <span className="text-white">Fu</span>
                  <span className="text-gradient">sion</span>
                </span>
                <span className="text-xs font-medium text-blue-300 tracking-wider">
                  MCP Hub
                </span>
              </div>
            </Link>
          </div>

          {/* Desktop navigation */}
          <div className="hidden md:flex items-center space-x-4">
            <Link href="/">
              <Button
                variant={isActive("/") ? "default" : "ghost"}
                className="flex items-center space-x-2"
              >
                <Home className="w-4 h-4" />
                <span>Home</span>
              </Button>
            </Link>

            {/* Community page hidden for now
            <Link href="/community">
              <Button
                variant={isActive("/community") ? "default" : "ghost"}
                className="flex items-center space-x-2"
              >
                <Users className="w-4 h-4" />
                <span>Community</span>
                <Badge variant="secondary" className="ml-1">
                  New
                </Badge>
              </Button>
            </Link>
            */}

            <Link href="/composition">
              <Button
                variant={isActive("/composition") ? "default" : "ghost"}
                className="flex items-center space-x-2"
              >
                <Sparkles className="w-4 h-4" />
                <span>Smart Composition</span>
              </Button>
            </Link>

            <Link href="/custom-server">
              <Button
                variant={isActive("/custom-server") ? "default" : "ghost"}
                className="flex items-center space-x-2"
              >
                <Wrench className="w-4 h-4" />
                <span>Custom Server</span>
              </Button>
            </Link>

            {/* Admin page - only visible to admins */}
            {isAdmin && (
              <Link href="/admin">
                <Button
                  variant={isActive("/admin") ? "default" : "ghost"}
                  className="flex items-center space-x-2"
                >
                  <Shield className="w-4 h-4" />
                  <span>Admin</span>
                </Button>
              </Link>
            )}

            {/* User Menu */}
            <UserMenu />
          </div>

          {/* Mobile menu and user menu */}
          <div className="md:hidden flex items-center space-x-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsOpen(!isOpen)}
              className="text-white"
            >
              {isOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </Button>
          </div>
        </div>

        {/* Mobile navigation */}
        {isOpen && (
          <div className="md:hidden">
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 border-t border-slate-800">
              <Link
                href="/"
                className={`block px-3 py-2 rounded-md text-base font-medium ${
                  isActive("/")
                    ? "bg-slate-800 text-white"
                    : "text-slate-300 hover:bg-slate-700 hover:text-white"
                }`}
                onClick={() => setIsOpen(false)}
              >
                <div className="flex items-center space-x-2">
                  <Home className="w-4 h-4" />
                  <span>Home</span>
                </div>
              </Link>

              {/* Community page hidden for now
              <Link
                href="/community"
                className={`block px-3 py-2 rounded-md text-base font-medium ${
                  isActive("/community")
                    ? "bg-slate-800 text-white"
                    : "text-slate-300 hover:bg-slate-700 hover:text-white"
                }`}
                onClick={() => setIsOpen(false)}
              >
                <div className="flex items-center space-x-2">
                  <Users className="w-4 h-4" />
                  <span>Community</span>
                  <Badge variant="secondary" className="ml-1">
                    New
                  </Badge>
                </div>
              </Link>
              */}

              <Link
                href="/composition"
                className={`block px-3 py-2 rounded-md text-base font-medium ${
                  isActive("/composition")
                    ? "bg-slate-800 text-white"
                    : "text-slate-300 hover:bg-slate-700 hover:text-white"
                }`}
                onClick={() => setIsOpen(false)}
              >
                <div className="flex items-center space-x-2">
                  <Sparkles className="w-4 h-4" />
                  <span>Smart Composition</span>
                </div>
              </Link>

              <Link
                href="/custom-server"
                className={`block px-3 py-2 rounded-md text-base font-medium ${
                  isActive("/custom-server")
                    ? "bg-slate-800 text-white"
                    : "text-slate-300 hover:bg-slate-700 hover:text-white"
                }`}
                onClick={() => setIsOpen(false)}
              >
                <div className="flex items-center space-x-2">
                  <Wrench className="w-4 h-4" />
                  <span>Custom Server</span>
                </div>
              </Link>

              {/* Admin page - only visible to admins */}
              {isAdmin && (
                <Link
                  href="/admin"
                  className={`block px-3 py-2 rounded-md text-base font-medium ${
                    isActive("/admin")
                      ? "bg-slate-800 text-white"
                      : "text-slate-300 hover:bg-slate-700 hover:text-white"
                  }`}
                  onClick={() => setIsOpen(false)}
                >
                  <div className="flex items-center space-x-2">
                    <Shield className="w-4 h-4" />
                    <span>Admin</span>
                  </div>
                </Link>
              )}

              {/* Mobile User Menu */}
              <div className="pt-4 pb-2 border-t border-slate-700">
                <UserMenu />
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
