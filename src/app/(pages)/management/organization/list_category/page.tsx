"use client";

import React, { useState, useMemo } from "react";
import { Plus, Tags, Info, Save, Edit, Trash2, Search } from "lucide-react";
import {
    Button, Card, Typography, Badge,
    Table, TableRow, TableCell, TablePagination,
    Modal, SearchInput, Loading
} from "@/components/ui/Index";
import { useCategories } from "@/hooks/useCategories";
import { OrgCategory } from "@/types/opd";
import { toast } from "sonner";
import { confirmDelete } from "@/utils/swalHelper";

export default function ListCategoryPage() {
    const { categories, loading, error, addCategory, editCategory, removeCategory } = useCategories();
    const [searchQuery, setSearchQuery] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState<OrgCategory | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [formName, setFormName] = useState("");
    const [formDesc, setFormDesc] = useState("");

    const filtered = useMemo(() => {
        return categories.filter(c => c.name.toLowerCase().includes(searchQuery.toLowerCase()));
    }, [categories, searchQuery]);

    const itemsPerPage = 5;
    const totalPages = Math.ceil(filtered.length / itemsPerPage);
    const paginated = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

    const handleOpenModal = (cat?: OrgCategory) => {
        if (cat) { setSelectedCategory(cat); setFormName(cat.name); setFormDesc(cat.description); }
        else { setSelectedCategory(null); setFormName(""); setFormDesc(""); }
        setIsModalOpen(true);
    };

    const handleSave = async () => {
        if (!formName) { toast.error("Nama Kategori wajib diisi!"); return; }

        setIsSubmitting(true);
        const payload = { name: formName, description: formDesc };

        let result;
        if (selectedCategory) {
            result = await editCategory(selectedCategory.id, payload);
        } else {
            result = await addCategory(payload);
        }

        setIsSubmitting(false);
        if (result.success) {
            toast.success(selectedCategory ? "Kategori berhasil diperbarui" : "Kategori berhasil ditambahkan");
            setIsModalOpen(false);
        } else {
            toast.error(result.error || "Gagal menyimpan kategori");
        }
    };

    const handleDelete = async (id: string | number) => {
        const resultSwal = await confirmDelete("Hapus Kategori?", "Data kategori ini akan dihapus secara permanen!");

        if (resultSwal.isConfirmed) {
            const result = await removeCategory(id);
            if (result.success) {
                toast.success("Kategori berhasil dihapus");
            } else {
                toast.error(result.error || "Gagal menghapus kategori");
            }
        }
    };

    if (loading) return <div className="flex justify-center p-20"><Loading /></div>;

    return (
        <div className="space-y-8 pb-10">
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="space-y-1">
                    <h1 className="text-3xl font-black italic uppercase tracking-tighter text-text-primary">
                        Daftar <span className="text-primary-base">Kategori</span>
                    </h1>
                    <p className="text-[10px] font-bold text-text-muted uppercase tracking-[0.2em]">Kategorisasi Jenis Organisasi Perangkat Daerah</p>
                </div>
                <Button variant="primary" onClick={() => handleOpenModal()} className="text-[10px] font-black uppercase tracking-widest px-6 !bg-primary-base text-white gap-2 shadow-neumorph">
                    <Plus size={16} /> Tambah Kategori
                </Button>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card padding="sm" className="flex items-center gap-4 border-none shadow-neumorph">
                    <div className="w-12 h-12 rounded-xl bg-primary-base/10 text-primary-base flex items-center justify-center shadow-inner">
                        <Tags size={24} />
                    </div>
                    <div>
                        <h3 className="text-2xl font-black italic text-text-primary">{categories.length}</h3>
                        <p className="text-[9px] font-bold text-text-muted uppercase tracking-widest">Total Kategori</p>
                    </div>
                </Card>
            </div>

            <Card variant="standard" padding="lg" className="border-none shadow-neumorph">
                <div className="mb-6 pb-6 border-b border-border-main/10">
                    <div className="w-full md:w-1/3 space-y-2">
                        <span className="text-[10px] font-black uppercase text-text-muted ml-1">Cari Kategori</span>
                        <SearchInput value={searchQuery} onChange={(v) => { setSearchQuery(v); setCurrentPage(1); }} placeholder="Cari nama kategori..." />
                    </div>
                </div>

                <Table
                    headers={["Nama Kategori", "Deskripsi", "Aksi"]}
                    isEmpty={paginated.length === 0}
                    footer={totalPages > 0 && <TablePagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />}
                >
                    {paginated.map((cat, idx) => (
                        <TableRow key={cat.id} index={idx}>
                            <TableCell className="font-bold text-text-primary uppercase text-xs">
                                <Badge variant="glass" color="info" className="mr-3 font-black text-[9px]">{cat.id}</Badge>
                                {cat.name}
                            </TableCell>
                            <TableCell className="text-xs text-text-muted italic max-w-md">{cat.description}</TableCell>
                            <TableCell>
                                <div className="flex gap-2">
                                    <Button variant="expel" className="!p-2.5 rounded-xl hover:text-primary-base" onClick={() => handleOpenModal(cat)}><Edit size={14} /></Button>
                                    <Button variant="expel" className="!p-2.5 rounded-xl hover:text-danger-base" onClick={() => handleDelete(cat.id)}><Trash2 size={14} /></Button>
                                </div>
                            </TableCell>
                        </TableRow>
                    ))}
                </Table>
            </Card>

            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={selectedCategory ? `Edit Kategori — ${selectedCategory.name}` : "Tambah Kategori Baru"}>
                <div className="space-y-5">
                    <div className="space-y-1.5">
                        <label className="text-[10px] font-black uppercase tracking-wider text-text-muted">Nama Kategori *</label>
                        <input type="text" value={formName} onChange={e => setFormName(e.target.value)}
                            className="w-full h-10 px-4 rounded-xl text-xs font-bold bg-surface-secondary/20 shadow-neumorph-inset focus:outline-none focus:ring-1 focus:ring-primary-base/30 border-none"
                            placeholder="Cth: Dinas Daerah" />
                    </div>
                    <div className="space-y-1.5">
                        <label className="text-[10px] font-black uppercase tracking-wider text-text-muted">Deskripsi</label>
                        <textarea value={formDesc} onChange={e => setFormDesc(e.target.value)} rows={4}
                            className="w-full px-4 py-3 rounded-xl text-xs font-bold bg-surface-secondary/20 shadow-neumorph-inset focus:outline-none focus:ring-1 focus:ring-primary-base/30 border-none resize-none"
                            placeholder="Jelaskan definisi dan cakupan kategori ini dalam sistem..." />
                    </div>
                    <div className="pt-2 flex gap-3 border-t border-border-main/10">
                        <Button variant="ghost" className="flex-1" onClick={() => setIsModalOpen(false)}>Batal</Button>
                        <Button variant="primary" className="flex-1 !bg-primary-base text-white gap-2" onClick={handleSave} disabled={isSubmitting}>
                            {isSubmitting ? <Loading size="sm" /> : <Save size={16} />}
                            {selectedCategory ? (isSubmitting ? "Menyimpan..." : "Simpan Perubahan") : (isSubmitting ? "Menambahkan..." : "Tambah Kategori")}
                        </Button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}
