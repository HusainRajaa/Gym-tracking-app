"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Dumbbell, LayoutDashboard, History, PlusCircle, BookOpen } from "lucide-react";

export function Navbar() {
  const pathname = usePathname();

  const navItems = [
    { name: "Dashboard", href: "/", icon: LayoutDashboard },
    { name: "Log Workout", href: "/workout", icon: PlusCircle },
    { name: "History", href: "/history", icon: History },
    { name: "Exercises", href: "/exercises", icon: BookOpen },
  ];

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

          {/* Nav Items */}
          <nav className="hidden md:flex items-center space-x-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium text-sm transition-all duration-200 ${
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

          {/* Quick CTA button */}
          <div className="flex items-center gap-3">
            <Link
              href="/workout"
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-accent-cyan to-accent-blue font-semibold text-sm text-background shadow-md shadow-accent-cyan/20 hover:opacity-90 hover:scale-105 active:scale-95 transition-all"
            >
              <PlusCircle className="w-4 h-4" />
              <span className="hidden sm:inline">Start Workout</span>
            </Link>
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
        </div>

      </div>
    </header>
  );
}
