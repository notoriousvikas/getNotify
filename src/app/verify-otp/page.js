"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { LogoIcon } from "../../components/Logo";
import OtpVerificationForm from "../../components/OtpVerificationForm";

export default function VerifyOtpPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen w-full bg-[#09090b] text-[#f4f4f5] flex flex-col justify-between select-none relative font-sans">
      {/* Top Bar */}
      <header className="px-8 py-5 flex items-center justify-between border-b border-[#1f1f24]">
        <Link href="/" className="flex items-center space-x-2.5 group">
          <div className="group-hover:scale-105 transition-transform">
            <LogoIcon size={28} />
          </div>
          <span className="font-semibold text-sm tracking-tight text-white">getNotify</span>
        </Link>

        <Link
          href="/"
          className="flex items-center space-x-1.5 text-xs text-neutral-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to dashboard</span>
        </Link>
      </header>

      {/* Center Verification Card */}
      <main className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-[#111114] border border-[#222227] rounded-2xl shadow-elevated overflow-hidden p-8">
          <OtpVerificationForm
            showHeader={true}
            onVerified={() => router.replace("/")}
            onSkip={() => router.replace("/")}
            skipLabel="Skip for now • Continue to Dashboard"
          />
        </div>
      </main>
    </div>
  );
}
