"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  User as UserIcon,
  Mail,
  IdCard,
  Shield,
  Briefcase,
  Building2,
  Award,
  Lock,
  Edit3,
  CheckCircle2,
  Camera
} from "lucide-react";
import {
  Card,
  Typography,
  Avatar,
  Badge,
  Button,
  Input,
  Loading
} from "@/components/ui/Index";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";

export default function ProfilePage() {
  const { user } = useAuth();
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, x: -10 },
    visible: { opacity: 1, x: 0 }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error("Kata sandi tidak cocok", {
        description: "Konfirmasi kata sandi harus sama dengan kata sandi baru."
      });
      return;
    }

    setIsSaving(true);
    // Simulating API call
    setTimeout(() => {
      setIsSaving(false);
      setIsChangingPassword(false);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      toast.success("Kata sandi diperbarui", {
        description: "Kata sandi keamanan Anda berhasil diubah."
      });
    }, 1500);
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loading size="lg" />
      </div>
    );
  }

  return (
    <motion.div
      className="max-w-6xl mx-auto space-y-8"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      {/* 1. HERO PROFILE CARD */}
      <Card variant="glass" className="relative overflow-hidden group border-white/10">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary-base/5 blur-[100px] rounded-full -mr-20 -mt-20 group-hover:bg-primary-base/10 transition-all duration-700" />

        <div className="flex flex-col md:flex-row items-center md:items-start gap-8 relative z-10">
          <div className="relative group/avatar">
            <Avatar
              src={user.profile_img || "/logotubaba.png"}
              size="xl"
              className="ring-4 ring-primary-base/20 ring-offset-4 ring-offset-transparent shadow-2xl"
            />
            <button className="absolute bottom-2 right-2 p-2.5 bg-primary-base text-white rounded-xl shadow-lg hover:scale-110 active:scale-95 transition-all opacity-0 group-hover/avatar:opacity-100">
              <Camera size={16} />
            </button>
          </div>

          <div className="flex-1 text-center md:text-left space-y-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
                <Typography variant="display" className="font-black italic uppercase tracking-tight">
                  {user.name}
                </Typography>
                <Badge
                  variant="neumorph"
                  color={user.status === "active" ? "success" : "danger"}
                  className="uppercase font-black italic tracking-widest text-[10px]"
                >
                  {user.status}
                </Badge>
              </div>
              <Typography variant="body" className="text-text-muted font-bold tracking-widest uppercase text-xs">
                {user.role?.name || "Pegawai"} — {user.opd?.nama || "Pemerintah Kabupaten"}
              </Typography>
            </div>

            <div className="flex flex-wrap justify-center md:justify-start gap-4">
              <div className="flex items-center gap-2 px-4 py-2 bg-surface-secondary/30 rounded-2xl border border-white/5">
                <IdCard size={14} className="text-primary-base" />
                <span className="text-[10px] font-black uppercase tracking-widest text-text-secondary">NIP: {user.nip}</span>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 bg-surface-secondary/30 rounded-2xl border border-white/5">
                <Mail size={14} className="text-primary-base" />
                <span className="text-[10px] font-black uppercase tracking-widest text-text-secondary">{user.email}</span>
              </div>
            </div>
          </div>

          <Button variant="expel" className="rounded-2xl gap-2 h-12 px-6 hover:bg-primary-base hover:text-white transition-all">
            <Edit3 size={16} />
            <span className="font-bold uppercase tracking-widest text-[10px]">Edit Profil</span>
          </Button>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* 2. CAREER & ORGANIZATION DATA */}
        <div className="lg:col-span-2 space-y-8">
          <motion.div variants={itemVariants}>
            <Card variant="glass" className="h-full border-white/5">
              <div className="flex items-center gap-3 mb-8 border-b border-white/5 pb-4">
                <div className="p-2.5 bg-primary-base/10 rounded-xl text-primary-base">
                  <Briefcase size={20} />
                </div>
                <Typography variant="heading" className="font-black italic uppercase tracking-tight text-lg leading-none">
                  Data Kepegawaian & Karier
                </Typography>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <InfoItem icon={<Building2 />} label="Satuan Kerja / OPD" value={user.opd?.nama || "-"} />
                <InfoItem icon={<Award />} label="Jabatan Saat Ini" value={user.position?.name || "-"} />
                <InfoItem icon={<Shield />} label="Pangkat / Golongan" value={user.rank?.name || "-"} />
                <InfoItem icon={<UserIcon />} label="Username Sistem" value={user.username} />
              </div>

              <div className="mt-8 pt-8 border-t border-white/5">
                <div className="p-6 rounded-3xl bg-gradient-to-br from-primary-base/5 to-transparent border border-primary-base/10">
                  <div className="flex items-start gap-4">
                    <CheckCircle2 className="text-success-base shrink-0 mt-1" size={20} />
                    <div className="space-y-1">
                      <Typography variant="body" className="font-black uppercase tracking-wider text-[10px] text-primary-base">Status Verifikasi Pegawai</Typography>
                      <Typography variant="body" className="text-xs font-bold leading-relaxed text-text-secondary">
                        Data Anda telah terverifikasi secara digital oleh Bagian Organisasi & Kepegawaian Kabupaten Tulang Bawang Barat.
                      </Typography>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>
        </div>

        {/* 3. SECURITY SETTINGS */}
        <div className="space-y-8">
          <motion.div variants={itemVariants}>
            <Card variant="glass" className="h-full border-white/5 overflow-hidden">
              <div className="flex items-center gap-3 mb-8 border-b border-white/5 pb-4">
                <div className="p-2.5 bg-danger-base/10 rounded-xl text-danger-base">
                  <Lock size={20} />
                </div>
                <Typography variant="heading" className="font-black italic uppercase tracking-tight text-lg leading-none">
                  Keamanan Akun
                </Typography>
              </div>

              {!isChangingPassword ? (
                <div className="space-y-6">
                  <Typography variant="body" className="text-[xs] font-bold text-text-muted leading-relaxed">
                    Kami menyarankan Anda untuk mengganti kata sandi secara berkala demi menjaga keamanan akses data kedinasan.
                  </Typography>
                  <Button
                    variant="primary"
                    className="w-full h-12 rounded-2xl font-black uppercase tracking-[0.2em] italic text-[10px]"
                    onClick={() => setIsChangingPassword(true)}
                  >
                    Ganti Kata Sandi
                  </Button>
                </div>
              ) : (
                <form onSubmit={handlePasswordChange} className="space-y-5">
                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black uppercase tracking-widest text-text-muted ml-0.5">Sandi Saat Ini</label>
                      <Input
                        type="password"
                        placeholder="••••••••"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        className="h-11 rounded-xl bg-surface-secondary/30"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black uppercase tracking-widest text-text-muted ml-0.5">Sandi Baru</label>
                      <Input
                        type="password"
                        placeholder="••••••••"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="h-11 rounded-xl bg-surface-secondary/30"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black uppercase tracking-widest text-text-muted ml-0.5">Konfirmasi Sandi Baru</label>
                      <Input
                        type="password"
                        placeholder="••••••••"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="h-11 rounded-xl bg-surface-secondary/30"
                      />
                    </div>
                  </div>

                  <div className="flex gap-3 pt-2">
                    <Button
                      type="button"
                      variant="expel"
                      className="flex-1 h-12 rounded-2xl font-black uppercase tracking-widest text-[10px]"
                      onClick={() => setIsChangingPassword(false)}
                      disabled={isSaving}
                    >
                      Batal
                    </Button>
                    <Button
                      type="submit"
                      variant="primary"
                      className="flex-1 h-12 rounded-2xl font-black uppercase tracking-widest italic text-[10px]"
                      disabled={isSaving}
                    >
                      {isSaving ? <Loading size="sm" color="white" /> : "Simpan"}
                    </Button>
                  </div>
                </form>
              )}
            </Card>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}

// Helper Component for Info Items
function InfoItem({ icon, label, value }: { icon: React.ReactNode, label: string, value: string }) {
  return (
    <div className="flex items-start gap-4 p-4 rounded-3xl bg-surface-secondary/20 border border-white/5 hover:bg-surface-secondary/40 transition-colors duration-300">
      <div className="p-2 rounded-xl bg-white/5 text-primary-base opacity-70">
        {React.cloneElement(icon as React.ReactElement<{ size?: number }>, { size: 16 })}
      </div>
      <div className="space-y-1">
        <p className="text-[10px] font-black uppercase tracking-widest text-text-muted">{label}</p>
        <p className="text-sm font-bold text-text-primary tracking-tight leading-snug">{value}</p>
      </div>
    </div>
  );
}
