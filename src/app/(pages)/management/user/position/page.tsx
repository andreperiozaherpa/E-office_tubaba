"use client";

import React, { useState, useMemo } from "react";
import { Plus, Briefcase, Info, Save, Edit, Trash2 } from "lucide-react";
import {
    Button, Card, Typography, Badge,
    Table, TableRow, TableCell, TablePagination,
    Modal, SearchInput, Loading, Select
} from "@/components/ui/Index";
import { usePositions } from "@/hooks/usePositions";
import { useCareerTypes } from "@/hooks/useCareerTypes";
import { Position } from "@/types/user";
import { toast } from "sonner";

export default function PositionPage() {
    const { positions, loading, error, addPosition, editPosition, removePosition } = usePositions();
    const { careerTypes } = useCareerTypes();
    const [searchQuery, setSearchQuery] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedPosition, setSelectedPosition] = useState<Position | null>(null);

    // Form State
    const [formName, setFormName] = useState("");
    const [formType, setFormType] = useState<"struktural" | "fungsional">("struktural");
    const [formLevel, setFormLevel] = useState("");
    const [formSubLevel, setFormSubLevel] = useState("");
    const [formStatus, setFormStatus] = useState<"active" | "inactive">("active");

    const filtered = useMemo(() => {
        return positions.filter(p =>
            p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.level.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.sub_level.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [positions, searchQuery]);

    const itemsPerPage = 5;
    const totalPages = Math.ceil(filtered.length / itemsPerPage);
    const paginated = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

    const handleOpenModal = (pos?: Position) => {
        if (pos) { 
            setSelectedPosition(pos); 
            setFormName(pos.name); 
            setFormType(pos.type); 
            setFormLevel(pos.level); 
            setFormSubLevel(pos.sub_level);
            setFormStatus(pos.status); 
        }
        else { 
            setSelectedPosition(null); 
            setFormName(""); 
            setFormType("struktural"); 
            setFormLevel(""); 
            setFormSubLevel("");
            setFormStatus("active"); 
        }
        setIsModalOpen(true);
    };
    const handleSave = async () => {
        if (!formName) { toast.error("Nama Jabatan wajib diisi!"); return; }
        
        const payload = { 
            name: formName, 
            type: formType, 
            level: formLevel, 
            sub_level: formSubLevel, 
            status: formStatus 
        };
        let res;

        if (selectedPosition) {
            res = await editPosition(selectedPosition.id, payload);
        } else {
            res = await addPosition(payload);
        }

        if (res.success) {
            toast.success(selectedPosition ? "Jabatan diperbarui" : "Jabatan ditambahkan");
            setIsModalOpen(false);
        } else {
            toast.error(res?.error || "Gagal menyimpan jabatan");
        }
    };

    const handleDelete = async (id: string) => {
        const res = await removePosition(id);
        if (res.success) {
            toast.success("Jabatan dihapus");
        } else {
            toast.error(res?.error || "Gagal menghapus jabatan");
        }
    };

    if (loading) return <div className="flex justify-center p-20"><Loading /></div>;

    return (
        <div className="space-y-8 pb-10">
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="space-y-1">
                    <h1 className="text-3xl font-black italic uppercase tracking-tighter text-text-primary">
                        Daftar <span className="text-primary-base">Jabatan</span>
                    </h1>
                    <p className="text-[10px] font-bold text-text-muted uppercase tracking-[0.2em]">Manajemen Jabatan Struktural & Fungsional</p>
                </div>
                <Button variant="primary" onClick={() => handleOpenModal()} className="text-[10px] font-black uppercase tracking-widest px-6 !bg-primary-base text-white gap-2 shadow-neumorph">
                    <Plus size={16} /> Tambah Jabatan
                </Button>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <Card padding="sm" className="flex items-center gap-4 border-none shadow-neumorph">
                    <div className="w-12 h-12 rounded-xl bg-primary-base/10 text-primary-base flex items-center justify-center shadow-inner">
                        <Briefcase size={24} />
                    </div>
                    <div>
                        <h3 className="text-2xl font-black italic text-text-primary">{positions.length}</h3>
                        <p className="text-[9px] font-bold text-text-muted uppercase tracking-widest">Total Jabatan</p>
                    </div>
                </Card>
            </div>

            <Card variant="standard" padding="lg" className="border-none shadow-neumorph">
                <div className="flex flex-col md:flex-row justify-between items-end mb-6 pb-6 border-b border-border-main/10 gap-4">
                    <div className="w-full md:w-1/3 space-y-2">
                        <span className="text-[10px] font-black uppercase text-text-muted ml-1">Cari Jabatan</span>
                        <SearchInput value={searchQuery} onChange={(v) => { setSearchQuery(v); setCurrentPage(1); }} placeholder="Cari nama atau jenjang jabatan..." />
                    </div>
                </div>

                <Table
                    headers={["Nama Jabatan", "Tipe", "Level", "Sub Level", "Status", "Aksi"]}
                    isEmpty={paginated.length === 0}
                    footer={totalPages > 0 && <TablePagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />}
                >
                    {paginated.map((pos, idx) => (
                        <TableRow key={pos.id} index={idx}>
                            <TableCell className="font-bold text-text-primary uppercase text-xs">{pos.name}</TableCell>
                            <TableCell>
                                <Badge variant="soft" color={pos.type === 'struktural' ? 'info' : 'warning'} className="text-[9px] uppercase font-black">
                                    {pos.type}
                                </Badge>
                            </TableCell>
                            <TableCell className="text-xs text-text-muted font-bold tracking-tight">{pos.level}</TableCell>
                            <TableCell className="text-xs text-text-muted font-bold tracking-tight uppercase">
                                <Badge variant="glass" color="muted" className="text-[9px]">{pos.sub_level}</Badge>
                            </TableCell>
                            <TableCell><Badge variant="soft" color={pos.status === 'active' ? 'success' : 'muted'} className="text-[9px] uppercase">{pos.status}</Badge></TableCell>
                            <TableCell>
                                <div className="flex gap-2">
                                    <Button variant="expel" className="!p-2.5 rounded-xl hover:text-primary-base" onClick={() => handleOpenModal(pos)}><Edit size={14} /></Button>
                                    <Button variant="expel" className="!p-2.5 rounded-xl hover:text-danger-base" onClick={() => handleDelete(pos.id)}><Trash2 size={14} /></Button>
                                </div>
                            </TableCell>
                        </TableRow>
                    ))}
                </Table>
            </Card>

            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={selectedPosition ? "Edit Jabatan" : "Tambah Jabatan Baru"}>
                <div className="space-y-5">
                    <div className="space-y-1.5">
                        <label className="text-[10px] font-black uppercase tracking-wider text-text-muted">Nama Jabatan *</label>
                        <input type="text" value={formName} onChange={e => setFormName(e.target.value)}
                            className="w-full h-10 px-4 rounded-xl text-xs font-bold bg-surface-secondary/20 shadow-neumorph-inset focus:outline-none focus:ring-1 focus:ring-primary-base/30 border-none"
                            placeholder="Cth: Kepala Dinas" />
                    </div>
                    <div className="space-y-1.5">
                        <label className="text-[10px] font-black uppercase tracking-wider text-text-muted">Tipe Jabatan</label>
                        <Select 
                            options={careerTypes.map(c => ({ label: c.name, value: c.name.toLowerCase() }))} 
                            value={formType} 
                            onChange={v => setFormType(v as "struktural" | "fungsional")} 
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <label className="text-[10px] font-black uppercase tracking-wider text-text-muted">Level / Jenjang</label>
                            <input type="text" value={formLevel} onChange={e => setFormLevel(e.target.value)}
                                className="w-full h-10 px-4 rounded-xl text-xs font-bold bg-surface-secondary/20 shadow-neumorph-inset focus:outline-none focus:ring-1 focus:ring-primary-base/30 border-none"
                                placeholder="Cth: II atau Kepala Daerah" />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-[10px] font-black uppercase tracking-wider text-text-muted">Sub Level</label>
                            <input type="text" value={formSubLevel} onChange={e => setFormSubLevel(e.target.value)}
                                className="w-full h-10 px-4 rounded-xl text-xs font-bold bg-surface-secondary/20 shadow-neumorph-inset focus:outline-none focus:ring-1 focus:ring-primary-base/30 border-none"
                                placeholder="Cth: b atau -" />
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-[10px] font-black uppercase tracking-wider text-text-muted">Status</label>
                        <Select options={[{ label: "Aktif", value: "active" }, { label: "Non-Aktif", value: "inactive" }]} value={formStatus} onChange={v => setFormStatus(v as "active" | "inactive")} />
                    </div>
                    <div className="pt-2 flex gap-3 border-t border-border-main/10">
                        <Button variant="ghost" className="flex-1" onClick={() => setIsModalOpen(false)}>Batal</Button>
                        <Button variant="primary" className="flex-1 !bg-primary-base text-white gap-2" onClick={handleSave}><Save size={16} /> {selectedPosition ? "Simpan Perubahan" : "Tambah Jabatan"}</Button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}
