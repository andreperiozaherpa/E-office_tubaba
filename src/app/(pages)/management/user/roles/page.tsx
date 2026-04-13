"use client";

import React, { useState, useMemo } from "react";
import { Plus, Shield, Info, Save, Edit, Trash2 } from "lucide-react";
import {
    Button, Card, Typography, Badge,
    Table, TableRow, TableCell, TablePagination,
    Modal, SearchInput, Loading, Select
} from "@/components/ui/Index";
import { useRoles } from "@/hooks/useRoles";
import { Role } from "@/types/user";
import { toast } from "sonner";
import { Checkbox } from "@/components/ui/Index"; // Assuming Checkbox exists or using a custom div

const PERMISSION_GROUPS = [
    {
        name: "Dashboard & Statistik",
        permissions: [
            { id: "dash.view", label: "Lihat Dashboard" },
            { id: "dash.stats", label: "Lihat Statistik" }
        ]
    },
    {
        name: "Master Data",
        permissions: [
            { id: "master.org", label: "Manajemen Organisasi" },
            { id: "master.user", label: "Manajemen Pengguna" },
            { id: "master.pos", label: "Manajemen Jabatan" },
            { id: "master.rank", label: "Manajemen Pangkat" },
            { id: "master.role", label: "Manajemen Role & Akses" }
        ]
    },
    {
        name: "Persuratan (E-Office)",
        permissions: [
            { id: "surat.create", label: "Buat Naskah Dinas" },
            { id: "surat.read", label: "Baca Naskah Dinas" },
            { id: "surat.verify", label: "Verifikasi / Paraf" },
            { id: "surat.esign", label: "Tanda Tangan Elektronik" }
        ]
    },
    {
        name: "Pengaturan & Sistem",
        permissions: [
            { id: "settings.view", label: "Lihat Pengaturan" },
            { id: "settings.manage", label: "Kelola Sitem" }
        ]
    }
];

