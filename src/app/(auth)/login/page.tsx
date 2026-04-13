"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  User as UserIcon,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck
} from "lucide-react";
import {
  Card,
  Typography,
  Button,
  Input,
  Checkbox,
  Loading
} from "@/components/ui/Index";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import { useEffect, useRef } from "react";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const hasShownToast = useRef(false);
  const { login: authLogin } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  useEffect(() => {
    const reason = searchParams.get("reason");
    if (reason === "expired" && !hasShownToast.current) {
      toast.error("SESI BERAKHIR", {
        description: "Waktu akses Anda telah habis. Silakan login kembali demi keamanan.",
        duration: 5000,
      });
      hasShownToast.current = true;
      
      // Clean up the URL to remove the parameter
      const newUrl = window.location.pathname;
      window.history.replaceState({}, "", newUrl);
    }
  }, [searchParams]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!username || !password) {
      toast.error("DATA TIDAK LENGKAP", {
        description: "Harap masukkan username dan kata sandi Anda."
      });
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch("http://localhost:8080/api/v1/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Gagal masuk ke sistem.");
      }

      const { user, access_token, refresh_token } = result.data;
      
      authLogin(user, access_token, refresh_token);
      
      toast.success("AKSES DIBERIKAN", {
        description: `Selamat datang kembali, ${user.name}.`
      });
      // Redirect happens inside authLogin
    } catch (err: any) {
      toast.error("AKSES DITOLAK", {
        description: err.message || "Username atau kata sandi Anda salah."
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card
      variant="glass"
      padding="lg"
      className="relative overflow-hidden border-white/20 shadow-2xl backdrop-blur-3xl"
    >
      {/* Decorative Accent */}
      <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-primary-base via-primary-hover to-primary-base" />

      <div className="flex flex-col items-center space-y-8">
        {/* Branding Area */}
        <div className="flex flex-col items-center space-y-4 text-center">
          <motion.div
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="relative w-20 h-20 drop-shadow-2xl"
          >
            <Image
              src="/logotubaba.png"
              alt="Logo Tubaba"
              fill
              className="object-contain"
              priority
            />
          </motion.div>
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="space-y-1"
          >
            <Typography variant="display" className="font-black uppercase tracking-[-0.04em] italic text-text-primary leading-none">
              Tubaba Digital
            </Typography>
            <Typography variant="body" className="text-[10px] font-black uppercase tracking-[0.3em] text-primary-base italic">
              Service System — Admin Hub
            </Typography>
          </motion.div>
        </div>

        {/* Form Area */}
        <form onSubmit={handleLogin} className="w-full space-y-6">
          <div className="space-y-4">
            {/* Username Field */}
            <div className="space-y-1.5 group">
              <label className="text-[10px] font-black uppercase tracking-widest text-text-muted ml-0.5 group-focus-within:text-primary-base transition-colors duration-300">
                Identitas Pengguna (NIP/Username)
              </label>
              <div className="relative">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted group-focus-within:text-primary-base transition-colors duration-300">
                  <UserIcon size={18} />
                </div>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Masukkan username Anda"
                  className="w-full pl-12 pr-4 h-12 rounded-2xl bg-surface-secondary/30 shadow-neumorph-inset border border-transparent focus:border-primary-base/30 outline-none text-sm font-bold placeholder:text-text-muted/50 transition-all duration-300"
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-1.5 group">
              <label className="text-[10px] font-black uppercase tracking-widest text-text-muted ml-0.5 group-focus-within:text-primary-base transition-colors duration-300">
                Kata Sandi Keamanan
              </label>
              <div className="relative">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted group-focus-within:text-primary-base transition-colors duration-300">
                  <Lock size={18} />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-12 pr-12 h-12 rounded-2xl bg-surface-secondary/30 shadow-neumorph-inset border border-transparent focus:border-primary-base/30 outline-none text-sm font-bold placeholder:text-text-muted/50 transition-all duration-300"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-text-muted hover:text-primary-base transition-colors duration-300"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
          </div>

          {/* Utils Area */}
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <Checkbox
                id="remember"
                checked={rememberMe}
                onChange={(val) => setRememberMe(val)}
              />
              <label htmlFor="remember" className="text-[10px] font-bold text-text-secondary cursor-pointer hover:text-primary-base transition-colors">
                Ingat Saya
              </label>
            </div>
            <button type="button" className="text-[10px] font-bold text-primary-base hover:underline italic">
              Lupa Sandi?
            </button>
          </div>

          {/* Action Area */}
          <div className="pt-2">
            <Button
              type="submit"
              variant="primary"
              className="w-full h-14 rounded-2xl shadow-xl shadow-primary-base/20 transition-all active:scale-95 flex items-center justify-center gap-3 overflow-hidden group"
              disabled={isLoading}
            >
              <AnimatePresence mode="wait">
                {isLoading ? (
                  <motion.div
                    key="loading"
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -20, opacity: 0 }}
                  >
                    <Loading size="sm" color="white" />
                  </motion.div>
                ) : (
                  <motion.div
                    key="content"
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -20, opacity: 0 }}
                    className="flex items-center gap-2"
                  >
                    <span className="font-black uppercase tracking-[0.2em] italic">Masuk ke Sistem</span>
                    <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                  </motion.div>
                )}
              </AnimatePresence>
            </Button>
          </div>
        </form>

        {/* Footer Area */}
        <div className="flex flex-col items-center space-y-2 opacity-40">
          <div className="flex items-center gap-1.5">
            <ShieldCheck size={12} />
            <span className="text-[8px] font-black uppercase tracking-wider">Secured by SSPBE Tubaba</span>
          </div>
          <span className="text-[8px] font-bold opacity-50">© 2026 Pemerintah Kabupaten Tulang Bawang Barat</span>
        </div>
      </div>
    </Card>
  );
}
