"use client";

import React, { useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { Card, Typography, Loading } from "@/components/ui/Index";
import { motion, AnimatePresence } from "framer-motion";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.replace("/dashboard");
    }
  }, [isAuthenticated, isLoading, router]);

  return (
    <main className="relative min-h-screen w-full flex items-center justify-center p-4 overflow-hidden bg-main-bg">
      {/* --- PREMIUM BACKGROUND SYSTEM --- */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        {/* Deep Background Base */}
        <div className="absolute inset-0 bg-tubaba-mesh opacity-40 transition-opacity duration-1000" />
        
        {/* Dynamic Animated Blobs */}
        <motion.div
           animate={{
             x: [0, 80, -40, 0],
             y: [0, -60, 40, 0],
             scale: [1, 1.15, 0.95, 1],
           }}
           transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }}
           className="absolute top-[-15%] right-[-10%] w-[60%] h-[60%] rounded-full bg-primary-base/15 blur-[120px]"
        />
        
        <motion.div
           animate={{
             x: [0, -100, 70, 0],
             y: [0, 90, -60, 0],
             scale: [0.95, 1.1, 1.25, 0.95],
           }}
           transition={{ duration: 32, repeat: Infinity, ease: "easeInOut" }}
           className="absolute bottom-[-20%] left-[-10%] w-[55%] h-[55%] rounded-full bg-success-base/10 blur-[130px]"
        />

        <motion.div
           animate={{
             x: [0, 120, -80, 0],
             y: [0, 70, -100, 0],
             scale: [1.1, 0.9, 1.15, 1.1],
           }}
           transition={{ duration: 28, repeat: Infinity, ease: "easeInOut" }}
           className="absolute top-[15%] left-[5%] w-[40%] h-[40%] rounded-full bg-peach-base/10 blur-[110px]"
        />

        {/* Global Vignette for Depth */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,var(--main-bg)_90%)]" />

        {/* Noise Overlay (Fine Texture) */}
        <div className="absolute inset-0 opacity-[0.04] mix-blend-overlay pointer-events-none bg-[url('https://res.cloudinary.com/dzv9idfvq/image/upload/v1615403160/noise_xhpsv6.png')] bg-repeat" />
      </div>

      {/* Content Container with Entrance Animation */}
      <AnimatePresence mode="wait">
        {isLoading || isAuthenticated ? (
          <motion.div
            key="auth-loading"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.1 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="relative z-10"
          >
            <Card variant="glass" padding="lg" className="flex flex-col items-center space-y-4 min-w-[320px] backdrop-blur-2xl">
              <Loading size="lg" color="primary" />
              <div className="text-center space-y-1">
                <Typography variant="body" className="font-black uppercase tracking-[0.2em] italic text-primary-base">
                  Memverifikasi Akses
                </Typography>
                <Typography variant="caption" className="opacity-50 italic">
                  Sedang menyiapkan sistem Anda...
                </Typography>
              </div>
            </Card>
          </motion.div>
        ) : (
          <motion.div 
            key="auth-content"
            initial={{ opacity: 0, y: 30, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.98 }}
            transition={{ 
              duration: 0.9, 
              ease: [0.16, 1, 0.3, 1], // Custom OutBack/Expo ease
              delay: 0.1 
            }}
            className="relative z-10 w-full max-w-[440px]"
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
