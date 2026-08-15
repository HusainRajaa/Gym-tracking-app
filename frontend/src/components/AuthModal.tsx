"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { X, Lock, Mail, User, Eye, EyeOff, Dumbbell, Sparkles, ArrowRight } from "lucide-react";

export function AuthModal() {
  const { isAuthModalOpen, authModalTab, closeAuthModal, login, register } = useAuth();

  const [mode, setMode] = useState<"login" | "register">("login");
  const [emailOrUsername, setEmailOrUsername] = useState("");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setMode(authModalTab);
    setError(null);
  }, [authModalTab, isAuthModalOpen]);

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isAuthModalOpen) {
        closeAuthModal();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isAuthModalOpen, closeAuthModal]);

  if (!isAuthModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (mode === "login") {
        await login({
          username_or_email: emailOrUsername,
          password,
        });
      } else {
        await register({
          email,
          username,
          password,
          full_name: fullName || undefined,
        });
      }
    } catch (err: any) {
      setError(err.message || "Authentication failed. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setError(null);
    setLoading(true);
    try {
      await login({
        username_or_email: "demo@apexfit.com",
        password: "Password123!",
      });
    } catch (err: any) {
      setError(err.message || "Failed to sign in with demo account.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-md animate-fade-in">
      <div
        className="glass-panel w-full max-w-md p-6 sm:p-8 rounded-3xl border border-border shadow-2xl relative bg-card/95 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Glow background accent */}
        <div className="absolute -top-20 -right-20 w-48 h-48 bg-accent-cyan/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -left-20 w-48 h-48 bg-accent-purple/15 rounded-full blur-3xl pointer-events-none" />

        {/* Close Button */}
        <button
          onClick={closeAuthModal}
          className="absolute top-5 right-5 p-2 rounded-xl text-gray-400 hover:text-white hover:bg-card-hover transition-colors"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Logo & Header */}
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-accent-cyan to-accent-purple p-0.5 mx-auto mb-3 shadow-lg shadow-accent-cyan/25 flex items-center justify-center">
            <div className="w-full h-full bg-background rounded-[14px] flex items-center justify-center">
              <Dumbbell className="w-6 h-6 text-accent-cyan" />
            </div>
          </div>
          <h2 className="text-2xl font-extrabold text-white font-outfit">
            {mode === "login" ? "Welcome Back to " : "Create Your "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent-cyan to-accent-blue">ApexLift</span>
          </h2>
          <p className="text-xs text-gray-400 mt-1">
            {mode === "login"
              ? "Sign in to access your personal workout history and analytics"
              : "Start tracking sets, reps, body weight, and strength PRs"}
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex p-1 bg-background/60 rounded-xl border border-border/60 mb-6">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError(null);
            }}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
              mode === "login"
                ? "bg-accent-cyan/20 text-accent-cyan border border-accent-cyan/30 shadow-sm"
                : "text-gray-400 hover:text-gray-200"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setError(null);
            }}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
              mode === "register"
                ? "bg-accent-cyan/20 text-accent-cyan border border-accent-cyan/30 shadow-sm"
                : "text-gray-400 hover:text-gray-200"
            }`}
          >
            Create Account
          </button>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
            <span>{error}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "login" ? (
            /* Sign In Fields */
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1">
                Username or Email
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  name="username"
                  id="signin-username"
                  autoComplete="username"
                  required
                  value={emailOrUsername}
                  onChange={(e) => setEmailOrUsername(e.target.value)}
                  placeholder="demouser or demo@apexfit.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-background/80 border border-border focus:border-accent-cyan focus:ring-1 focus:ring-accent-cyan text-sm text-white placeholder-gray-500 transition-colors"
                />
              </div>
            </div>
          ) : (
            /* Sign Up Fields */
            <>
              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">
                  Full Name (Optional)
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    name="name"
                    id="signup-fullname"
                    autoComplete="name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Alex Morgan"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-background/80 border border-border focus:border-accent-cyan focus:ring-1 focus:ring-accent-cyan text-sm text-white placeholder-gray-500 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="email"
                    name="email"
                    id="signup-email"
                    autoComplete="username email"
                    inputMode="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="alex@example.com"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-background/80 border border-border focus:border-accent-cyan focus:ring-1 focus:ring-accent-cyan text-sm text-white placeholder-gray-500 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">
                  Username
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    name="username"
                    id="signup-username"
                    autoComplete="username"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="alexlifts"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-background/80 border border-border focus:border-accent-cyan focus:ring-1 focus:ring-accent-cyan text-sm text-white placeholder-gray-500 transition-colors"
                  />
                </div>
              </div>
            </>
          )}

          {/* Password Field */}
          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1">
              Password
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                <Lock className="w-4 h-4" />
              </div>
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                id={mode === "login" ? "signin-password" : "new-password"}
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-background/80 border border-border focus:border-accent-cyan focus:ring-1 focus:ring-accent-cyan text-sm text-white placeholder-gray-500 transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-gray-400 hover:text-white"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <p className="text-[11px] text-gray-400 mt-1">
              {mode === "login" ? "Session persists for 7 days on mobile & desktop." : "Minimum 6 characters."}
            </p>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-accent-cyan to-accent-blue font-bold text-sm text-background shadow-lg shadow-accent-cyan/20 hover:opacity-90 active:scale-[0.98] transition-all flex items-center justify-center gap-2 mt-2"
          >
            {loading ? (
              <span className="inline-block w-4 h-4 border-2 border-background border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <span>{mode === "login" ? "Sign In" : "Create Free Account"}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* 1-Click Demo Account */}
        <div className="mt-5 pt-4 border-t border-border/60">
          <button
            type="button"
            onClick={handleDemoLogin}
            disabled={loading}
            className="w-full py-2.5 px-4 rounded-xl bg-card border border-border/80 text-xs font-semibold text-gray-200 hover:border-accent-cyan hover:text-accent-cyan transition-all flex items-center justify-center gap-2 group"
          >
            <Sparkles className="w-4 h-4 text-accent-cyan group-hover:rotate-12 transition-transform" />
            <span>1-Click Test: <strong>Demo Athlete</strong></span>
          </button>
        </div>
      </div>
    </div>
  );
}
