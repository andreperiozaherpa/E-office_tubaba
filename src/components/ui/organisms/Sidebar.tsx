"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Radiation, LogOut, Settings2, Menu, X } from "lucide-react";
import { NavMenu, Avatar, Button, ThemeToggle, Card, Typography } from "@/components/ui/Index";
import Image from "next/image";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";

export const Sidebar = ({ menuItems }: { menuItems: any[] }) => {
    const [isMobileOpen, setIsMobileOpen] = useState(false);
    const { user, logout } = useAuth();
    const router = useRouter();
    const closeSidebar = () => setIsMobileOpen(false);

    return (
        <>
            {/* MOBILE & TABLET TRIGGER */}
            <div
                className={`lg:hidden fixed z-[110] transition-all duration-300 top-[12px] md:top-[16px] left-4 md:left-8 
        ${isMobileOpen ? "opacity-0 pointer-events-none scale-90" : "opacity-100 scale-100"}
    `}
            >
                <button
                    onClick={() => setIsMobileOpen(true)}
                    className="w-10 h-10 md:w-12 md:h-12 flex items-center justify-center bg-surface shadow-neumorph border border-white/5 rounded-xl md:rounded-2xl hover:text-[var(--theme-base)] active:scale-95 transition-all"
                >
                    <Menu className="text-text-primary size-5 md:size-6" />
                </button>
            </div>

            {/* BACKDROP */}
            <AnimatePresence>
                {isMobileOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setIsMobileOpen(false)}
                        className="fixed inset-0 bg-black/40 backdrop-blur-md z-[90] lg:hidden"
                    />
                )}
            </AnimatePresence>

            {/* SIDEBAR ASIDE */}
            <aside
                className={` fixed left-0 top-0 h-screen z-[100] select-none bg-surface border-r border-border-main/5 flex flex-col transition-all duration-[var(--duration-smooth)] ease-[var(--ease-guway)] w-72 lg:w-72 2xl:w-80 4xl:w-96 ${isMobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
                `}
            >
                {/* BRANDING SECTION dengan Tombol Close Internal untuk Mobile */}
                <div className="p-8 flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-3 select-none">
                        {/* 1. LOGO CONTAINER (Hitung sesuai gambar: Background Hitam & Ikon Emas) */}
                        <div
                            className=" relative w-12 h-12  bg-black rounded-[18px]  overflow-hidden  flex-shrink-0 shadow-neumorph flex items-center justify-center "
                        >
                            <Image
                                src="/logotubaba.png"
                                alt="Tubaba Logo"
                                fill
                                sizes="48px"
                                priority
                                className="object-contain p-2.5"
                            />
                        </div>

                        {/* 2. TEXT SECTION (GUWAY di atas, TUBABA di bawah) */}
                        <div className="flex flex-col justify-center">
                            {/* Sub-brand GUWAY: Warna Oker/Emas Gelap, Spasi lebar */}
                            <span
                                className="text-[10px] font-bold tracking-[0.35em] leading-none mb-1.5 text-[var(--theme-base)]">
                                GUWAY
                            </span>

                            {/* Brand Utama TUBABA: Font sangat tebal (Black/Heavy), Hitam */}
                            <h1 className="text-2xl font-black tracking-tighter text-text-primary leading-none uppercase">
                                Tubaba
                            </h1>
                        </div>
                    </div>

                    {/* Tombol Close Khusus Mobile di dalam Sidebar */}
                    <button
                        onClick={() => setIsMobileOpen(false)}
                        className="lg:hidden p-2 text-text-muted hover:text-[var(--theme-base)] transition-colors"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* SCROLLABLE CONTENT */}
                <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-6">
                    <div className="px-3 flex justify-center w-full">
                        <ThemeToggle />
                    </div>
                    <div className="pb-6">
                        <NavMenu
                            onItemClick={closeSidebar}
                            items={menuItems} />
                    </div>
                </div>

                {/* USER PROFILE SECTION - ENHANCED PREMIUM UI */}
                <div className="p-6 mt-auto border-t border-border-main/5 bg-gradient-to-t from-surface-secondary/20 to-transparent shrink-0 relative overflow-hidden">
                    <div className="absolute bottom-0 right-0 w-32 h-32 bg-primary-base/5 blur-[60px] rounded-full pointer-events-none" />

                    <Card variant="glass" padding="none" className="relative z-10 p-4 border-white/5 shadow-neumorph-inset bg-surface/40 overflow-hidden group">
                        {/* Status Header */}
                        <div className="flex items-center gap-4 mb-4">
                            <div className="relative">
                                <Avatar
                                    src={user?.url_profile_img || ""}
                                    size="md"
                                    className="ring-2 ring-white/5 shadow-lg"
                                />
                                <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-surface rounded-full flex items-center justify-center shadow-sm">
                                    <div className="w-2 h-2 bg-success-base rounded-full animate-pulse shadow-[0_0_8px_var(--success-glow)]" />
                                </div>
                            </div>

                            <div className="flex-1 min-w-0">
                                <Typography variant="overline" className="text-primary-base block mb-0.5">
                                    {user?.role?.name || "Pegawai"}
                                </Typography>
                                <Typography variant="body" className="font-black italic truncate uppercase tracking-tight !text-[11px] block leading-none">
                                    {user?.name || "Admin System"}
                                </Typography>
                            </div>

                            <Button
                                variant="expel"
                                className="w-9 h-9 !p-0 rounded-2xl shrink-0 hover:bg-primary-base/10 hover:text-primary-base transition-all active:scale-90"
                                onClick={() => {
                                    router.push("/profile");
                                    closeSidebar();
                                }}
                            >
                                <Settings2 size={16} />
                            </Button>
                        </div>

                        {/* Logout Button - Deep Sunken Style */}
                        <Button
                            variant="danger"
                            className="w-full h-10 justify-center gap-3 rounded-[20px] shadow-neumorph transition-all active:scale-[0.98] group/btn overflow-hidden relative"
                            onClick={() => logout()}
                        >
                            <div className="absolute inset-0 bg-white/5 opacity-0 group-hover/btn:opacity-100 transition-opacity" />
                            <LogOut size={14} className="group-hover/btn:-translate-x-1 transition-transform relative z-10" />
                            <span className="font-black uppercase tracking-[0.25em] italic text-[9px] relative z-10 text-white">LOGOUT</span>
                        </Button>
                    </Card>
                </div>
            </aside>
        </>
    );
};