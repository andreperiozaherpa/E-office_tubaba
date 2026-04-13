"use client";

import React, { useState, useMemo } from "react";
import { Plus, ListFilter, Info, Save, Edit, Trash2, Search } from "lucide-react";
import {
    Button, Card, Typography, Badge,
    Table, TableRow, TableCell, TablePagination,
    Modal, SearchInput, Loading
} from "@/components/ui/Index";
import { useCareerTypes } from "@/hooks/useCareerTypes";
import { CareerType } from "@/types/user";
import { toast } from "sonner";

export default function CareerTypesPage() {
    const { careerTypes, loading, error, addCareerType, editCareerType, removeCareerType } = useCareerTypes();
    const [searchQuery, setSearchQuery] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedCareer, setSelectedCareer] = useState<CareerType | null>(null);

    const [formName, setFormName] = useState("");
    const [formDesc, setFormDesc] = useState("");

    const filtered = useMemo(() => {
        return careerTypes.filter(c => c.name.toLowerCase().includes(searchQuery.toLowerCase()));
    }, [careerTypes, searchQuery]);

    const itemsPerPage = 5;
    const totalPages = Math.ceil(filtered.length / itemsPerPage);
    const paginated = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

    const handleOpenModal = (career?: CareerType) => {
        if (career) { setSelectedCareer(career); setFormName(career.name); setFormDesc(career.description); }
        else { setSelectedCareer(null); setFormName(""); setFormDesc(""); }
        setIsModalOpen(true);
    };
    const handleSave = async () => {
        if (!formName) { toast.error("Nama Jenis Jabatan wajib diisi!"); return; }
        
        const payload = { name: formName, description: formDesc };
        let res;

        if (selectedCareer) {
            res = await editCareerType(selectedCareer.id, payload);
        } else {
            res = await addCareerType(payload);
        }

        if (res.success) {
            toast.success(selectedCareer ? "Jenis Jabatan diperbarui" : "Jenis Jabatan ditambahkan");
            setIsModalOpen(false);
        } else {
            toast.error(res?.error || "Gagal menyimpan jenis jabatan");
        }
    };

    const handleDelete = async (id: string) => {
        const res = await removeCareerType(id);
        if (res.success) {
            toast.success("Jenis dihapus");
        } else {
            toast.error(res?.error || "Gagal menghapus jenis");
        }
    };

    if (loading) return <div className="flex justify-center p-20"><Loading /></div>;

    return (
        <div className="space-y-8 pb-10">
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="space-y-1">
                    <h1 className="text-3xl font-black italic uppercase tracking-tighter text-text-primary">
                        Jenis <span className="text-primary-base">Jabatan</span>
                    </h1>
                    <p className="text-[10px] font-bold text-text-muted uppercase tracking-[0.2em]">Kategorisasi Jenis Jabatan Pegawai ASN</p>
                </div>
                <Button variant="primary" onClick={() => handleOpenModal()} className="text-[10px] font-black uppercase tracking-widest px-6 !bg-primary-base text-white gap-2 shadow-neumorph">
                    <Plus size={16} /> Tambah Jenis
                </Button>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card padding="sm" className="flex items-center gap-4 border-none shadow-neumorph">
                    <div className="w-12 h-12 rounded-xl bg-primary-base/10 text-primary-base flex items-center justify-center shadow-inner">
                        <ListFilter size={24} />
                    </div>
                    <div>
                        <h3 className="text-2xl font-black italic text-text-primary">{careerTypes.length}</h3>
                        <p className="text-[9px] font-bold text-text-muted uppercase tracking-widest">Total Jenis Jabatan</p>
                    </div>
                </Card>
            </div>

            <Card variant="standard" padding="lg" className="border-none shadow-neumorph">
                <div className="mb-6 pb-6 border-b border-border-main/10">
                    <div className="w-full md:w-1/3 space-y-2">
                        <span className="text-[10px] font-black uppercase text-text-muted ml-1">Cari Jenis</span>
                        <SearchInput value={searchQuery} onChange={(v) => { setSearchQuery(v); setCurrentPage(1); }} placeholder="Cari nama jenis jabatan..." />
                    </div>
                </div>

                <Table
                    headers={["Nama Jenis Jabatan", "Deskripsi", "Aksi"]}
                    isEmpty={paginated.length === 0}
                    footer={totalPages > 0 && <TablePagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />}
                >
                    {paginated.map((career, idx) => (
                        <TableRow key={career.id} index={idx}>
                            <TableCell className="font-bold text-text-primary uppercase text-xs">{career.name}</TableCell>
                            <TableCell className="text-xs text-text-muted italic max-w-md">{career.description}</TableCell>
                            <TableCell>
                                <div className="flex gap-2">
                                    <Button variant="expel" className="!p-2.5 rounded-xl hover:text-primary-base" onClick={() => handleOpenModal(career)}><Edit size={14} /></Button>
                                    <Button variant="expel" className="!p-2.5 rounded-xl hover:text-danger-base" onClick={() => handleDelete(career.id)}><Trash2 size={14} /></Button>
                                </div>
                            </TableCell>
                        </TableRow>
                    ))}
                </Table>
            </Card>

            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={selectedCareer ? "Edit Jenis Jabatan" : "Tambah Jenis Baru"}>
                <div className="space-y-5">
                    <div className="space-y-1.5">
                        <label className="text-[10px] font-black uppercase tracking-wider text-text-muted">Nama Jenis Jabatan *</label>
                        <input type="text" value={formName} onChange={e => setFormName(e.target.value)}
                            className="w-full h-10 px-4 rounded-xl text-xs font-bold bg-surface-secondary/20 shadow-neumorph-inset focus:outline-none focus:ring-1 focus:ring-primary-base/30 border-none"
                            placeholder="Cth: Jabatan Fungsional Tertentu" />
                    </div>
                    <div className="space-y-1.5">
                        <label className="text-[10px] font-black uppercase tracking-wider text-text-muted">Deskripsi</label>
                        <textarea value={formDesc} onChange={e => setFormDesc(e.target.value)} rows={4}
                            className="w-full px-4 py-3 rounded-xl text-xs font-bold bg-surface-secondary/20 shadow-neumorph-inset focus:outline-none focus:ring-1 focus:ring-primary-base/30 border-none resize-none"
                            placeholder="Jelaskan karakteristik dan cakupan jenis jabatan ini..." />
                    </div>
                    <div className="pt-2 flex gap-3 border-t border-border-main/10">
                        <Button variant="ghost" className="flex-1" onClick={() => setIsModalOpen(false)}>Batal</Button>
                        <Button variant="primary" className="flex-1 !bg-primary-base text-white gap-2" onClick={handleSave}><Save size={16} /> {selectedCareer ? "Simpan Perubahan" : "Tambah Jenis"}</Button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}
