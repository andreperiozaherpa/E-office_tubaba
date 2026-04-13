"use client";

import React, { useState, useMemo } from "react";
import {
    History, X, Briefcase, Award, Building2,
    ChevronRight, ArrowLeftRight, CheckCircle2,
    Edit, FileText, Trophy, Hash, Search
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Button, Card, Typography, Badge,
    Loading, Modal
} from "@/components/ui/Index";
import { placementService } from "@/services/placementService";
import { useUser } from "@/hooks/useUser";
import { usePlacements } from "@/hooks/usePlacements";
import { toast } from "sonner";
import MySwal, { swalCustomStyles } from "@/utils/swalHelper";

interface PlacementHistoryModalProps {
    isOpen: boolean;
    onClose: () => void;
    userId: string | null;
    onEdit?: (placement: any) => void;
    onRefresh?: () => void;
}

export default function PlacementHistoryModal({ isOpen, onClose, userId, onEdit, onRefresh }: PlacementHistoryModalProps) {
    const { user, refresh: refreshUser } = useUser(userId || undefined);
    const { history, loading: historyLoading, refresh: refreshHistory } = usePlacements(userId || undefined);
    const [selectedHistoryId, setSelectedHistoryId] = useState<string | null>(null);
    const [activatingId, setActivatingId] = useState<string | null>(null);

    const selectedHistoryItem = useMemo(() =>
        history.find(h => h.id === selectedHistoryId),
        [history, selectedHistoryId]
    );

    console.log("Child: Modal Rendered. onEdit prop is:", typeof onEdit);

    const handleActivate = async (placement: any) => {
        const result = await MySwal.fire({
            title: "Aktifkan Penempatan?",
            text: "Penempatan ini akan menjadi status aktif pegawai. Data Profil Pegawai akan diperbarui otomatis.",
            icon: "question",
            showCancelButton: true,
            confirmButtonText: "Ya, Aktifkan",
            cancelButtonText: "Batal",
            customClass: {
                ...swalCustomStyles,
                confirmButton: swalCustomStyles.confirmButton.replace("bg-danger-base", "bg-primary-base").replace("hover:bg-danger-hover", "hover:bg-primary-hover")
            },
            buttonsStyling: false
        });

        if (result.isConfirmed) {
            try {
                setActivatingId(placement.id);
                if (!userId) return;
                await placementService.activatePlacement(userId, placement.id);
                toast.success("Penempatan berhasil diaktifkan!");

                // Refresh all related data
                await Promise.all([
                    refreshUser(),
                    refreshHistory(),
                ]);

                if (onRefresh) onRefresh();
            } catch (error: any) {
                toast.error("Gagal mengaktifkan penempatan: " + error.message);
            } finally {
                setActivatingId(null);
            }
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={user ? `Riwayat Penempatan — ${user.name}` : "Memuat Riwayat..."}
            size="full"
            hideHeader={true}
        >
            <div className="flex flex-col h-[85vh]">
                <div className="p-10 border-b border-border-main/5 bg-gradient-to-r from-surface to-surface-secondary/20 flex justify-between items-center">
                    <div className="flex items-center gap-6">
                        <div className="w-16 h-16 rounded-3xl bg-primary-base/5 flex items-center justify-center text-primary-base shadow-inner ring-1 ring-primary-base/20">
                            <History size={32} />
                        </div>
                        <div className="space-y-1">
                            <h2 className="text-2xl font-black italic text-text-primary tracking-tighter uppercase leading-none">Riwayat Penempatan</h2>
                            <p className="text-[10px] font-black text-text-muted uppercase tracking-widest flex items-center gap-2 italic">
                                <span className="text-primary-base">{user?.name}</span>
                                <span className="opacity-30">/</span>
                                <span className="opacity-60">{user?.nip}</span>
                            </p>
                        </div>
                    </div>
                    <Button variant="expel" className="!p-4 rounded-2xl bg-surface shadow-neumorph hover:scale-105 transition-all text-text-muted hover:text-error-base" onClick={onClose}>
                        <X size={24} />
                    </Button>
                </div>

                <div className="flex-1 overflow-hidden">
                    <div className="grid grid-cols-1 lg:grid-cols-2 h-full">
                        <div className="p-10 border-r border-border-main/5 bg-surface-secondary/5 overflow-y-auto custom-scrollbar">
                            <div className="flex items-center gap-3 mb-8">
                                <div className="w-1 h-4 bg-primary-base rounded-full" />
                                <span className="text-[10px] font-black uppercase text-text-muted tracking-widest italic">Timeline Penempatan</span>
                            </div>

                            {historyLoading ? (
                                <div className="h-[400px] flex flex-col items-center justify-center space-y-4 opacity-40 italic">
                                    <Loading size="lg" />
                                    <p className="text-[10px] font-black uppercase tracking-widest">Mengambil Catatan Riwayat...</p>
                                </div>
                            ) : history.length === 0 ? (
                                <div className="h-[400px] flex flex-col items-center justify-center space-y-4 opacity-20 italic grayscale">
                                    <History size={64} />
                                    <p className="text-[10px] font-black uppercase tracking-widest text-center">Belum ada catatan riwayat mutasi.</p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {history.map((item) => (
                                        <Card
                                            key={item.id}
                                            className={`group relative p-4 rounded-[24px] border-none shadow-neumorph transition-all hover:scale-[1.01] cursor-pointer hover:bg-primary-base/[0.02] ${item.is_current ? 'ring-1 ring-primary-base/20' : 'bg-surface opacity-80'}`}
                                            onClick={() => setSelectedHistoryId(item.id)}
                                        >
                                            <div className="flex justify-between items-center gap-4">
                                                <div className="flex items-center gap-4 min-w-0">
                                                    <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${item.is_current ? 'bg-primary-base text-white shadow-lg' : 'bg-surface-secondary/20 text-text-muted shadow-inner'}`}>
                                                        <Briefcase size={18} />
                                                    </div>
                                                    <div className="space-y-0.5 min-w-0">
                                                        <Typography variant="heading" className="text-xs font-black uppercase italic tracking-tight text-text-primary">
                                                            {item.position?.name || "N/A"}
                                                        </Typography>
                                                        <div className="flex items-center gap-3">
                                                            <div className="flex items-center gap-1 text-[8px] font-bold text-primary-base uppercase tracking-widest">
                                                                <Award size={8} /> {item.rank?.name || "N/A"}
                                                            </div>
                                                            <div className="flex items-center gap-1 text-[8px] font-bold text-text-muted uppercase tracking-widest leading-none">
                                                                <Building2 size={8} /> {item.opd?.nama || "N/A"}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="shrink-0 flex items-center gap-4">
                                                    <div className="text-[8px] font-black italic uppercase text-text-muted opacity-60 text-right space-y-0.5">
                                                        <p>
                                                            {(() => {
                                                                const displayDate = item.sk_jabatan_tmt || item.sk_pangkat_tmt || item.created_at;
                                                                if (!displayDate) return "---";
                                                                try {
                                                                    const dateObj = new Date(displayDate);
                                                                    return `${new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'short' }).format(dateObj)} ${dateObj.getFullYear()}`;
                                                                } catch (e) {
                                                                    return "---";
                                                                }
                                                            })()}
                                                        </p>
                                                        <p className="text-[7px] text-primary-base opacity-40">TMT Berlaku</p>
                                                    </div>
                                                    <ChevronRight size={14} className="text-text-muted opacity-20 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                                                </div>
                                            </div>
                                        </Card>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="p-10 bg-surface overflow-y-auto custom-scrollbar flex flex-col">
                            <AnimatePresence mode="wait">
                                {selectedHistoryId && selectedHistoryItem ? (
                                    <motion.div
                                        key={selectedHistoryId}
                                        initial={{ opacity: 0, x: 20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: -20 }}
                                        className="h-full"
                                    >
                                        <Card className="p-8 rounded-[40px] shadow-neumorph-inset bg-surface-secondary/5 border-none relative h-fit group">
                                            <div className="absolute top-0 right-0 p-4 opacity-5">
                                                <FileText size={120} />
                                            </div>

                                            <div className="flex justify-between items-start mb-8">
                                                <Button
                                                    variant="expel"
                                                    className="!p-2.5 rounded-xl text-primary-base hover:bg-primary-base/5"
                                                    onClick={() => setSelectedHistoryId(null)}
                                                >
                                                    <ArrowLeftRight size={16} className="rotate-180" />
                                                </Button>
                                                <div className="flex items-center">
                                                    {selectedHistoryItem.is_current ? (
                                                        <Badge variant="soft" color="success" className="rounded-full px-4 py-1.5 text-[8px] font-black uppercase tracking-widest ring-1 ring-success-base/30">
                                                            Status: Aktif Saat Ini
                                                        </Badge>
                                                    ) : (
                                                        <Button
                                                            variant="primary"
                                                            className="!px-6 !py-2 rounded-xl bg-primary-base/10 text-primary-base hover:bg-primary-base hover:text-white transition-all shadow-neumorph border-none font-black uppercase text-[8px] tracking-widest flex items-center gap-2"
                                                            onClick={() => handleActivate(selectedHistoryItem)}
                                                            disabled={activatingId === selectedHistoryItem.id}
                                                        >
                                                            {activatingId === selectedHistoryItem.id ? (
                                                                <Loading size="sm" />
                                                            ) : (
                                                                <CheckCircle2 size={12} />
                                                            )}
                                                            Aktifkan Sekarang
                                                        </Button>
                                                    )}
                                                </div>
                                                <Button
                                                    variant="primary"
                                                    className="relative z-50 !p-2.5 rounded-xl bg-warning-600 text-white hover:bg-warning-700 transition-all shadow-lg border-none"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        if (onEdit) {
                                                            onEdit(selectedHistoryItem);
                                                        }
                                                    }}
                                                    title="Edit History"
                                                    disabled={activatingId === selectedHistoryItem.id}
                                                >
                                                    <Edit size={16} />
                                                </Button>

                                            </div>

                                            <div className="space-y-8">
                                                <div className="space-y-2">
                                                    <p className="text-[10px] font-black uppercase text-primary-base italic tracking-widest">Detail Penempatan</p>
                                                    <h3 className="text-3xl font-black italic text-text-primary leading-tight uppercase tracking-tighter">
                                                        {selectedHistoryItem.position?.name}
                                                    </h3>
                                                    <div className="flex items-center gap-3 text-sm font-black text-text-muted uppercase italic tracking-tight opacity-60">
                                                        <Trophy size={16} /> {selectedHistoryItem.rank?.name} ({selectedHistoryItem.rank?.golongan}/{selectedHistoryItem.rank?.ruang})
                                                    </div>
                                                </div>

                                                <div className="grid grid-cols-2 gap-8 py-6 border-y border-border-main/5">
                                                    <div className="space-y-4">
                                                        <div className="space-y-1">
                                                            <p className="text-[9px] font-black uppercase text-text-muted tracking-widest flex items-center gap-1.5"><Hash size={10} /> SK Jabatan</p>
                                                            <p className="text-xs font-black text-text-primary uppercase font-mono">{selectedHistoryItem.sk_jabatan_number || "---"}</p>
                                                            <div className="flex flex-wrap gap-x-3 gap-y-1 mt-1 text-[8px] font-bold text-text-muted uppercase italic">
                                                                {selectedHistoryItem.sk_jabatan_date && <span>SK: {new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'short' }).format(new Date(selectedHistoryItem.sk_jabatan_date))}</span>}
                                                                {selectedHistoryItem.sk_jabatan_tmt && <span className="text-primary-base">TMT: {new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'short' }).format(new Date(selectedHistoryItem.sk_jabatan_tmt))}</span>}
                                                                {selectedHistoryItem.sk_jabatan_end_date && <span className="text-error-base">Akhir: {new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'short' }).format(new Date(selectedHistoryItem.sk_jabatan_end_date))}</span>}
                                                            </div>
                                                            {selectedHistoryItem.sk_file_jabatan_url && (
                                                                <a href={selectedHistoryItem.sk_file_jabatan_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 mt-2 text-[9px] font-black text-primary-base bg-primary-base/5 px-2 py-1 rounded-lg hover:bg-primary-base/10 transition-all">
                                                                    <FileText size={10} /> Lihat Berkas SK
                                                                </a>
                                                            )}
                                                        </div>
                                                    </div>
                                                    <div className="space-y-4">
                                                        <div className="space-y-1">
                                                            <p className="text-[9px] font-black uppercase text-text-muted tracking-widest flex items-center gap-1.5"><Hash size={10} /> SK Pangkat</p>
                                                            <p className="text-xs font-black text-primary-base uppercase font-mono">{selectedHistoryItem.sk_pangkat_number || "---"}</p>
                                                            <div className="flex flex-wrap gap-x-3 gap-y-1 mt-1 text-[8px] font-bold text-text-muted uppercase italic">
                                                                {selectedHistoryItem.sk_pangkat_date && <span>SK: {new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'short' }).format(new Date(selectedHistoryItem.sk_pangkat_date))}</span>}
                                                                {selectedHistoryItem.sk_pangkat_tmt && <span className="text-warning-base">TMT: {new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'short' }).format(new Date(selectedHistoryItem.sk_pangkat_tmt))}</span>}
                                                                {selectedHistoryItem.sk_pangkat_end_date && <span className="text-error-base">Akhir: {new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'short' }).format(new Date(selectedHistoryItem.sk_pangkat_end_date))}</span>}
                                                            </div>
                                                            {selectedHistoryItem.sk_file_pangkat_url && (
                                                                <a href={selectedHistoryItem.sk_file_pangkat_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 mt-2 text-[9px] font-black text-warning-base bg-warning-base/5 px-2 py-1 rounded-lg hover:bg-warning-base/10 transition-all">
                                                                    <FileText size={10} /> Lihat Berkas SK
                                                                </a>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="space-y-3">
                                                    <p className="text-[9px] font-black uppercase text-text-muted tracking-widest flex items-center gap-1.5"><Building2 size={10} /> Lingkungan Kerja</p>
                                                    <div className="p-4 rounded-2xl bg-surface/40 shadow-inner">
                                                        <p className="text-[11px] font-black text-text-primary uppercase">{selectedHistoryItem.opd?.nama}</p>
                                                        {selectedHistoryItem.uptd && (
                                                            <p className="text-[9px] font-bold text-primary-base uppercase tracking-widest mt-1 italic">{selectedHistoryItem.uptd.nama}</p>
                                                        )}
                                                    </div>
                                                </div>

                                                {selectedHistoryItem.description && (
                                                    <div className="space-y-2">
                                                        <p className="text-[9px] font-black uppercase text-text-muted tracking-widest italic opacity-60">Catatan Administratif</p>
                                                        <div className="p-5 rounded-3xl bg-surface/50 border border-border-main/5 italic text-[10px] font-bold text-text-primary leading-relaxed relative overflow-hidden">
                                                            <div className="absolute top-0 left-0 w-1 h-full bg-primary-base opacity-20" />
                                                            "{selectedHistoryItem.description}"
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </Card>
                                    </motion.div>
                                ) : (
                                    <motion.div
                                        key="empty"
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        className="h-full flex flex-col items-center justify-center text-center space-y-6 opacity-20 grayscale"
                                    >
                                        <div className="w-24 h-24 rounded-full bg-surface-secondary/20 flex items-center justify-center text-text-muted shadow-inner ring-4 ring-white/10">
                                            <Search size={40} />
                                        </div>
                                        <div className="space-y-1">
                                            <h4 className="text-base font-black uppercase text-text-primary">Pilih Item Riwayat</h4>
                                            <p className="text-[10px] font-bold text-text-muted uppercase tracking-widest max-w-[200px]">Klik salah satu kartu di sebelah kiri untuk melihat detail mutasi.</p>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>
                </div>
            </div>
        </Modal>
    );
}
