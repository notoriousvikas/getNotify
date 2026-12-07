"use client";

import React from "react";
import { X, ShieldCheck } from "lucide-react";
import { useApp } from "../context/AppContext";
import OtpVerificationForm from "./OtpVerificationForm";

export default function VerifyOtpModal() {
  const { isVerifyOtpOpen, setIsVerifyOtpOpen } = useApp();

  if (!isVerifyOtpOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 font-sans"
      onClick={() => setIsVerifyOtpOpen(false)}
    >
      <div
        className="w-full max-w-md bg-[#111114] border border-[#222227] rounded-2xl shadow-elevated overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#1f1f24]">
          <div className="flex items-center space-x-2">
            <ShieldCheck className="w-4 h-4 text-blue-400" />
            <h3 className="text-sm font-semibold text-white">Email Verification</h3>
          </div>
          <button
            onClick={() => setIsVerifyOtpOpen(false)}
            className="text-neutral-400 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6">
          <OtpVerificationForm
            showHeader={true}
            onVerified={() => setIsVerifyOtpOpen(false)}
          />
        </div>
      </div>
    </div>
  );
}
