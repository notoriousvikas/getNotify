"use client";

import React, { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { ShieldAlert, X } from "lucide-react";
import { useApp } from "../context/AppContext";
import Sidebar from "./Sidebar";
import FooterBar from "./FooterBar";
import SendEmailModal from "./SendEmailModal";
import CodeModal from "./CodeModal";
import AskAnythingModal from "./AskAnythingModal";
import QuickSearchModal from "./QuickSearchModal";
import NotificationToast from "./NotificationToast";
import LandingPage from "./LandingPage";
import AddProviderDrawer from "./AddProviderDrawer";
import VerifyOtpModal from "./VerifyOtpModal";

export default function AuthGuard({ children }) {
  const { user, authChecked, setIsVerifyOtpOpen } = useApp();
  const router = useRouter();
  const pathname = usePathname();
  const [bannerDismissed, setBannerDismissed] = useState(false);

  const isLoginPage = pathname === "/login";
  const isVerifyOtpPage = pathname === "/verify-otp";
  const isLandingPage = pathname === "/";
  const isExplicitLanding = pathname === "/landing";
  const isDocsPage = pathname === "/docs" || pathname?.startsWith("/docs/");

  useEffect(() => {
    if (!authChecked) return;
    // If logged in and on login page → go to verify-otp if unverified, else dashboard
    if (user && isLoginPage) {
      router.replace(user.isEmailVerified === false ? "/verify-otp" : "/");
    }
  }, [authChecked, user, isLoginPage, router]);

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Explicit landing page (can be visited by both unauthenticated and authenticated users)
  if (isExplicitLanding) {
    return (
      <div className="fixed inset-0 overflow-y-auto bg-[#09090b]">
        <LandingPage />
        <NotificationToast />
      </div>
    );
  }

  // On login page
  if (isLoginPage) {
    return (
      <div className="min-h-screen bg-black flex flex-col">
        <main className="flex-1 overflow-y-auto bg-black flex flex-col relative">
          {children}
        </main>
        <NotificationToast />
      </div>
    );
  }

  // Not authenticated: public routes vs protected routes
  if (!user) {
    // Landing page for root "/"
    if (isLandingPage) {
      return (
        <div className="fixed inset-0 overflow-y-auto bg-[#09090b]">
          <LandingPage />
          <NotificationToast />
        </div>
      );
    }

    // Public Documentation page: Accessible to everyone (authed or not)
    if (isDocsPage) {
      return (
        <div className="fixed inset-0 overflow-y-auto bg-[#09090b]">
          {children}
          <NotificationToast />
        </div>
      );
    }

    // Protected route — redirect to login
    if (typeof window !== "undefined") router.replace("/login");
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Standalone OTP verification page (when authenticated)
  if (isVerifyOtpPage) {
    return (
      <div className="min-h-screen bg-[#09090b] flex flex-col">
        <main className="flex-1 overflow-y-auto bg-[#09090b] flex flex-col relative">
          {children}
        </main>
        <NotificationToast />
      </div>
    );
  }

  // Authenticated: full dashboard
  return (
    <>
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto bg-black flex flex-col relative">
          {user.isEmailVerified === false && !bannerDismissed && (
            <div className="bg-amber-500/10 border-b border-amber-500/20 px-6 py-2 flex items-center justify-between gap-3 text-xs shrink-0">
              <div className="flex items-center space-x-2 text-amber-300 min-w-0">
                <ShieldAlert className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span className="truncate">
                  Your email <span className="font-mono text-amber-200">{user.email}</span> is not verified.
                </span>
              </div>
              <div className="flex items-center space-x-2 shrink-0">
                <button
                  onClick={() => setIsVerifyOtpOpen(true)}
                  className="px-2.5 py-1 rounded-md bg-amber-400 hover:bg-amber-300 text-black font-semibold text-[11px] transition-colors"
                >
                  Verify with OTP
                </button>
                <button
                  onClick={() => setBannerDismissed(true)}
                  aria-label="Dismiss verification banner"
                  className="text-amber-300/70 hover:text-amber-200 p-0.5 transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
          {children}
        </main>
      </div>
      <FooterBar />
      <SendEmailModal />
      <AddProviderDrawer />
      <VerifyOtpModal />
      <CodeModal />
      <AskAnythingModal />
      <QuickSearchModal />
      <NotificationToast />
    </>
  );
}
