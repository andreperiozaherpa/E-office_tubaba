"use client";

import React, { useState, useEffect } from "react";
import {
    Mail, FileEdit, Send, Inbox, FileCheck,
    Clock, FilePlus, TrendingUp, LogOut
} from "lucide-react";
import { Button, Card, Badge, Chart, Loading, Typography } from "@/components/ui/Index";
import { motion } from "framer-motion";

import { useDashboard } from "@/hooks/useDashboard";

export default function Dashboard() {
    const { stats, loading, error } = useDashboard();
    const [themeColor, setThemeColor] = useState('#a855f7'); // Default purple

    // Ambil warna tema dinamis dari CSS Variable
    useEffect(() => {
        const style = getComputedStyle(document.documentElement);
        const color = style.getPropertyValue('--primary-base').trim();
        if (color) setThemeColor(color);
    }, []);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <Loading size="lg" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-8 text-center bg-danger-base/5 border border-danger-base/20 rounded-[var(--border-radius)]">
                <Typography variant="heading" className="text-danger-base mb-2">Error</Typography>
                <Typography variant="body" className="text-text-muted">{error}</Typography>
                <Button variant="primary" className="mt-4" onClick={() => window.location.reload()}>Muat Ulang</Button>
            </div>
        );
    }

    const officeStatsItems = React.useMemo(() => [
        { 
            label: "Surat Masuk", 
            value: stats?.total_incoming || 0, 
            icon: Inbox, 
            trend: stats?.total_incoming ? `${stats.total_incoming} Total` : "Kosong", 
            isNew: (stats?.total_incoming || 0) > 0 
        },
        { 
            label: "Draft Surat", 
            value: stats?.total_drafts || 0, 
            icon: FileEdit, 
            trend: stats?.total_drafts ? "Dalam Draft" : "Siap Buat", 
            isNew: false 
        },
        { 
            label: "Disposisi Aktif", 
            value: stats?.total_disposition || 0, 
            icon: Mail, 
            trend: stats?.total_disposition ? "Perlu Respon" : "Selesai", 
            isNew: (stats?.total_disposition || 0) > 0 
        },
    ], [stats]);

    return (
        <div className="space-y-10 pb-10">
            {/* 1. HEADER SECTION */}
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="space-y-1">
                    <h1 className="text-3xl font-black italic uppercase tracking-tighter text-text-primary">
                        Guway <span className="text-[var(--theme-base)]">E-Office</span>
                    </h1>
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-success-base animate-pulse shadow-[0_0_8px_var(--success-glow)]" />
                        <p className="text-[10px] font-bold text-text-muted uppercase tracking-[0.2em]">Surat Menyurat v1.0</p>
                    </div>
                </div>
                <Button variant="expel" className="text-[10px] font-black uppercase tracking-widest px-6 !bg-[var(--theme-base)] text-white gap-2">
                    <FilePlus size={14} /> Buat Surat Baru
                </Button>
            </header>

            {/* 2. STATS GRID */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
                {officeStatsItems.map((stat, i) => (
                    <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
                        <Card className="group hover-tactile p-6 shadow-neumorph border border-white/5 bg-surface relative overflow-hidden">
                            <div className="flex justify-between items-start relative z-10">
                                <div className="space-y-3">
                                    <div className="w-10 h-10 rounded-xl bg-surface shadow-neumorph flex items-center justify-center text-text-muted group-hover:text-[var(--theme-base)] transition-colors">
                                        <stat.icon size={20} />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black text-text-muted uppercase tracking-widest">{stat.label}</p>
                                        <h3 className="text-2xl font-black italic text-text-primary mt-1">{stat.value}</h3>
                                    </div>
                                </div>
                                {stat.isNew && <Badge variant="neumorph" size="sm" className="rounded-lg italic">{stat.trend}</Badge>}
                            </div>
                        </Card>
                    </motion.div>
                ))}
            </div>

            {/* 3. CHART & ANALYTICS SECTION */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                {/* GRAFIK ANALITIK (Glass Effect) */}
                <Chart
                    type="bar"
                    title="Histori Surat"
                    data={[
                        stats?.total_incoming || 0, 
                        stats?.total_outgoing || 0, 
                        stats?.total_drafts || 0,
                        (stats?.total_incoming || 0) + (stats?.total_outgoing || 0)
                    ]}
                    labels={['Masuk', 'Keluar', 'Draft', 'Total']}
                    trend="Aktual"
                    className="xl:col-span-2"
                />

                {/* Doughnut Chart untuk Kategori */}
                <Chart
                    type="doughnut"
                    title="Kategori Dokumen"
                    subtitle="Distribusi Dokumen Sistem"
                    data={[
                        stats?.total_incoming || 0, 
                        stats?.total_outgoing || 0, 
                        stats?.total_drafts || 0
                    ]}
                    labels={['Surat Masuk', 'Surat Keluar', 'Draft Surat']}
                    height={300}
                />

                {/* STATUS PEMBUATAN */}
                <Card className="shadow-neumorph p-8 border border-white/5 flex flex-col">
                    <h2 className="text-sm font-black italic uppercase tracking-widest text-text-primary mb-8">
                        Status <span className="text-[var(--theme-base)]">Tugas</span>
                    </h2>
                    <div className="space-y-6">
                        <div className="p-4 shadow-neumorph-inset rounded-2xl bg-surface-secondary/20">
                            <div className="flex justify-between items-center mb-2">
                                <span className="text-[9px] font-black uppercase text-text-muted">Review & Approval</span>
                                <span className="text-[10px] font-black text-[var(--theme-base)]">
                                    {stats?.pending_task ? 'Perlu Tindakan' : 'Selesai'}
                                </span>
                            </div>
                            <div className="h-1.5 w-full bg-surface-secondary shadow-inner rounded-full overflow-hidden">
                                { /* Logika: Jika ada pending task, progres belum 100% */ }
                                <div 
                                    className="h-full bg-[var(--theme-base)] rounded-full shadow-[0_0_8px_var(--theme-glow)] transition-all duration-1000" 
                                    style={{ width: stats?.pending_task === 0 && stats?.total_incoming !== 0 ? '100%' : stats?.pending_task ? '45%' : '0%' }}
                                />
                            </div>
                        </div>
                        <div className="space-y-4">
                            <div className="flex items-center gap-3">
                                <Clock size={14} className="text-warning-base" />
                                <span className="text-[10px] font-bold text-text-secondary uppercase">
                                    {stats?.pending_task || 0} Tugas Menunggu
                                </span>
                            </div>
                            <div className="flex items-center gap-3">
                                <FileCheck size={14} className="text-success-base" />
                                <span className="text-[10px] font-bold text-text-secondary uppercase">
                                    {stats?.total_outgoing || 0} Surat Selesai
                                </span>
                            </div>
                            <div className="flex items-center gap-3">
                                <LogOut size={14} className="text-primary-base rotate-180" />
                                <span className="text-[10px] font-bold text-text-secondary uppercase">
                                    {stats?.total_disposition || 0} Disposisi Aktif
                                </span>
                            </div>
                        </div>
                        <Button variant="inset" className="w-full mt-4 text-[9px] font-black uppercase tracking-widest py-4">
                            Unduh Laporan Harian
                        </Button>
                    </div>
                </Card>
            </div>
        </div>
    );
}