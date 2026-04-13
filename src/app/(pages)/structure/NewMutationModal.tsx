"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
    ArrowLeftRight, X, Landmark, MapPin,
    Briefcase, Trophy, FileText
} from "lucide-react";
import {
    Button, Select, Modal
} from "@/components/ui/Index";
import { FileUploadDropzone } from "@/components/ui/molecule/FileUploadDropzone";
import { useUser } from "@/hooks/useUser";
import { usePlacements } from "@/hooks/usePlacements";
import { useOPDs } from "@/hooks/useOPDs";
import { useUPTDs } from "@/hooks/useUPTDs";
import { usePositions } from "@/hooks/usePositions";
import { useRanks } from "@/hooks/useRanks";
import { toast } from "sonner";

interface NewMutationModalProps {
    isOpen: boolean;
    onClose: () => void;
    userId: string | null;
}

export default function NewMutationModal({ isOpen, onClose, userId }: NewMutationModalProps) {
    const { user } = useUser(userId || undefined);
    const { recordPlacement } = usePlacements(userId || undefined);
    const { opds } = useOPDs();
    const { uptds } = useUPTDs();
    const { positions } = usePositions();
    const { ranks } = useRanks();

    // Form State
    const [selectedOpd, setSelectedOpd] = useState("");
    const [selectedUptd, setSelectedUptd] = useState("");
    const [selectedPosition, setSelectedPosition] = useState("");
    const [selectedRank, setSelectedRank] = useState("");
    const [skJabatanNumber, setSkJabatanNumber] = useState("");
    const [skJabatanDate, setSkJabatanDate] = useState("");
    const [skJabatanTmt, setSkJabatanTmt] = useState(new Date().toISOString().split("T")[0]);
    const [skJabatanEndDate, setSkJabatanEndDate] = useState("");
    const [skFileJabatan, setSkFileJabatan] = useState("");
    const [skFileJabatanURL, setSkFileJabatanURL] = useState("");

    const [skPangkatNumber, setSkPangkatNumber] = useState("");
    const [skPangkatDate, setSkPangkatDate] = useState("");
    const [skPangkatTmt, setSkPangkatTmt] = useState(new Date().toISOString().split("T")[0]);
    const [skPangkatEndDate, setSkPangkatEndDate] = useState("");
    const [skFilePangkat, setSkFilePangkat] = useState("");
    const [skFilePangkatURL, setSkFilePangkatURL] = useState("");

    const [description, setDescription] = useState("");

    // SYNC DATA: Auto-populate when user is loaded
    useEffect(() => {
        if (user && isOpen) {
            setSelectedOpd(user.opd_id || "");
            setSelectedUptd(user.uptd_id || "");
            setSelectedPosition(user.jabatan_id || "");
            setSelectedRank(user.pangkat_id || "");
        }
    }, [user, isOpen]);

    // Options
    const opdOptions = useMemo(() => opds.map(o => ({ label: o.nama, value: o.id })), [opds]);
    const uptdOptions = useMemo(() =>
        uptds.filter(u => u.opd_id === selectedOpd).map(u => ({ label: u.nama, value: u.id })),
        [uptds, selectedOpd]
    );
    const positionOptions = useMemo(() => positions.map(p => ({ label: p.name, value: p.id })), [positions]);
    const rankOptions = useMemo(() => ranks.map(r => ({ label: `${r.name} (${r.golongan}/${r.ruang})`, value: r.id })), [ranks]);

    const handleSave = async () => {
        if (!selectedOpd || !selectedPosition || !selectedRank) {
            toast.error("OPD, Jabatan, dan Pangkat wajib dipilih!");
            return;
        }

        const res = await recordPlacement({
            opd_id: selectedOpd,
            uptd_id: selectedUptd || undefined,
            jabatan_id: selectedPosition,
            pangkat_id: selectedRank,
            sk_jabatan_number: skJabatanNumber,
            sk_jabatan_date: (skJabatanDate && skJabatanDate.trim()) ? new Date(skJabatanDate).toISOString() : undefined,
            sk_jabatan_tmt: (skJabatanTmt && skJabatanTmt.trim()) ? new Date(skJabatanTmt).toISOString() : undefined,
            sk_jabatan_end_date: (skJabatanEndDate && skJabatanEndDate.trim()) ? new Date(skJabatanEndDate).toISOString() : undefined,
            sk_file_jabatan: skFileJabatan,
            sk_file_jabatan_url: skFileJabatanURL,
            sk_pangkat_number: skPangkatNumber,
            sk_pangkat_date: (skPangkatDate && skPangkatDate.trim()) ? new Date(skPangkatDate).toISOString() : undefined,
            sk_pangkat_tmt: (skPangkatTmt && skPangkatTmt.trim()) ? new Date(skPangkatTmt).toISOString() : undefined,
            sk_pangkat_end_date: (skPangkatEndDate && skPangkatEndDate.trim()) ? new Date(skPangkatEndDate).toISOString() : undefined,
            sk_file_pangkat: skFilePangkat,
            sk_file_pangkat_url: skFilePangkatURL,
            description: description,
            is_current: true
        });

        if (res.success) {
            toast.success("Penempatan baru berhasil dicatat!");
            onClose();
            // Reset form
            setSelectedOpd(""); setSelectedUptd(""); setSelectedPosition("");
            setSelectedRank("");
            setSkJabatanNumber(""); setSkJabatanDate(""); setSkJabatanTmt(""); setSkJabatanEndDate("");
            setSkFileJabatan(""); setSkFileJabatanURL("");
            setSkPangkatNumber(""); setSkPangkatDate(""); setSkPangkatTmt(""); setSkPangkatEndDate("");
            setSkFilePangkat(""); setSkFilePangkatURL("");
            setDescription("");
        } else {
            toast.error("Gagal mencatat penempatan: " + res.error);
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={user ? `Mutasi Pegawai — ${user.name}` : "Memuat Data..."}
            size="xl"
            hideHeader={true}
        >
            <div className="flex flex-col h-[85vh]">
                <div className="p-10 border-b border-border-main/5 bg-gradient-to-r from-success-base/5 to-primary-base/5 flex justify-between items-center">
                    <div className="flex items-center gap-6">
                        <div className="w-16 h-16 rounded-3xl bg-primary-base text-white flex items-center justify-center shadow-lg ring-4 ring-primary-base/10 transition-transform hover:rotate-12">
                            <ArrowLeftRight size={32} />
                        </div>
                        <div className="space-y-1">
                            <h2 className="text-2xl font-black italic text-text-primary tracking-tighter uppercase leading-none">Pencatatan Mutasi</h2>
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

                <div className="flex-1 overflow-y-auto custom-scrollbar">
                    <div className="p-10 space-y-10">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                            <div className="space-y-6">
                                <div className="flex items-center gap-3">
                                    <div className="w-1 h-4 bg-primary-base rounded-full" />
                                    <span className="text-[10px] font-black uppercase text-text-muted tracking-widest italic">Penempatan & Unit Kerja</span>
                                </div>

                                <div className="space-y-4 p-8 rounded-[40px] bg-surface-secondary/5 border border-border-main/5">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-text-muted ml-1 flex items-center gap-1.5">
                                            <Landmark size={12} className="text-primary-base" /> Unit Kerja Induk (OPD)
                                        </label>
                                        <Select value={selectedOpd} onChange={setSelectedOpd} options={opdOptions} placeholder="Pilih OPD..." className="neumorph-select" />
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-text-muted ml-1 flex items-center gap-1.5">
                                            <MapPin size={12} className="text-success-base" /> Unit Pelaksana Teknis (UPTD)
                                        </label>
                                        <Select value={selectedUptd} onChange={setSelectedUptd} options={uptdOptions} placeholder="Non-UPTD / Pilih UPTD..." disabled={!selectedOpd} className="neumorph-select" />
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-text-muted ml-1 flex items-center gap-1.5">
                                            <Briefcase size={12} className="text-warning-base" /> Jabatan Struktural / Fungsional
                                        </label>
                                        <Select value={selectedPosition} onChange={setSelectedPosition} options={positionOptions} placeholder="Pilih Jabatan..." className="neumorph-select" />
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-text-muted ml-1 flex items-center gap-1.5">
                                            <Trophy size={12} className="text-info-base" /> Pangkat / Golongan
                                        </label>
                                        <Select value={selectedRank} onChange={setSelectedRank} options={rankOptions} placeholder="Pilih Pangkat..." className="neumorph-select" />
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-6">
                                <div className="flex items-center gap-3">
                                    <div className="w-1 h-4 bg-success-base rounded-full" />
                                    <span className="text-[10px] font-black uppercase text-text-muted tracking-widest italic">Dokumen SK Mutasi</span>
                                </div>

                                <div className="space-y-6">
                                    {/* JABATAN SK GROUP */}
                                    <div className="p-5 rounded-3xl bg-primary-base/[0.02] border border-primary-base/5 space-y-4">
                                        <div className="flex items-center gap-2 mb-1">
                                            <div className="w-1.5 h-1.5 rounded-full bg-primary-base" />
                                            <p className="text-[10px] font-black uppercase tracking-widest text-primary-base italic">Atribut SK Jabatan</p>
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <label className="text-[9px] font-black uppercase tracking-widest text-text-muted ml-0.5">No. SK</label>
                                                <input type="text" value={skJabatanNumber} onChange={e => setSkJabatanNumber(e.target.value)} className="w-full h-10 px-4 rounded-xl text-xs font-bold bg-surface shadow-neumorph-inset border-none font-mono" placeholder="Nomor SK..." />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-[9px] font-black uppercase tracking-widest text-text-muted ml-0.5">Tgl. SK</label>
                                                <input type="date" value={skJabatanDate} onChange={e => setSkJabatanDate(e.target.value)} className="w-full h-10 px-4 rounded-xl text-xs font-bold bg-surface shadow-neumorph-inset border-none" />
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <label className="text-[9px] font-black uppercase tracking-widest text-primary-base ml-0.5">TMT Jabatan *</label>
                                                <input type="date" value={skJabatanTmt} onChange={e => setSkJabatanTmt(e.target.value)} className="w-full h-10 px-4 rounded-xl text-xs font-bold bg-surface shadow-neumorph-inset border-none ring-1 ring-primary-base/10" />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-[9px] font-black uppercase tracking-widest text-text-muted ml-0.5">Berakhir SK</label>
                                                <input type="date" value={skJabatanEndDate} onChange={e => setSkJabatanEndDate(e.target.value)} className="w-full h-10 px-4 rounded-xl text-xs font-bold bg-surface shadow-neumorph-inset border-none" />
                                            </div>
                                        </div>
                                        <div className="space-y-4 pt-1">
                                            <FileUploadDropzone
                                                label="Berkas SK Jabatan"
                                                currentFileName={skFileJabatan}
                                                currentFileUrl={skFileJabatanURL}
                                                onUploadSuccess={(filename, url) => {
                                                    setSkFileJabatan(filename);
                                                    setSkFileJabatanURL(url);
                                                }}
                                            />
                                        </div>
                                    </div>

                                    {/* PANGKAT SK GROUP */}
                                    <div className="p-5 rounded-3xl bg-warning-base/[0.02] border border-warning-base/5 space-y-4">
                                        <div className="flex items-center gap-2 mb-1">
                                            <div className="w-1.5 h-1.5 rounded-full bg-warning-base" />
                                            <p className="text-[10px] font-black uppercase tracking-widest text-warning-base italic">Atribut SK Pangkat</p>
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <label className="text-[9px] font-black uppercase tracking-widest text-text-muted ml-0.5">No. SK</label>
                                                <input type="text" value={skPangkatNumber} onChange={e => setSkPangkatNumber(e.target.value)} className="w-full h-10 px-4 rounded-xl text-xs font-bold bg-surface shadow-neumorph-inset border-none font-mono" placeholder="Nomor SK..." />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-[9px] font-black uppercase tracking-widest text-text-muted ml-0.5">Tgl. SK</label>
                                                <input type="date" value={skPangkatDate} onChange={e => setSkPangkatDate(e.target.value)} className="w-full h-10 px-4 rounded-xl text-xs font-bold bg-surface shadow-neumorph-inset border-none" />
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <label className="text-[9px] font-black uppercase tracking-widest text-warning-base ml-0.5">TMT Pangkat *</label>
                                                <input type="date" value={skPangkatTmt} onChange={e => setSkPangkatTmt(e.target.value)} className="w-full h-10 px-4 rounded-xl text-xs font-bold bg-surface shadow-neumorph-inset border-none ring-1 ring-warning-base/10" />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-[9px] font-black uppercase tracking-widest text-text-muted ml-0.5">Berakhir SK</label>
                                                <input type="date" value={skPangkatEndDate} onChange={e => setSkPangkatEndDate(e.target.value)} className="w-full h-10 px-4 rounded-xl text-xs font-bold bg-surface shadow-neumorph-inset border-none" />
                                            </div>
                                        </div>
                                        <div className="space-y-4 pt-1">
                                            <FileUploadDropzone
                                                label="Berkas SK Pangkat"
                                                currentFileName={skFilePangkat}
                                                currentFileUrl={skFilePangkatURL}
                                                onUploadSuccess={(filename, url) => {
                                                    setSkFilePangkat(filename);
                                                    setSkFilePangkatURL(url);
                                                }}
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-text-muted ml-1 flex items-center gap-1.5 italic">
                                            <FileText size={12} className="text-text-muted opacity-40" /> Catatan Mutasi / Keterangan Tambahan
                                        </label>
                                        <textarea
                                            value={description}
                                            onChange={e => setDescription(e.target.value)}
                                            rows={2}
                                            className="w-full p-4 rounded-2xl text-[11px] font-bold bg-surface shadow-neumorph-inset border-none focus:ring-2 focus:ring-primary-base/20 transition-all resize-none leading-relaxed"
                                            placeholder="Berikan keterangan tambahan jika diperlukan..."
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="flex gap-4 pt-6 border-t border-border-main/5">
                            <Button variant="expel" className="flex-1 text-[10px] uppercase font-black tracking-widest h-14 rounded-2xl" onClick={onClose}>Batal</Button>
                            <Button variant="primary" className="flex-[2] !bg-primary-base text-white text-[12px] font-black uppercase tracking-widest shadow-neumorph h-14 rounded-2xl" onClick={handleSave}>Simpan Mutasi</Button>
                        </div>
                    </div>
                </div>
            </div>
        </Modal>
    );
}