export default function RolesPage() {
    const { roles, loading, error, addRole, editRole, removeRole } = useRoles();
    const [searchQuery, setSearchQuery] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedRole, setSelectedRole] = useState<Role | null>(null);

    // Form State
    const [formName, setFormName] = useState("");
    const [formCode, setFormCode] = useState("");
    const [formDesc, setFormDesc] = useState("");
    const [formStatus, setFormStatus] = useState<"active" | "inactive">("active");
    const [formPermissions, setFormPermissions] = useState<string[]>([]);

    const filtered = useMemo(() => {
        return roles.filter(r =>
            r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            r.code.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [roles, searchQuery]);

    const itemsPerPage = 5;
    const totalPages = Math.ceil(filtered.length / itemsPerPage);
    const paginated = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

    const handleOpenModal = (role?: Role) => {
        if (role) {
            setSelectedRole(role);
            setFormName(role.name); setFormCode(role.code);
            setFormDesc(role.description); setFormStatus(role.status);
            setFormPermissions(role.permissions || []);
        } else {
            setSelectedRole(null);
            setFormName(""); setFormCode(""); setFormDesc(""); setFormStatus("active");
            setFormPermissions([]);
        }
        setIsModalOpen(true);
    };

    const handleSave = async () => {
        if (!formName || !formCode) { toast.error("Nama dan Kode wajib diisi!"); return; }
        if (formPermissions.length === 0) { toast.error("Pilih minimal satu kewenangan!"); return; }
        
        const payload = {
            name: formName,
            code: formCode,
            description: formDesc,
            status: formStatus,
            permissions: formPermissions
        };

        let res;
        if (selectedRole) {
            res = await editRole(selectedRole.id, payload);
        } else {
            res = await addRole(payload);
        }

        if (res.success) {
            toast.success(selectedRole ? "Role diperbarui" : "Role baru ditambahkan");
            setIsModalOpen(false);
        } else {
            toast.error(res?.error || "Gagal menyimpan role");
        }
    };

    const handleDelete = async (id: string) => {
        const res = await removeRole(id);
        if (res.success) {
            toast.success("Role dihapus");
        } else {
            toast.error(res?.error || "Gagal menghapus role");
        }
    };

    const togglePermission = (id: string) => {
        setFormPermissions(prev =>
            prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]
        );
    };

    if (loading) return <div className="flex justify-center p-20"><Loading /></div>;

    return (
        <div className="space-y-8 pb-10">
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="space-y-1">
                    <h1 className="text-3xl font-black italic uppercase tracking-tighter text-text-primary">
                        Daftar <span className="text-primary-base">Role</span>
                    </h1>
                    <p className="text-[10px] font-bold text-text-muted uppercase tracking-[0.2em]">Manajemen Hak Akses & Kewenangan Sistem</p>
                </div>
                <Button variant="primary" onClick={() => handleOpenModal()} className="text-[10px] font-black uppercase tracking-widest px-6 !bg-primary-base text-white gap-2 shadow-neumorph">
                    <Plus size={16} /> Tambah Role
                </Button>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card padding="sm" className="flex items-center gap-4 border-none shadow-neumorph">
                    <div className="w-12 h-12 rounded-xl bg-primary-base/10 text-primary-base flex items-center justify-center shadow-inner">
                        <Shield size={24} />
                    </div>
                    <div>
                        <h3 className="text-2xl font-black italic text-text-primary">{roles.length}</h3>
                        <p className="text-[9px] font-bold text-text-muted uppercase tracking-widest">Total Role</p>
                    </div>
                </Card>
            </div>

            <Card variant="standard" padding="lg" className="border-none shadow-neumorph">
                <div className="flex flex-col md:flex-row justify-between items-end mb-6 pb-6 border-b border-border-main/10 gap-4">
                    <div className="w-full md:w-1/3 space-y-2">
                        <span className="text-[10px] font-black uppercase text-text-muted ml-1">Cari Role</span>
                        <SearchInput value={searchQuery} onChange={(v) => { setSearchQuery(v); setCurrentPage(1); }} placeholder="Cari nama atau kode..." />
                    </div>
                </div>

                <Table
                    headers={["Kode", "Nama Role", "Deskripsi", "Status", "Aksi"]}
                    isEmpty={paginated.length === 0}
                    footer={totalPages > 0 && <TablePagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />}
                >
                    {paginated.map((role, idx) => (
                        <TableRow key={role.id} index={idx}>
                            <TableCell><Badge variant="outline" className="font-black text-[10px]">{role.code}</Badge></TableCell>
                            <TableCell className="font-bold text-text-primary uppercase text-xs">{role.name}</TableCell>
                            <TableCell className="text-xs text-text-muted italic max-w-xs truncate">{role.description}</TableCell>
                            <TableCell>
                                <Badge variant="neumorph" className="text-[9px] font-black italic">
                                    {role.permissions?.length || 0} Akses
                                </Badge>
                            </TableCell>
                            <TableCell><Badge variant="soft" color={role.status === 'active' ? 'success' : 'muted'} className="text-[9px] uppercase">{role.status}</Badge></TableCell>
                            <TableCell>
                                <div className="flex gap-2">
                                    <Button variant="expel" className="!p-2.5 rounded-xl hover:text-primary-base" onClick={() => handleOpenModal(role)}><Edit size={14} /></Button>
                                    <Button variant="expel" className="!p-2.5 rounded-xl hover:text-danger-base" onClick={() => handleDelete(role.id)}><Trash2 size={14} /></Button>
                                </div>
                            </TableCell>
                        </TableRow>
                    ))}
                </Table>
            </Card>

            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={selectedRole ? `Edit Role — ${selectedRole.name}` : "Tambah Role Baru"}>
                <div className="flex flex-col max-h-[80vh] -m-6">
                    <div className="flex-1 overflow-y-auto px-6 py-5 custom-scrollbar">
                        <div className="space-y-5">
                            <div className="p-3 bg-warning-base/5 rounded-xl border border-warning-base/20 flex gap-2 items-center">
                                <Info size={14} className="text-warning-base shrink-0" />
                                <Typography variant="body" className="text-[10px] italic opacity-80">Perubahan Role berdampak pada seluruh pengguna yang menggunakan role ini.</Typography>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1.5 col-span-2 md:col-span-1">
                                    <label className="text-[10px] font-black uppercase tracking-wider text-text-muted">Nama Role *</label>
                                    <input type="text" value={formName} onChange={e => setFormName(e.target.value)}
                                        className="w-full h-10 px-4 rounded-xl text-xs font-bold bg-surface-secondary/20 shadow-neumorph-inset focus:outline-none focus:ring-1 focus:ring-primary-base/30 border-none"
                                        placeholder="Cth: Pimpinan" />
                                </div>
                                <div className="space-y-1.5 col-span-2 md:col-span-1">
                                    <label className="text-[10px] font-black uppercase tracking-wider text-text-muted">Kode *</label>
                                    <input type="text" value={formCode} onChange={e => setFormCode(e.target.value.toUpperCase())}
                                        className="w-full h-10 px-4 rounded-xl text-xs font-bold bg-surface-secondary/20 shadow-neumorph-inset focus:outline-none focus:ring-1 focus:ring-primary-base/30 border-none uppercase tracking-widest"
                                        placeholder="PIM" />
                                </div>
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-[10px] font-black uppercase tracking-wider text-text-muted">Deskripsi Hak Akses</label>
                                <textarea value={formDesc} onChange={e => setFormDesc(e.target.value)} rows={3}
                                    className="w-full px-4 py-3 rounded-xl text-xs font-bold bg-surface-secondary/20 shadow-neumorph-inset focus:outline-none focus:ring-1 focus:ring-primary-base/30 border-none resize-none"
                                    placeholder="Jelaskan hak akses yang dimiliki oleh role ini..." />
                            </div>
                            <div className="space-y-4">
                                <label className="text-[10px] font-black uppercase tracking-wider text-primary-base flex items-center gap-2">
                                    Daftar Kewenangan Sistem
                                    <div className="h-px flex-1 bg-primary-base/10" />
                                </label>

                                <div className="space-y-4">
                                    {PERMISSION_GROUPS.map((group) => (
                                        <div key={group.name} className="space-y-2.5">
                                            <h4 className="text-[9px] font-black uppercase text-text-muted/60 tracking-widest px-1">{group.name}</h4>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                                {group.permissions.map((perm) => (
                                                    <div
                                                        key={perm.id}
                                                        onClick={() => togglePermission(perm.id)}
                                                        className={`
                                                    flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all duration-300
                                                    ${formPermissions.includes(perm.id)
                                                                ? 'bg-primary-base/10 shadow-neumorph-inset border border-primary-base/20 translate-y-[1px]'
                                                                : 'bg-surface-secondary/20 shadow-neumorph border border-white/5 hover:translate-y-[-2px]'}
                                                `}
                                                    >
                                                        <div className={`
                                                    w-4 h-4 rounded-md flex items-center justify-center border-2 transition-all
                                                    ${formPermissions.includes(perm.id)
                                                                ? 'bg-primary-base border-primary-base text-white'
                                                                : 'border-border-main/20 bg-surface-secondary/10'}
                                                `}>
                                                            {formPermissions.includes(perm.id) && <Plus size={10} className="rotate-45" />}
                                                        </div>
                                                        <span className={`text-[10px] font-bold ${formPermissions.includes(perm.id) ? 'text-primary-base' : 'text-text-muted'}`}>
                                                            {perm.label}
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="space-y-1.5 pb-2">
                                <label className="text-[10px] font-black uppercase tracking-wider text-text-muted">Status</label>
                                <Select options={[{ label: "Aktif", value: "active" }, { label: "Non-Aktif", value: "inactive" }]} value={formStatus} onChange={v => setFormStatus(v as "active" | "inactive")} />
                            </div>
                        </div>
                        <div className="sticky bottom-0 p-6 border-t border-border-main/10 bg-surface-primary/80 backdrop-blur-md z-20">
                            <div className="flex gap-3">
                                <Button variant="ghost" className="flex-1" onClick={() => setIsModalOpen(false)}>Batal</Button>
                                <Button variant="primary" className="flex-1 !bg-primary-base text-white gap-2" onClick={handleSave}><Save size={16} /> {selectedRole ? "Simpan Perubahan" : "Tambah Role"}</Button>
                            </div>
                        </div>
                    </div>
                </div>
            </Modal>
        </div>
    );
}
