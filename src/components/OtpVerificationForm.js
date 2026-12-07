"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  Mail,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Send,
  RefreshCw,
  ArrowRight,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { Button, Badge } from "./ui";

export default function OtpVerificationForm({
  onVerified,
  onSkip,
  skipLabel = "Skip for now",
  showHeader = true,
}) {
  const { user, sendOtp, verifyOtp, showToast } = useApp();

  const [digits, setDigits] = useState(["", "", "", "", "", ""]);
  const [otpSent, setOtpSent] = useState(false);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [error, setError] = useState("");
  const inputRefs = useRef([]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleSendOtp = async () => {
    if (cooldown > 0 || sendingOtp) return;
    setError("");
    setSendingOtp(true);
    try {
      await sendOtp();
      setOtpSent(true);
      setCooldown(60);
      setTimeout(() => {
        inputRefs.current[0]?.focus();
      }, 50);
    } catch (err) {
      const msg = err?.message || "Failed to send OTP";
      setError(msg);
      showToast(msg, "error");
    } finally {
      setSendingOtp(false);
    }
  };

  const handleDigitChange = (index, value) => {
    const clean = value.replace(/\D/g, "");
    if (!clean) {
      const next = [...digits];
      next[index] = "";
      setDigits(next);
      return;
    }

    // Handle multi-character input (e.g. autofill or paste)
    if (clean.length > 1) {
      const pasted = clean.slice(0, 6).split("");
      const next = [...digits];
      for (let i = 0; i < 6; i++) {
        next[i] = pasted[i] || "";
      }
      setDigits(next);
      const focusIdx = Math.min(pasted.length, 5);
      inputRefs.current[focusIdx]?.focus();
      return;
    }

    const next = [...digits];
    next[index] = clean;
    setDigits(next);
    setError("");

    if (index < 5 && clean) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === "ArrowLeft" && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!pasted) return;
    const next = ["", "", "", "", "", ""];
    pasted.split("").forEach((ch, idx) => {
      if (idx < 6) next[idx] = ch;
    });
    setDigits(next);
    setError("");
    const focusIdx = Math.min(pasted.length - 1, 5);
    inputRefs.current[Math.max(focusIdx, 0)]?.focus();
  };

  const otpCode = digits.join("");

  const handleVerify = async (e) => {
    e.preventDefault();
    if (otpCode.length !== 6) {
      setError("Please enter the 6-digit verification code.");
      return;
    }
    setError("");
    setVerifying(true);
    try {
      await verifyOtp(otpCode);
      if (onVerified) onVerified();
    } catch (err) {
      const msg = err?.message || "Invalid or expired OTP";
      setError(msg);
      showToast(msg, "error");
    } finally {
      setVerifying(false);
    }
  };

  if (user?.isEmailVerified) {
    return (
      <div className="space-y-4 text-center py-4">
        <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-6 h-6" />
        </div>
        <div>
          <h3 className="text-base font-semibold text-white">Email Verified</h3>
          <p className="text-xs text-neutral-400 mt-1">
            Your email <span className="text-neutral-200 font-mono">{user.email}</span> is verified.
          </p>
        </div>
        {onVerified && (
          <Button variant="primary" size="md" className="w-full" onClick={onVerified}>
            <span>Continue</span>
            <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-5 font-sans">
      {showHeader && (
        <div>
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-bold tracking-tight text-white">
              Verify your email
            </h2>
            <Badge variant="warning">Unverified</Badge>
          </div>
          <p className="text-xs text-neutral-400 mt-1">
            Send a 6-digit OTP to{" "}
            <span className="text-neutral-200 font-mono">{user?.email || "your email"}</span>{" "}
            to verify your account.
          </p>
        </div>
      )}

      {/* Step 1: Send / Resend OTP */}
      <div className="p-3.5 rounded-xl bg-[#141418] border border-[#222227] flex items-center justify-between gap-3">
        <div className="flex items-center space-x-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center shrink-0">
            <Mail className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-medium text-white truncate">
              {user?.email || "Account Email"}
            </div>
            <div className="text-[11px] text-neutral-400">
              {otpSent
                ? cooldown > 0
                  ? `OTP sent • Resend available in ${cooldown}s`
                  : "OTP sent • Check your inbox"
                : "Click Send OTP to receive a verification code"}
            </div>
          </div>
        </div>

        <Button
          type="button"
          variant={otpSent ? "outline" : "accent"}
          size="sm"
          onClick={handleSendOtp}
          loading={sendingOtp}
          disabled={cooldown > 0}
          className="shrink-0"
        >
          {!sendingOtp && (
            otpSent ? (
              <RefreshCw className="w-3 h-3 mr-1.5" />
            ) : (
              <Send className="w-3 h-3 mr-1.5" />
            )
          )}
          <span>
            {cooldown > 0
              ? `Resend (${cooldown}s)`
              : otpSent
              ? "Resend OTP"
              : "Send OTP"}
          </span>
        </Button>
      </div>

      {/* Inline error */}
      {error && (
        <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Step 2: 6-digit OTP Entry */}
      <form onSubmit={handleVerify} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-neutral-300 mb-2">
            Enter 6-digit Verification Code
          </label>
          <div className="grid grid-cols-6 gap-2" onPaste={handlePaste}>
            {digits.map((digit, index) => (
              <input
                key={index}
                ref={(el) => (inputRefs.current[index] = el)}
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={digit}
                onChange={(e) => handleDigitChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                aria-label={`OTP digit ${index + 1}`}
                className="w-full h-11 text-center text-base font-mono font-bold bg-[#18181b] border border-[#27272a] rounded-lg text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/40 transition-all"
              />
            ))}
          </div>
          <p className="text-[11px] text-neutral-500 mt-2">
            Tip: You can paste the 6-digit code directly into any box. OTP expires in 5 minutes.
          </p>
        </div>

        <div className="flex flex-col gap-2 pt-1">
          <Button
            type="submit"
            variant="primary"
            size="md"
            className="w-full"
            loading={verifying}
            disabled={otpCode.length !== 6}
          >
            <ShieldCheck className="w-4 h-4 mr-1.5" />
            <span>Verify OTP</span>
          </Button>

          {onSkip && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="w-full text-neutral-400"
              onClick={onSkip}
            >
              {skipLabel}
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}
