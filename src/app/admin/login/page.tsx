"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Lock,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  Loader2,
  ArrowLeft,
} from "lucide-react";
import AdminBrandLogo from "@/components/admin/AdminBrandLogo";

export default function AdminLoginPage() {
  const router = useRouter();
  const [adminId, setAdminId] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: adminId,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setErrorMessage(data.message || "Invalid credentials. Please try again.");
        setIsSubmitting(false);
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setErrorMessage("Network error while signing in. Please try again.");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full bg-[#09090B] text-[#FAFAFA] flex flex-col justify-center items-center px-4 py-12 overflow-hidden">
      {/* Subtle radial champagne-gold ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_42%_at_50%_18%,rgba(193,155,108,0.14),transparent_70%)]"
      />

      <div className="relative z-10 w-full max-w-md">
        {/* Custom Geometric Logo & Workspace Header */}
        <div className="flex flex-col items-center text-center mb-8">
          <AdminBrandLogo />
          <h1 className="font-heading text-2xl font-bold tracking-tight text-[#FAFAFA] mt-6">
            Sign in to Workspace
          </h1>
          <p className="text-sm text-[#A1A1AA] mt-1.5">
            Enter your executive credentials to manage client enquiries
          </p>
        </div>

        {/* Obsidian Glass Login Card */}
        <div className="relative overflow-hidden bg-[#111114]/95 backdrop-blur-md border border-white/[0.08] rounded-2xl shadow-[0_24px_80px_-20px_rgba(0,0,0,0.85)] p-6 sm:p-8">
          <div
            aria-hidden="true"
            className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-[#C19B6C] to-transparent"
          />

          {errorMessage && (
            <div
              role="alert"
              className="mb-5 px-4 py-3 rounded-xl bg-red-950/50 border border-red-500/30 text-xs sm:text-sm text-red-200 font-medium"
            >
              {errorMessage}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="admin-id"
                className="block text-[11px] font-mono uppercase tracking-[0.18em] text-[#A1A1AA] font-semibold mb-2"
              >
                Admin ID or Email
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#C19B6C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="admin-id"
                  name="id"
                  type="text"
                  autoComplete="username"
                  required
                  value={adminId}
                  onChange={(e) => setAdminId(e.target.value)}
                  placeholder="Enter admin ID or email"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-white/[0.08] bg-[#09090B] text-[#FAFAFA] placeholder:text-[#71717A] focus:border-[#C19B6C]/70 focus:ring-1 focus:ring-[#C19B6C]/30 focus:outline-none text-sm transition-all"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-[11px] font-mono uppercase tracking-[0.18em] text-[#A1A1AA] font-semibold mb-2"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#C19B6C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="admin-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-10 pr-11 py-3 rounded-xl border border-white/[0.08] bg-[#09090B] text-[#FAFAFA] placeholder:text-[#71717A] focus:border-[#C19B6C]/70 focus:ring-1 focus:ring-[#C19B6C]/30 focus:outline-none text-sm transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#71717A] hover:text-[#C19B6C] p-1 transition-colors cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-[#C19B6C] hover:bg-[#D4AF7A] hover:shadow-[0_0_28px_-6px_rgba(193,155,108,0.55)] disabled:opacity-60 text-[#09090B] font-bold py-3.5 px-6 rounded-xl text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Verifying Session...</span>
                </>
              ) : (
                <>
                  <span>Enter Workspace</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </div>

        <div className="text-center mt-6">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-[#71717A] hover:text-[#C19B6C] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Public Website</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
