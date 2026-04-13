"use client";

import React, { useState, useMemo } from "react";
import { Plus, Building2, MapPin, Phone, Info, Save, Edit, Trash2, Building } from "lucide-react";
import {
    Button, Card, Typography, Badge,
    Table, TableRow, TableCell, TablePagination,
    Modal, SearchInput, Loading, Select
} from "@/components/ui/Index";
import { useUPTDs } from "@/hooks/useUPTDs";
import { useOPDs } from "@/hooks/useOPDs";
import { UPTD, OPD } from "@/types/opd";
import { toast } from "sonner";
import { confirmDelete } from "@/utils/swalHelper";

export default function ListUptdPage() {
    const { uptds, loading, error, addUPTD, editUPTD, removeUPTD } = useUPTDs();
    const { opds, loading: loadingOPDs, error: errorOPDs } = useOPDs();
    const [searchQuery, setSearchQuery] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedUPTD, setSelectedUPTD] = useState<UPTD | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Form State
    const [formNama, setFormNama] = useState("");
    const [formKode, setFormKode] = useState("");
    const [formAlamat, setFormAlamat] = useState("");
    const [formTelepon, setFormTelepon] = useState("");
    const [formEmail, setFormEmail] = useState("");
    const [formParentId, setFormParentId] = useState("");
    const [formParentName, setFormParentName] = useState("");
    const [formStatus, setFormStatus] = useState<OPD["status"]>("active");
    const [formTipe, setFormTipe] = useState("utama");

    const filtered = useMemo(() => {
        return uptds.filter(u =>
            u.nama.toLowerCase().includes(searchQuery.toLowerCase()) ||
            u.kode.toLowerCase().includes(searchQuery.toLowerCase()) ||
            u.parent_opd_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            u.tipe?.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [uptds, searchQuery]);

    const itemsPerPage = 5;
    const totalPages = Math.ceil(filtered.length / itemsPerPage);
    const paginated = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

    const opdOptions = useMemo(() => {
        return opds.map(o => {
            const label = o.nama || (o as any).Nama || o.kode || "No Name";
            // Sangat agresif mencari ID apa pun formatnya
            const id = (o as any).id || (o as any).ID || (o as any).Id || (o as any).uuid || (o as any).UUID || (o as any).uid;
            return { label, value: id || "" };
        });
    }, [opds]);

    const handleOpenModal = (u?: UPTD) => {
        if (u) {
            setSelectedUPTD(u);
            setFormNama(u.nama); setFormKode(u.kode); setFormAlamat(u.alamat);
            setFormTelepon(u.telepon); setFormEmail(u.email || "");
            setFormParentId(u.opd_id || ""); setFormParentName(u.parent_opd_name || "");
            setFormStatus(u.status);
            setFormTipe(u.tipe || "");
        } else {
            setSelectedUPTD(null);
            setFormNama(""); setFormKode(""); setFormAlamat(""); setFormTelepon("");
            setFormEmail(""); setFormParentId(""); setFormParentName("");
            setFormStatus("" as any);
            setFormTipe("");
        }
        setIsModalOpen(true);
    };

    const handleSave = async () => {
        console.log("DEBUG: Final Save Check", {
            name: formNama,
            indukOpdId: formParentId,
        });

        if (!formNama.trim()) {
            toast.error("Nama UPTD wajib diisi!");
            return;
        }
        if (!formParentId) {
            toast.error("Silakan pilih Induk OPD terlebih dahulu!");
            return;
        }

        setIsSubmitting(true);
        const payload = {
            nama: formNama,
            kode: formKode,
            alamat: formAlamat,
            telepon: formTelepon,
            email: formEmail,
            opd_id: formParentId, // Backend menggunakan opd_id untuk UPTD
            status: formStatus,
            tipe: formTipe
        };

        let result;
        if (selectedUPTD) {
            result = await editUPTD(selectedUPTD.id, payload);
        } else {
            result = await addUPTD(payload);
        }

        setIsSubmitting(false);
        if (result.success) {
            toast.success(selectedUPTD ? "UPTD berhasil diperbarui" : "UPTD baru berhasil ditambahkan");
            setIsModalOpen(false);
        } else {
            toast.error(result.error || "Gagal menyimpan data UPTD");
        }
    };

    const handleDelete = async (id: string) => {
        const resultSwal = await confirmDelete("Hapus UPTD?", "Data UPTD yang dihapus tidak dapat dikembalikan!");

        if (resultSwal.isConfirmed) {
            const result = await removeUPTD(id);
            if (result.success) {
                toast.success("UPTD berhasil dihapus");
            } else {
                toast.error(result.error || "Gagal menghapus UPTD");
            }
        }
    };

    if (loading) return <div className="flex justify-center p-20"><Loading /></div>;

    return (
        <div className="space-y-8 pb-10">
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="space-y-1">
                    <h1 className="text-3xl font-black italic uppercase tracking-tighter text-text-primary">
                        Daftar <span className="text-primary-base">UPTD</span>
                    </h1>
                    <p className="text-[10px] font-bold text-text-muted uppercase tracking-[0.2em]">Manajemen Unit Pelaksana Teknis Daerah / Kantor</p>
                </div>
                <Button variant="primary" onClick={() => handleOpenModal()} className="text-[10px] font-black uppercase tracking-widest px-6 !bg-primary-base text-white gap-2 shadow-neumorph">
                    <Plus size={16} /> Tambah UPTD
                </Button>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card padding="sm" className="flex items-center gap-4 border-none shadow-neumorph">
                    <div className="w-12 h-12 rounded-xl bg-primary-base/10 text-primary-base flex items-center justify-center shadow-inner">
                        <Building size={24} />
                    </div>
                    <div>
                        <h3 className="text-2xl font-black italic text-text-primary">{uptds.length}</h3>
                        <p className="text-[9px] font-bold text-text-muted uppercase tracking-widest">Total UPTD/Kantor</p>
                    </div>
                </Card>
            </div>

            <Card variant="standard" padding="lg" className="border-none shadow-neumorph">
                <div className="mb-6 pb-6 border-b border-border-main/10">
                    <div className="w-full md:w-1/3 space-y-2">
                        <span className="text-[10px] font-black uppercase text-text-muted ml-1">Cari UPTD</span>
                        <SearchInput value={searchQuery} onChange={(v) => { setSearchQuery(v); setCurrentPage(1); }} placeholder="Cari nama, kode, atau induk OPD..." />
                    </div>
                </div>

                <Table
                    headers={["Kode", "Nama UPTD", "Tipe", "Induk OPD", "Kontak & Alamat", "Aksi"]}
                    isEmpty={paginated.length === 0}
                    footer={totalPages > 0 && <TablePagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />}
                >
                    {paginated.map((u, idx) => (
                        <TableRow key={u.id} index={idx}>
                            <TableCell><Badge variant="outline" className="text-[10px] font-black">{u.kode}</Badge></TableCell>
                            <TableCell className="font-bold text-text-primary uppercase text-xs">{u.nama}</TableCell>
                            <TableCell>
                                <Badge variant="soft" color={u.tipe === 'utama' ? 'primary' : 'warning'} className="text-[10px] font-black uppercase">
                                    {u.tipe === 'utama' ? 'Utama' : 'Pembantu'}
                                </Badge>
                            </TableCell>
                            <TableCell>
                                <div className="flex items-center gap-1.5 text-[10px] font-bold text-primary-base">
                                    <Building2 size={12} />
                                    {u.parent_opd_name}
                                </div>
                            </TableCell>
                            <TableCell>
                                <div className="flex flex-col gap-1 text-[9px] text-text-muted font-bold">
                                    <div className="flex items-center gap-1"><MapPin size={10} /> {u.alamat}</div>
                                    <div className="flex items-center gap-1"><Phone size={10} /> {u.telepon}</div>
                                </div>
                            </TableCell>
                            <TableCell>
                                <div className="flex gap-2">
                                    <Button variant="expel" className="!p-2.5 rounded-xl hover:text-primary-base" onClick={() => handleOpenModal(u)}><Edit size={14} /></Button>
                                    <Button variant="expel" className="!p-2.5 rounded-xl hover:text-danger-base" onClick={() => handleDelete(u.id)}><Trash2 size={14} /></Button>
                                </div>
                            </TableCell>
                        </TableRow>
                    ))}
                </Table>
            </Card>

            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={selectedUPTD ? `Edit UPTD — ${selectedUPTD.kode}` : "Tambah UPTD Baru"}>
                <div className="space-y-5">
                    <div className="space-y-1.5">
                        <label className="text-[10px] font-black uppercase tracking-wider text-text-muted">Induk OPD *</label>
                        <Select
                            options={opdOptions}
                            value={formParentId}
                            onChange={v => {
                                setFormParentId(v as string);
                                setFormParentName(opdOptions.find(o => o.value === v)?.label || "");
                            }}
                            placeholder={loadingOPDs ? "Memuat data OPD..." : "Pilih OPD Induk..."}
                            searchable={true}
                            isLoading={loadingOPDs}
                            error={errorOPDs ? "Gagal memuat data OPD" : undefined}
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <label className="text-[10px] font-black uppercase tracking-wider text-text-muted">Nama UPTD *</label>
                            <input type="text" value={formNama} onChange={e => setFormNama(e.target.value)}
                                className="w-full h-10 px-4 rounded-xl text-xs font-bold bg-surface-secondary/20 shadow-neumorph-inset focus:outline-none focus:ring-1 focus:ring-primary-base/30 border-none"
                                placeholder="Cth: UPTD Puskesmas Panaragan" />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-[10px] font-black uppercase tracking-wider text-text-muted">Kode</label>
                            <input type="text" value={formKode} onChange={e => setFormKode(e.target.value.toUpperCase())}
                                className="w-full h-10 px-4 rounded-xl text-xs font-bold bg-surface-secondary/20 shadow-neumorph-inset focus:outline-none focus:ring-1 focus:ring-primary-base/30 border-none uppercase"
                                placeholder="PKM-PJ" />
                        </div>
                    </div>
                    <div className="space-y-1.5">
                        <label className="text-[10px] font-black uppercase tracking-wider text-text-muted">Alamat</label>
                        <input type="text" value={formAlamat} onChange={e => setFormAlamat(e.target.value)}
                            className="w-full h-10 px-4 rounded-xl text-xs font-bold bg-surface-secondary/20 shadow-neumorph-inset focus:outline-none focus:ring-1 focus:ring-primary-base/30 border-none"
                            placeholder="Alamat UPTD..." />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <label className="text-[10px] font-black uppercase tracking-wider text-text-muted">Telepon</label>
                            <input type="text" value={formTelepon} onChange={e => setFormTelepon(e.target.value)}
                                className="w-full h-10 px-4 rounded-xl text-xs font-bold bg-surface-secondary/20 shadow-neumorph-inset focus:outline-none focus:ring-1 focus:ring-primary-base/30 border-none"
                                placeholder="08XXXXXXXXXX" />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-[10px] font-black uppercase tracking-wider text-text-muted">Email</label>
                            <input type="email" value={formEmail} onChange={e => setFormEmail(e.target.value)}
                                className="w-full h-10 px-4 rounded-xl text-xs font-bold bg-surface-secondary/20 shadow-neumorph-inset focus:outline-none focus:ring-1 focus:ring-primary-base/30 border-none"
                                placeholder="uptd@tubaba.go.id" />
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <label className="text-[10px] font-black uppercase tracking-wider text-text-muted">Status</label>
                            <Select
                                options={[{ label: "Aktif", value: "active" }, { label: "Non-Aktif", value: "inactive" }]}
                                value={formStatus}
                                onChange={v => setFormStatus(v as OPD["status"])}
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-[10px] font-black uppercase tracking-wider text-text-muted">Tipe Kantor</label>
                            <Select
                                options={[{ label: "Utama", value: "utama" }, { label: "Pembantu", value: "pembantu" }]}
                                value={formTipe}
                                onChange={v => setFormTipe(v)}
                            />
                        </div>
                    </div>
                    <div className="pt-2 flex gap-3 border-t border-border-main/10">
                        <Button variant="ghost" className="flex-1" onClick={() => setIsModalOpen(false)}>Batal</Button>
                        <Button variant="primary" className="flex-1 !bg-primary-base text-white gap-2" onClick={handleSave} disabled={isSubmitting}>
                            {isSubmitting ? <Loading size="sm" /> : <Save size={16} />}
                            {selectedUPTD ? (isSubmitting ? "Menyimpan..." : "Simpan Perubahan") : (isSubmitting ? "Menambahkan..." : "Tambah UPTD")}
                        </Button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}
