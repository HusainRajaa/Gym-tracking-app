"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import {
  Dumbbell,
  LayoutDashboard,
  History,
  PlusCircle,
  BookOpen,
  LogIn,
  LogOut,
  User as UserIcon,
  ChevronDown,
  Sparkles,
} from "lucide-react";

export function Navbar() {
  const pathname = usePathname();
  const { user, isAuthenticated, isLoading, logout, openAuthModal } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const navItems = [
    { name: "Dashboard", href: "/", icon: LayoutDashboard },
    { name: "Log Workout", href: "/workout", icon: PlusCircle },
    { name: "History", href: "/history", icon: History },
    { name: "Exercises", href: "/exercises", icon: BookOpen },
  ];

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const getInitials = (name?: string, fallback = "U") => {
    if (!name) return fallback;
    const parts = name.trim().split(" ");
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  return (
    <header className="sticky top-0 z-50 glass-panel border-b border-border/50 bg-background/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-accent-cyan to-accent-purple p-0.5 shadow-lg shadow-accent-cyan/20 group-hover:scale-105 transition-transform">
              <div className="w-full h-full bg-background rounded-[10px] flex items-center justify-center">
                <Dumbbell className="w-5 h-5 text-accent-cyan group-hover:rotate-12 transition-transform" />
              </div>
            </div>
            <div>
              <span className="font-outfit font-extrabold text-xl tracking-tight text-white flex items-center gap-1">
                Apex<span className="text-transparent bg-clip-text bg-gradient-to-r from-accent-cyan to-accent-blue">Lift</span>
              </span>
              <span className="block text-[10px] uppercase font-semibold tracking-wider text-gray-400 -mt-1">Gym Tracker</span>
            </div>
          </Link>

          {/* Desktop Nav Items */}
          <nav className="hidden md:flex items-center space-x-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl font-medium text-sm transition-all duration-200 ${
                    isActive
                      ? "bg-accent-cyan/15 text-accent-cyan border border-accent-cyan/30 shadow-sm"
                      : "text-gray-300 hover:text-white hover:bg-card-hover"
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? "text-accent-cyan" : "text-gray-400"}`} />
                  {item.name}
                </Link>
              );
            })}
          </nav>

          {/* Right Actions: Auth / Start Workout */}
          <div className="flex items-center gap-3">
            <Link
              href="/workout"
              className="hidden sm:flex items-center gap-2 px-3.5 py-2 rounded-xl bg-gradient-to-r from-accent-cyan to-accent-blue font-bold text-xs text-background shadow-md shadow-accent-cyan/20 hover:opacity-90 hover:scale-105 active:scale-95 transition-all"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Log Workout</span>
            </Link>

            {/* Auth Dropdown or Login Button */}
            {!isLoading && (
              <>
                {isAuthenticated && user ? (
                  <div className="relative" ref={dropdownRef}>
                    <button
                      onClick={() => setDropdownOpen(!dropdownOpen)}
                      className="flex items-center gap-2.5 p-1.5 sm:px-3 sm:py-1.5 rounded-xl bg-card border border-border/80 hover:border-accent-cyan/60 transition-all text-left"
                      aria-expanded={dropdownOpen}
                    >
                      <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-accent-cyan to-accent-purple p-0.5 shadow-sm">
                        <div className="w-full h-full bg-background rounded-[6px] flex items-center justify-center text-[11px] font-extrabold text-accent-cyan">
                          {getInitials(user.full_name || user.username)}
                        </div>
                      </div>
                      <div className="hidden sm:block text-left">
                        <p className="text-xs font-bold text-white leading-tight truncate max-w-[100px]">
                          {user.full_name || user.username}
                        </p>
                        <p className="text-[10px] text-gray-400 leading-tight truncate max-w-[100px]">
                          @{user.username}
                        </p>
                      </div>
                      <ChevronDown className="w-3.5 h-3.5 text-gray-400 hidden sm:block" />
                    </button>

                    {/* Dropdown Menu */}
                    {dropdownOpen && (
                      <div className="absolute right-0 mt-2 w-56 p-2 rounded-2xl glass-panel bg-card border border-border shadow-2xl z-50 animate-fade-in">
                        <div className="px-3 py-2 border-b border-border/60 mb-1">
                          <p className="text-xs font-bold text-white truncate">{user.full_name || user.username}</p>
                          <p className="text-[11px] text-gray-400 truncate">{user.email}</p>
                        </div>

                        <button
                          onClick={() => {
                            setDropdownOpen(false);
                            logout();
                          }}
                          className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-rose-400 hover:bg-rose-500/10 transition-colors text-left"
                        >
                          <LogOut className="w-4 h-4" />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => openAuthModal("login")}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-card border border-border text-xs font-semibold text-gray-200 hover:text-white hover:border-accent-cyan transition-all"
                    >
                      <LogIn className="w-3.5 h-3.5 text-accent-cyan" />
                      <span>Sign In</span>
                    </button>
                  </div>
                )}
              </>
            )}
          </div>

        </div>

        {/* Mobile Navigation Bar */}
        <div className="md:hidden flex justify-around py-2 border-t border-border/40">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center py-1 px-3 text-xs font-medium rounded-lg transition-colors ${
                  isActive ? "text-accent-cyan" : "text-gray-400 hover:text-gray-200"
                }`}
              >
                <Icon className="w-5 h-5 mb-0.5" />
                {item.name}
              </Link>
            );
          })}
          {/* Mobile Auth Button */}
          {isAuthenticated ? (
            <button
              onClick={() => logout()}
              className="flex flex-col items-center py-1 px-3 text-xs font-medium rounded-lg text-rose-400 hover:text-rose-300"
              title="Sign Out"
            >
              <LogOut className="w-5 h-5 mb-0.5" />
              <span>Logout</span>
            </button>
          ) : (
            <button
              onClick={() => openAuthModal("login")}
              className="flex flex-col items-center py-1 px-3 text-xs font-medium rounded-lg text-accent-cyan hover:text-accent-blue"
            >
              <LogIn className="w-5 h-5 mb-0.5" />
              <span>Sign In</span>
            </button>
          )}
        </div>

      </div>
    </header>
  );
}
