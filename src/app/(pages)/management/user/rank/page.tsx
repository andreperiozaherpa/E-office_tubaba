"use client";

import React, { useState, useMemo } from "react";
import { Plus, Award, Info, Save, Edit, Trash2, Star } from "lucide-react";
import {
    Button, Card, Typography, Badge,
    Table, TableRow, TableCell, TablePagination,
    Modal, SearchInput, Loading
} from "@/components/ui/Index";
import { useRanks } from "@/hooks/useRanks";
import { Rank } from "@/types/user";
import { toast } from "sonner";

export default function RankPage() {
    const { ranks, loading, error, addRank, editRank, removeRank } = useRanks();
    const [searchQuery, setSearchQuery] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedRank, setSelectedRank] = useState<Rank | null>(null);

    const [formName, setFormName] = useState("");
    const [formGolongan, setFormGolongan] = useState("");
    const [formRuang, setFormRuang] = useState("");
    const [formDesc, setFormDesc] = useState("");

    const filtered = useMemo(() => {
        return ranks.filter(r =>
            r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            r.golongan.toLowerCase().includes(searchQuery.toLowerCase()) ||
            r.ruang.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [ranks, searchQuery]);

    const itemsPerPage = 5;
    const totalPages = Math.ceil(filtered.length / itemsPerPage);
    const paginated = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

    const handleOpenModal = (rank?: Rank) => {
        if (rank) { 
            setSelectedRank(rank); 
            setFormName(rank.name); 
            setFormGolongan(rank.golongan); 
            setFormRuang(rank.ruang);
            setFormDesc(rank.description); 
        }
        else { 
            setSelectedRank(null); 
            setFormName(""); 
            setFormGolongan(""); 
            setFormRuang("");
            setFormDesc(""); 
        }
        setIsModalOpen(true);
    };
    const handleSave = async () => {
        if (!formName || !formGolongan || !formRuang) { toast.error("Nama, Golongan, dan Ruang wajib diisi!"); return; }
        
        const payload = { 
            name: formName, 
            golongan: formGolongan, 
            ruang: formRuang, 
            description: formDesc 
        };
        let res;

        if (selectedRank) {
            res = await editRank(selectedRank.id, payload);
        } else {
            res = await addRank(payload);
        }

        if (res.success) {
            toast.success(selectedRank ? "Pangkat diperbarui" : "Pangkat ditambahkan");
            setIsModalOpen(false);
        } else {
            toast.error(res?.error || "Gagal menyimpan pangkat");
        }
    };

    const handleDelete = async (id: string) => {
        const res = await removeRank(id);
        if (res.success) {
            toast.success("Pangkat dihapus");
        } else {
            toast.error(res?.error || "Gagal menghapus pangkat");
        }
    };

    if (loading) return <div className="flex justify-center p-20"><Loading /></div>;

    return (
        <div className="space-y-8 pb-10">
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="space-y-1">
                    <h1 className="text-3xl font-black italic uppercase tracking-tighter text-text-primary">
                        Daftar <span className="text-primary-base">Pangkat</span>
                    </h1>
                    <p className="text-[10px] font-bold text-text-muted uppercase tracking-[0.2em]">Manajemen Golongan & Kepangkatan ASN</p>
                </div>
                <Button variant="primary" onClick={() => handleOpenModal()} className="text-[10px] font-black uppercase tracking-widest px-6 !bg-primary-base text-white gap-2 shadow-neumorph">
                    <Plus size={16} /> Tambah Pangkat
                </Button>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card padding="sm" className="flex items-center gap-4 border-none shadow-neumorph">
                    <div className="w-12 h-12 rounded-xl bg-primary-base/10 text-primary-base flex items-center justify-center shadow-inner">
                        <Award size={24} />
                    </div>
                    <div>
                        <h3 className="text-2xl font-black italic text-text-primary">{ranks.length}</h3>
                        <p className="text-[9px] font-bold text-text-muted uppercase tracking-widest">Total Pangkat/Golongan</p>
                    </div>
                </Card>
            </div>

            <Card variant="standard" padding="lg" className="border-none shadow-neumorph">
                <div className="flex flex-col md:flex-row justify-between items-end mb-6 pb-6 border-b border-border-main/10 gap-4">
                    <div className="w-full md:w-1/3 space-y-2">
                        <span className="text-[10px] font-black uppercase text-text-muted ml-1">Cari Pangkat</span>
                        <SearchInput value={searchQuery} onChange={(v) => { setSearchQuery(v); setCurrentPage(1); }} placeholder="Cari nama atau golongan (misal: III/a)..." />
                    </div>
                </div>

                <Table
                    headers={["Golongan", "Ruang", "Nama Pangkat", "Deskripsi", "Aksi"]}
                    isEmpty={paginated.length === 0}
                    footer={totalPages > 0 && <TablePagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />}
                >
                    {paginated.map((rank, idx) => (
                        <TableRow key={rank.id} index={idx}>
                            <TableCell><Badge variant="neumorph" className="font-black text-[10px] px-3">{rank.golongan}</Badge></TableCell>
                            <TableCell><Badge variant="soft" color="info" className="font-black text-[10px] px-3 uppercase">{rank.ruang}</Badge></TableCell>
                            <TableCell className="font-bold text-text-primary uppercase text-xs">
                                <div className="flex items-center gap-2">
                                    <Star size={12} className="text-warning-base" />
                                    {rank.name}
                                </div>
                            </TableCell>
                            <TableCell className="text-xs text-text-muted italic max-w-xs truncate">{rank.description}</TableCell>
                            <TableCell>
                                <div className="flex gap-2">
                                    <Button variant="expel" className="!p-2.5 rounded-xl hover:text-primary-base" onClick={() => handleOpenModal(rank)}><Edit size={14} /></Button>
                                    <Button variant="expel" className="!p-2.5 rounded-xl hover:text-danger-base" onClick={() => handleDelete(rank.id)}><Trash2 size={14} /></Button>
                                </div>
                            </TableCell>
                        </TableRow>
                    ))}
                </Table>
            </Card>

            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={selectedRank ? "Edit Pangkat" : "Tambah Pangkat Baru"}>
                <div className="space-y-5">
                    <div className="p-3 bg-info-base/5 rounded-xl border border-info-base/20 flex gap-2 items-center">
                        <Info size={14} className="text-info-base shrink-0" />
                        <Typography variant="body" className="text-[10px] italic opacity-80">
                            Gunakan angka Romawi kapital untuk Golongan dan huruf kecil untuk Ruang (Contoh: IV/e).
                        </Typography>
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-[10px] font-black uppercase tracking-wider text-text-muted">Nama Pangkat *</label>
                        <input type="text" value={formName} onChange={e => setFormName(e.target.value)}
                            className="w-full h-10 px-4 rounded-xl text-xs font-bold bg-surface-secondary/20 shadow-neumorph-inset focus:outline-none focus:ring-1 focus:ring-primary-base/30 border-none"
                            placeholder="Cth: Pembina Utama" />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <label className="text-[10px] font-black uppercase tracking-wider text-text-muted">Golongan *</label>
                            <input type="text" value={formGolongan} onChange={e => setFormGolongan(e.target.value.toUpperCase())}
                                className="w-full h-10 px-4 rounded-xl text-xs font-bold bg-surface-secondary/20 shadow-neumorph-inset focus:outline-none focus:ring-1 focus:ring-primary-base/30 border-none text-center tracking-widest"
                                placeholder="IV" />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-[10px] font-black uppercase tracking-wider text-text-muted">Ruang *</label>
                            <input type="text" value={formRuang} onChange={e => setFormRuang(e.target.value.toLowerCase())}
                                className="w-full h-10 px-4 rounded-xl text-xs font-bold bg-surface-secondary/20 shadow-neumorph-inset focus:outline-none focus:ring-1 focus:ring-primary-base/30 border-none text-center"
                                placeholder="e" />
                        </div>
                    </div>
                    <div className="space-y-1.5">
                        <label className="text-[10px] font-black uppercase tracking-wider text-text-muted">Keterangan</label>
                        <textarea value={formDesc} onChange={e => setFormDesc(e.target.value)} rows={3}
                            className="w-full px-4 py-3 rounded-xl text-xs font-bold bg-surface-secondary/20 shadow-neumorph-inset focus:outline-none focus:ring-1 focus:ring-primary-base/30 border-none resize-none"
                            placeholder="Keterangan singkat tentang pangkat ini..." />
                    </div>
                    <div className="pt-2 flex gap-3 border-t border-border-main/10">
                        <Button variant="ghost" className="flex-1" onClick={() => setIsModalOpen(false)}>Batal</Button>
                        <Button variant="primary" className="flex-1 !bg-primary-base text-white gap-2" onClick={handleSave}><Save size={16} /> {selectedRank ? "Simpan Perubahan" : "Tambah Pangkat"}</Button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}
