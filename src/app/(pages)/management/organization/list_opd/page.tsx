"use client";

import React, { useState, useMemo } from "react";
import {
    Plus, Building2, MapPin, Phone, Globe,
    Edit, Trash2, CheckCircle2,
    Layers, Info, Save
} from "lucide-react";
import {
    Button, Card, Typography, Badge,
    Table, TableRow, TableCell, TablePagination,
    Modal, SearchInput, Loading, Select
} from "@/components/ui/Index";
import { useOPDs } from "@/hooks/useOPDs";
import { OPD } from "@/types/opd";
import { toast } from "sonner";
import { confirmDelete } from "@/utils/swalHelper";

export default function OrganizationManagementPage() {
    const { opds, loading, error, addOPD, editOPD, removeOPD } = useOPDs();
    const [searchQuery, setSearchQuery] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(5);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedOPD, setSelectedOPD] = useState<OPD | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Form State
    const [formNama, setFormNama] = useState("");
    const [formKode, setFormKode] = useState("");
    const [formAlamat, setFormAlamat] = useState("");
    const [formTelepon, setFormTelepon] = useState("");
    const [formEmail, setFormEmail] = useState("");
    const [formWebsite, setFormWebsite] = useState("");
    const [formStatus, setFormStatus] = useState<OPD["status"]>("active");

    const filteredOPDs = useMemo(() => {
        return opds.filter(opd =>
            opd.nama.toLowerCase().includes(searchQuery.toLowerCase()) ||
            opd.kode.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [opds, searchQuery]);

    const totalPages = Math.ceil(filteredOPDs.length / itemsPerPage);
    const paginatedOPDs = filteredOPDs.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    const handleOpenModal = (opd?: OPD) => {
        if (opd) {
            setSelectedOPD(opd);
            setFormNama(opd.nama); setFormKode(opd.kode);
            setFormAlamat(opd.alamat); setFormTelepon(opd.telepon);
            setFormEmail(opd.email); setFormWebsite(opd.website || "");
            setFormStatus(opd.status);
        } else {
            setSelectedOPD(null);
            setFormNama(""); setFormKode(""); setFormAlamat("");
            setFormTelepon(""); setFormEmail(""); setFormWebsite(""); setFormStatus("active");
        }
        setIsModalOpen(true);
    };

    const handleSave = async () => {
        if (!formNama || !formKode) {
            toast.error("Nama dan Kode OPD wajib diisi!");
            return;
        }

        setIsSubmitting(true);
        const payload = {
            nama: formNama,
            kode: formKode,
            alamat: formAlamat,
            telepon: formTelepon,
            email: formEmail,
            website: formWebsite,
            status: formStatus
        };

        let result;
        if (selectedOPD) {
            result = await editOPD(selectedOPD.id, payload);
        } else {
            result = await addOPD(payload);
        }

        setIsSubmitting(false);
        if (result.success) {
            toast.success(selectedOPD ? "Data OPD berhasil diperbarui" : "OPD baru berhasil ditambahkan");
            setIsModalOpen(false);
        } else {
            toast.error(result.error || "Gagal menyimpan data OPD");
        }
    };

    const handleDelete = async (id: string) => {
        const resultSwal = await confirmDelete("Hapus OPD?", "Seluruh data terkait OPD ini tidak dapat dikembalikan!");

        if (resultSwal.isConfirmed) {
            const result = await removeOPD(id);
            if (result.success) {
                toast.success("OPD berhasil dihapus");
            } else {
                toast.error(result.error || "Gagal menghapus OPD");
            }
        }
    };

    if (loading) return <div className="flex justify-center p-20"><Loading /></div>;

    return (
        <div className="space-y-8 pb-10">
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="space-y-1">
                    <h1 className="text-3xl font-black italic uppercase tracking-tighter text-text-primary">
                        Manajemen <span className="text-primary-base">Organisasi</span>
                    </h1>
                    <p className="text-[10px] font-bold text-text-muted uppercase tracking-[0.2em]">Pengelolaan OPD & Unit Kerja Daerah</p>
                </div>
                <Button variant="primary" onClick={() => handleOpenModal()} className="text-[10px] font-black uppercase tracking-widest px-6 !bg-primary-base text-white gap-2 shadow-neumorph">
                    <Plus size={16} /> Tambah OPD
                </Button>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card padding="sm" className="flex items-center gap-4 border-none shadow-neumorph">
                    <div className="w-12 h-12 rounded-xl bg-primary-base/10 text-primary-base flex items-center justify-center shadow-inner"><Building2 size={24} /></div>
                    <div><h3 className="text-2xl font-black italic text-text-primary">{opds.length}</h3><p className="text-[9px] font-bold text-text-muted uppercase tracking-widest">Total Unit Kerja</p></div>
                </Card>
                <Card padding="sm" className="flex items-center gap-4 border-none shadow-neumorph">
                    <div className="w-12 h-12 rounded-xl bg-success-base/10 text-success-base flex items-center justify-center shadow-inner"><CheckCircle2 size={24} /></div>
                    <div><h3 className="text-2xl font-black italic text-text-primary">{opds.filter(o => o.status === 'active').length}</h3><p className="text-[9px] font-bold text-text-muted uppercase tracking-widest">Status Aktif</p></div>
                </Card>
                <Card padding="sm" className="flex items-center gap-4 border-none shadow-neumorph">
                    <div className="w-12 h-12 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center shadow-inner"><Layers size={24} /></div>
                    <div><h3 className="text-2xl font-black italic text-text-primary">3</h3><p className="text-[9px] font-bold text-text-muted uppercase tracking-widest">UPTD / Cabang</p></div>
                </Card>
            </div>

            <Card variant="standard" padding="lg" className="border-none shadow-neumorph">
                <div className="flex flex-col md:flex-row justify-between items-end mb-6 pb-6 border-b border-border-main/10 gap-4">
                    <div className="w-full md:w-1/3 space-y-2">
                        <span className="text-[10px] font-black uppercase text-text-muted ml-1">Cari Organisasi</span>
                        <SearchInput value={searchQuery} onChange={(val) => { setSearchQuery(val); setCurrentPage(1); }} placeholder="Cari nama atau kode instansi..." />
                    </div>
                </div>

                <Table
                    headers={["Kode", "Nama Organisasi", "Kontak & Lokasi", "Status", "Aksi"]}
                    isEmpty={paginatedOPDs.length === 0}
                    footer={totalPages > 0 && (<TablePagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />)}
                >
                    {paginatedOPDs.map((opd, idx) => (
                        <TableRow key={opd.id} index={idx}>
                            <TableCell><Badge variant="soft" className="uppercase font-black text-[10px] tracking-wider">{opd.kode}</Badge></TableCell>
                            <TableCell>
                                <p className="font-black italic text-text-primary text-xs uppercase">{opd.nama}</p>
                                <p className="text-[9px] text-text-muted font-bold lowercase">{opd.email}</p>
                            </TableCell>
                            <TableCell>
                                <div className="space-y-1">
                                    <div className="flex items-center gap-1.5 text-[9px] text-text-muted font-bold"><MapPin size={10} className="text-primary-base" /><span className="truncate max-w-[150px]">{opd.alamat}</span></div>
                                    <div className="flex items-center gap-1.5 text-[9px] text-text-muted font-bold"><Phone size={10} className="text-primary-base" /><span>{opd.telepon}</span></div>
                                </div>
                            </TableCell>
                            <TableCell><Badge variant="soft" color={opd.status === 'active' ? 'success' : 'muted'} className="uppercase font-black text-[9px]">{opd.status === 'active' ? "Aktif" : "Non-Aktif"}</Badge></TableCell>
                            <TableCell>
                                <div className="flex items-center gap-2">
                                    <Button variant="expel" className="!p-2.5 rounded-xl hover:text-primary-base transition-colors" onClick={() => handleOpenModal(opd)}><Edit size={14} /></Button>
                                    <Button variant="expel" className="!p-2.5 rounded-xl hover:text-danger-base transition-colors" onClick={() => handleDelete(opd.id)}><Trash2 size={14} /></Button>
                                </div>
                            </TableCell>
                        </TableRow>
                    ))}
                </Table>
            </Card>

            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={selectedOPD ? `Edit OPD — ${selectedOPD.kode}` : "Tambah Organisasi Baru"}>
                <div className="space-y-5">
                    <div className="p-3 bg-info-base/5 rounded-xl border border-info-base/20 flex gap-2 items-center">
                        <Info size={14} className="text-info-base shrink-0" />
                        <Typography variant="body" className="text-[10px] italic opacity-80">Data OPD akan menjadi dasar distribusi surat elektronik. Pastikan email resmi aktif.</Typography>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <label className="text-[10px] font-black uppercase tracking-wider text-text-muted">Nama Organisasi *</label>
                            <input type="text" value={formNama} onChange={e => setFormNama(e.target.value)}
                                className="w-full h-10 px-4 rounded-xl text-xs font-bold bg-surface-secondary/20 shadow-neumorph-inset focus:outline-none focus:ring-1 focus:ring-primary-base/30 border-none"
                                placeholder="Cth: Dinas Komunikasi dan Informatika" />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-[10px] font-black uppercase tracking-wider text-text-muted">Kode *</label>
                            <input type="text" value={formKode} onChange={e => setFormKode(e.target.value.toUpperCase())}
                                className="w-full h-10 px-4 rounded-xl text-xs font-bold bg-surface-secondary/20 shadow-neumorph-inset focus:outline-none focus:ring-1 focus:ring-primary-base/30 border-none uppercase tracking-widest"
                                placeholder="DISKOMINFO" />
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-[10px] font-black uppercase tracking-wider text-text-muted">Alamat Kantor</label>
                        <input type="text" value={formAlamat} onChange={e => setFormAlamat(e.target.value)}
                            className="w-full h-10 px-4 rounded-xl text-xs font-bold bg-surface-secondary/20 shadow-neumorph-inset focus:outline-none focus:ring-1 focus:ring-primary-base/30 border-none"
                            placeholder="Cth: Jl. Merdeka No. 1, Tubaba" />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <label className="text-[10px] font-black uppercase tracking-wider text-text-muted">Telepon</label>
                            <input type="text" value={formTelepon} onChange={e => setFormTelepon(e.target.value)}
                                className="w-full h-10 px-4 rounded-xl text-xs font-bold bg-surface-secondary/20 shadow-neumorph-inset focus:outline-none focus:ring-1 focus:ring-primary-base/30 border-none"
                                placeholder="08XXXXXXXXXX" />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-[10px] font-black uppercase tracking-wider text-text-muted">Email Resmi</label>
                            <input type="email" value={formEmail} onChange={e => setFormEmail(e.target.value)}
                                className="w-full h-10 px-4 rounded-xl text-xs font-bold bg-surface-secondary/20 shadow-neumorph-inset focus:outline-none focus:ring-1 focus:ring-primary-base/30 border-none"
                                placeholder="opd@tubaba.go.id" />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <label className="text-[10px] font-black uppercase tracking-wider text-text-muted">Website</label>
                            <input type="text" value={formWebsite} onChange={e => setFormWebsite(e.target.value)}
                                className="w-full h-10 px-4 rounded-xl text-xs font-bold bg-surface-secondary/20 shadow-neumorph-inset focus:outline-none focus:ring-1 focus:ring-primary-base/30 border-none"
                                placeholder="https://..." />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-[10px] font-black uppercase tracking-wider text-text-muted">Status</label>
                            <Select
                                options={[{ label: "Aktif", value: "active" }, { label: "Non-Aktif", value: "inactive" }]}
                                value={formStatus}
                                onChange={v => setFormStatus(v as OPD["status"])}
                            />
                        </div>
                    </div>

                    <div className="pt-2 flex gap-3 border-t border-border-main/10">
                        <Button variant="ghost" className="flex-1" onClick={() => setIsModalOpen(false)}>Batal</Button>
                        <Button variant="primary" className="flex-1 !bg-primary-base text-white shadow-neumorph gap-2" onClick={handleSave} disabled={isSubmitting}>
                            {isSubmitting ? <Loading size="sm" /> : <Save size={16} />}
                            {selectedOPD ? (isSubmitting ? "Menampilkan..." : "Simpan Perubahan") : (isSubmitting ? "Menambahkan..." : "Tambah OPD")}
                        </Button>
                    </div>

                </div>
            </Modal>
        </div>
    );
}
