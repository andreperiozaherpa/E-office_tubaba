"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
    Plus, User as UserIcon, Shield, Briefcase,
    Edit, Trash2, CheckCircle2,
    Users as UsersIcon, Save, Info, Fingerprint, Camera,
    ArrowLeftRight
} from "lucide-react";
import {
    Button, Card, Typography, Badge,
    Table, TableRow, TableCell, TablePagination,
    Modal, SearchInput, Loading, Select, FileUploader, Avatar
} from "@/components/ui/Index";
import { useUsers } from "@/hooks/useUsers";
import { usePositions } from "@/hooks/usePositions";
import { useRanks } from "@/hooks/useRanks";
import { useRoles } from "@/hooks/useRoles";
import { useOPDs } from "@/hooks/useOPDs";
import { useUPTDs } from "@/hooks/useUPTDs";
import { User } from "@/types/user";
import { toast } from "sonner";

export default function UserManagementPage() {
    const router = useRouter();
    const { users, loading, error, refresh, addUser, editUser, removeUser } = useUsers();
    const { positions } = usePositions();
    const { ranks } = useRanks();
    const { roles } = useRoles();
    const { opds } = useOPDs();
    const { uptds } = useUPTDs();
    const [searchQuery, setSearchQuery] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(5);

    // State Modal
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [selectedUser, setSelectedUser] = useState<User | null>(null);

    // Form State
    const [formName, setFormName] = useState("");
    const [formNip, setFormNip] = useState("");
    const [formUsername, setFormUsername] = useState("");
    const [formEmail, setFormEmail] = useState("");
    const [formRole, setFormRole] = useState("operator");
    const [formJabatanId, setFormJabatanId] = useState("");
    const [formPangkatId, setFormPangkatId] = useState("");
    const [formOpdId, setFormOpdId] = useState("");
    const [formUptdId, setFormUptdId] = useState("");

    const [formStatus, setFormStatus] = useState<"active" | "inactive">("active");
    const [formPassword, setFormPassword] = useState("");
    const [formProfileImg, setFormProfileImg] = useState("");
    const [formSignatureImg, setFormSignatureImg] = useState("");
    const [formUrlProfileImg, setFormUrlProfileImg] = useState("");
    const [formUrlSignature, setFormUrlSignature] = useState("");

    // Dynamic Options to support legacy data
    const positionOptions = useMemo(() => {
        const opts = positions.map(p => ({
            label: `${p.name} (${p.level}${p.sub_level !== '-' ? '.' + p.sub_level : ''})`,
            value: p.id
        }));
        return opts;
    }, [positions]);

    const rankOptions = useMemo(() => {
        return ranks.map(r => ({
            label: `${r.name} (${r.golongan}${r.ruang ? '/' + r.ruang : ''})`,
            value: r.id
        }));
    }, [ranks]);

    const roleOptions = useMemo(() => {
        return roles.map(r => ({ label: r.name, value: r.id }));
    }, [roles]);

    const opdOptions = useMemo(() => {
        return opds.map(o => ({ label: o.nama, value: o.id }));
    }, [opds]);

    const filteredUptdOptions = useMemo(() => {
        return uptds
            .filter(u => u.opd_id === formOpdId)
            .map(u => ({ label: u.nama, value: u.id }));
    }, [uptds, formOpdId]);

    // Filter Logic
    const filteredUsers = useMemo(() => {
        return users.filter(user =>
            user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            user.nip.includes(searchQuery) ||
            user.username.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [users, searchQuery]);

    const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);
    const paginatedUsers = filteredUsers.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    const handleOpenModal = (user?: User) => {
        console.log(user)
        if (user) {
            setIsEditing(true);
            setFormOpdId(user.opd_id || "");
            setFormUptdId(user.uptd_id || "");
            setSelectedUser(user);
            setFormName(user.name);
            setFormNip(user.nip);
            setFormUsername(user.username);
            setFormEmail(user.email);
            setFormRole(user.role_id);
            setFormJabatanId(user.jabatan_id || "");
            setFormPangkatId(user.pangkat_id || "");
            setFormStatus(user.status);
            setFormProfileImg(user.profile_img || "");
            setFormSignatureImg(user.signature_img || "");
            setFormUrlProfileImg(user.url_profile_img || "");
            setFormUrlSignature(user.url_signature || "");
        } else {
            setIsEditing(false);
            setFormOpdId("");
            setFormUptdId("");
            setSelectedUser(null);
            setFormName("");
            setFormNip("");
            setFormUsername("");
            setFormEmail("");
            setFormRole(roles[0]?.id || "");
            setFormJabatanId("");
            setFormPangkatId("");
            setFormStatus("active");
            setFormPassword("");
            setFormProfileImg("");
            setFormSignatureImg("");
            setFormUrlProfileImg("");
            setFormUrlSignature("");
        }
        setIsModalOpen(true);
    };

    const handleOpenPlacement = () => {
        router.push(`/structure`);
    };

    const getImageUrl = (path: string | null | undefined, fileUrl?: string | null | undefined) => {
        // Priority 1: Full URL from backend
        if (fileUrl) return fileUrl;
        if (!path) return "";

        // Priority 2: Full URL in path field
        if (path.startsWith("http")) return path;

        // Priority 3: Legacy relative path (e.g. "profiles/abc.jpg")
        if (path.includes("/")) return `http://localhost:8080/uploads/${path}`;

        // Priority 4: Filename only (e.g. "profiles_123.jpg"), infer folder
        if (path.includes("_")) {
            const folderPart = path.split("_")[0];
            return `http://localhost:8080/uploads/${folderPart}/${path}`;
        }

        return "";
    };

    const handleDelete = async (id: string) => {
        const res = await removeUser(id);
        if (res.success) {
            toast.success("Pengguna berhasil dihapus");
        } else {
            toast.error(res?.error || "Gagal menghapus pengguna");
        }
    };

    const handleSave = async () => {
        if (!formName || !formNip || !formUsername) {
            toast.error("Nama, NIP, dan Username wajib diisi!");
            return;
        }

        if (!isEditing && !formPassword) {
            toast.error("Password wajib diisi untuk pengguna baru!");
            return;
        }

        const payload = {
            opd_id: formOpdId,
            uptd_id: formUptdId || null,
            name: formName,
            nip: formNip,
            username: formUsername,
            email: formEmail,
            role_id: formRole,
            jabatan_id: formJabatanId,
            pangkat_id: formPangkatId,
            status: formStatus,
            profile_img: formProfileImg || null,
            signature_img: formSignatureImg || null,
            url_profile_img: formUrlProfileImg || null,
            url_signature: formUrlSignature || null,
            ...(isEditing ? {} : { password: formPassword })
        };

        let res;
        if (isEditing && selectedUser) {
            res = await editUser(selectedUser.id, payload);
        } else {
            res = await addUser(payload);
        }

        if (res.success) {
            toast.success(isEditing ? "Data pengguna diperbarui" : "Pengguna baru berhasil ditambahkan");
            setIsModalOpen(false);
        } else {
            toast.error(res?.error || "Gagal menyimpan data pengguna");
        }
    };

    if (loading) return <div className="flex justify-center p-20"><Loading /></div>;
    if (error) return <div className="p-10 text-danger-base uppercase font-black italic">Error: {error}</div>;

    return (
        <div className="space-y-8 pb-10">
            {/* 1. HEADER SECTION */}
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="space-y-1">
                    <h1 className="text-3xl font-black italic uppercase tracking-tighter text-text-primary">
                        Manajemen <span className="text-primary-base">User</span>
                    </h1>
                    <p className="text-[10px] font-bold text-text-muted uppercase tracking-[0.2em]">Pengelolaan Akun & Hak Akses Pegawai</p>
                </div>
                <Button
                    variant="primary"
                    onClick={() => handleOpenModal()}
                    className="text-[10px] font-black uppercase tracking-widest px-6 !bg-primary-base text-white gap-2 shadow-neumorph"
                >
                    <Plus size={16} /> Tambah User
                </Button>
            </header>

            {/* 2. STATS CARDS */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <Card padding="sm" className="flex items-center gap-4 border-none shadow-neumorph">
                    <div className="w-12 h-12 rounded-xl bg-primary-base/10 text-primary-base flex items-center justify-center shadow-inner">
                        <UsersIcon size={24} />
                    </div>
                    <div>
                        <h3 className="text-2xl font-black italic text-text-primary">{users.length}</h3>
                        <p className="text-[9px] font-bold text-text-muted uppercase tracking-widest">Total User</p>
                    </div>
                </Card>
                <Card padding="sm" className="flex items-center gap-4 border-none shadow-neumorph">
                    <div className="w-12 h-12 rounded-xl bg-success-base/10 text-success-base flex items-center justify-center shadow-inner">
                        <CheckCircle2 size={24} />
                    </div>
                    <div>
                        <h3 className="text-2xl font-black italic text-text-primary">{users.filter(u => u.status === 'active').length}</h3>
                        <p className="text-[9px] font-bold text-text-muted uppercase tracking-widest">Aktif</p>
                    </div>
                </Card>
                <Card padding="sm" className="flex items-center gap-4 border-none shadow-neumorph">
                    <div className="w-12 h-12 rounded-xl bg-warning-base/10 text-warning-base flex items-center justify-center shadow-inner">
                        <Shield size={24} />
                    </div>
                    <div>
                        <h3 className="text-2xl font-black italic text-text-primary">{users.filter(u => u.role?.code === 'admin' || u.role_id === 'admin').length}</h3>
                        <p className="text-[9px] font-bold text-text-muted uppercase tracking-widest">Admin</p>
                    </div>
                </Card>
                <Card padding="sm" className="flex items-center gap-4 border-none shadow-neumorph">
                    <div className="w-12 h-12 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center shadow-inner">
                        <Briefcase size={24} />
                    </div>
                    <div>
                        <h3 className="text-2xl font-black italic text-text-primary">3</h3>
                        <p className="text-[9px] font-bold text-text-muted uppercase tracking-widest">Jabatan Berbeda</p>
                    </div>
                </Card>
            </div>

            {/* 3. MAIN TABLE CONTENT */}
            <Card variant="standard" padding="lg" className="border-none shadow-neumorph">
                <div className="flex flex-col md:flex-row justify-between items-end mb-6 pb-6 border-b border-border-main/10 gap-4">
                    <div className="w-full md:w-1/3 space-y-2">
                        <span className="text-[10px] font-black uppercase text-text-muted ml-1">Cari Pegawai</span>
                        <SearchInput
                            value={searchQuery}
                            onChange={(val) => { setSearchQuery(val); setCurrentPage(1); }}
                            placeholder="Cari nama, NIP, atau username..."
                        />
                    </div>
                </div>

                <Table
                    headers={["Nama / NIP", "Username", "Jabatan", "Role", "Status", "Aksi"]}
                    isEmpty={paginatedUsers.length === 0}
                    footer={
                        totalPages > 0 && (
                            <TablePagination
                                currentPage={currentPage}
                                totalPages={totalPages}
                                onPageChange={setCurrentPage}
                            />
                        )
                    }
                >
                    {paginatedUsers.map((user, idx) => (
                        <TableRow key={user.id} index={idx}>
                            <TableCell>
                                <div className="flex items-center gap-3">
                                    <Avatar
                                        src={getImageUrl(user.profile_img, user.url_profile_img)}
                                        size="sm"
                                        className="shadow-sm border border-white/10"
                                    />
                                    <div className="space-y-0.5">
                                        <p className="font-black italic text-text-primary text-xs uppercase">{user.name}</p>
                                        <div className="flex items-center gap-1.5 text-[9px] text-text-muted font-bold">
                                            <Fingerprint size={10} />
                                            <span>NIP. {user.nip}</span>
                                        </div>
                                    </div>
                                </div>
                            </TableCell>
                            <TableCell className="text-xs font-bold text-text-muted">
                                @{user.username}
                            </TableCell>
                            <TableCell>
                                <div className="space-y-0.5">
                                    <p className="text-xs font-black text-text-primary uppercase">{positions.find(p => p.id === user.jabatan_id)?.name || "N/A"}</p>
                                    <p className="text-[9px] text-text-muted font-bold">
                                        Jabatan ID: <span className="text-primary-base">{user.jabatan_id}</span>
                                    </p>
                                </div>
                            </TableCell>
                            <TableCell>
                                <div className="space-y-0.5">
                                    <p className="text-xs font-black text-text-primary uppercase">{ranks.find(r => r.id === user.pangkat_id)?.name || "N/A"}</p>
                                    <p className="text-[9px] text-primary-base font-bold uppercase">{ranks.find(r => r.id === user.pangkat_id)?.golongan}/{ranks.find(r => r.id === user.pangkat_id)?.ruang}</p>
                                </div>
                            </TableCell>
                            <TableCell>
                                <Badge variant="neumorph" className="uppercase font-black text-[9px] px-3">
                                    {user.role?.name || "User"}
                                </Badge>
                            </TableCell>
                            <TableCell>
                                <Badge
                                    variant="soft"
                                    color={user.status === 'active' ? 'success' : 'muted'}
                                    className="uppercase font-black text-[9px]"
                                >
                                    {user.status === 'active' ? "Aktif" : "Non-Aktif"}
                                </Badge>
                            </TableCell>
                            <TableCell>
                                <div className="flex items-center gap-2">
                                    <Button
                                        variant="expel"
                                        className="!p-2.5 rounded-xl hover:text-success-base transition-colors"
                                        onClick={() => handleOpenPlacement()}
                                        title="Riwayat Penempatan"
                                    >
                                        <ArrowLeftRight size={14} />
                                    </Button>
                                    <Button
                                        variant="expel"
                                        className="!p-2.5 rounded-xl hover:text-primary-base transition-colors"
                                        onClick={() => handleOpenModal(user)}
                                    >
                                        <Edit size={14} />
                                    </Button>
                                    <Button
                                        variant="expel"
                                        className="!p-2.5 rounded-xl hover:text-danger-base transition-colors"
                                        onClick={() => handleDelete(user.id)}
                                    >
                                        <Trash2 size={14} />
                                    </Button>
                                </div>
                            </TableCell>
                        </TableRow>
                    ))}
                </Table>
            </Card>

            {/* 4. MODAL FORM */}
            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={isEditing ? `Edit Pengguna — ${selectedUser?.name}` : "Tambah Pengguna Baru"}
                size="lg"
            >
                <div className="space-y-8">
                    {/* --- SECTION 1: IDENTITAS DIRI --- */}
                    <section className="space-y-6">
                        <div className="flex items-center gap-2 mb-2">
                            <div className="w-1.5 h-5 bg-primary-base rounded-full shadow-[0_0_8px_var(--primary-glow)]" />
                            <h4 className="text-xs font-black uppercase tracking-[0.2em] text-text-primary italic">Identitas Diri</h4>
                        </div>

                        <div className="p-8 rounded-[32px] bg-surface-secondary/10 border border-white/5 shadow-neumorph-inset">
                            <div className="flex flex-col md:flex-row gap-12 items-center md:items-start">
                                {/* Photo Slot */}
                                <div className="flex flex-col items-center gap-4 shrink-0">
                                    <div className="relative group cursor-pointer">
                                        <Avatar
                                            src={getImageUrl(formProfileImg, formUrlProfileImg)}
                                            size="xl"
                                            className="shadow-neumorph border-8 border-surface ring-1 ring-white/10"
                                        />
                                        <div className="absolute inset-0 rounded-full bg-black/60 opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center overflow-hidden border-8 border-transparent">
                                            <FileUploader
                                                maxFiles={1}
                                                accept="image/*"
                                                folder="profiles"
                                                description=""
                                                className="!p-0 !bg-transparent !border-none text-white scale-[2]"
                                                onUploadSuccess={(url, fileName) => {
                                                    setFormProfileImg(fileName);
                                                    setFormUrlProfileImg(url);
                                                }}
                                            />
                                            <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center text-white space-y-1">
                                                <Camera size={28} />
                                                <span className="text-[8px] font-black uppercase tracking-widest">Ubah Foto</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="text-center">
                                        <Typography variant="caption" className="text-[9px] font-black uppercase tracking-widest opacity-40">JPG, PNG • Max 2MB</Typography>
                                    </div>
                                </div>

                                {/* Info Fields */}
                                <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                                    <div className="md:col-span-2 space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-text-muted ml-1">Nama Lengkap & Gelar *</label>
                                        <input type="text" value={formName} onChange={e => setFormName(e.target.value)}
                                            className="w-full h-12 px-5 rounded-2xl text-sm font-bold bg-surface shadow-neumorph-inset focus:outline-none focus:ring-2 focus:ring-primary-base/20 border-none transition-all"
                                            placeholder="Cth: Dr. Budi Santoso, M.Kom" />
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-text-muted ml-1">NIP (Nomor Induk Pegawai) *</label>
                                        <input type="text" value={formNip} onChange={e => setFormNip(e.target.value)}
                                            className="w-full h-12 px-5 rounded-2xl text-sm font-bold bg-surface shadow-neumorph-inset focus:outline-none focus:ring-2 focus:ring-primary-base/20 border-none font-mono tracking-widest"
                                            placeholder="18 digit angka" maxLength={18} />
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-text-muted ml-1">Username SSO *</label>
                                        <input type="text" value={formUsername} onChange={e => setFormUsername(e.target.value)}
                                            className="w-full h-12 px-5 rounded-2xl text-sm font-bold bg-surface shadow-neumorph-inset focus:outline-none focus:ring-2 focus:ring-primary-base/20 border-none"
                                            placeholder="username" />
                                    </div>

                                    {!isEditing && (
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black uppercase tracking-widest text-text-muted ml-1">Password *</label>
                                            <input type="password" value={formPassword} onChange={e => setFormPassword(e.target.value)}
                                                className="w-full h-12 px-5 rounded-2xl text-sm font-bold bg-surface shadow-neumorph-inset focus:outline-none focus:ring-2 focus:ring-primary-base/20 border-none"
                                                placeholder="min. 6 karakter" />
                                        </div>
                                    )}

                                    <div className={`${isEditing ? 'md:col-span-2' : ''} space-y-2`}>
                                        <label className="text-[10px] font-black uppercase tracking-widest text-text-muted ml-1">Alamat Email Instansi</label>
                                        <input type="email" value={formEmail} onChange={e => setFormEmail(e.target.value)}
                                            className="w-full h-12 px-5 rounded-2xl text-sm font-bold bg-surface shadow-neumorph-inset focus:outline-none focus:ring-2 focus:ring-primary-base/20 border-none"
                                            placeholder="nama@instansi.go.id" />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>

                    <section className="space-y-6 pt-6 border-t border-border-main/5">
                        <div className="flex items-center gap-2 mb-2">
                            <div className="w-1.5 h-5 bg-success-base rounded-full shadow-[0_0_8px_var(--success-glow)]" />
                            <h4 className="text-xs font-black uppercase tracking-[0.2em] text-text-primary italic">Penempatan & Jabatan</h4>
                        </div>
                        <div className="p-8 rounded-[32px] bg-surface-secondary/10 border border-white/5 shadow-neumorph-inset">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-text-muted ml-1">
                                        Unit Kerja (OPD)
                                    </label>
                                    <Select
                                        searchable={true}
                                        options={opdOptions}
                                        value={formOpdId}
                                        onChange={v => {
                                            setFormOpdId(v as string);
                                            setFormUptdId(""); // Reset UPTD when OPD changes
                                        }}
                                        placeholder="Pilih OPD..."
                                    />
                                </div>

                                {filteredUptdOptions.length > 0 && (
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-text-muted ml-1">
                                            Unit Pelaksana Teknis (UPTD)
                                        </label>
                                        <Select
                                            searchable={true}
                                            options={filteredUptdOptions}
                                            value={formUptdId || ""}
                                            onChange={v => setFormUptdId(v as string)}
                                            placeholder="Pilih UPTD..."
                                        />
                                    </div>
                                )}

                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-text-muted ml-1">Jabatan Struktural/Fungsional</label>
                                    <Select
                                        searchable={true}
                                        options={positionOptions}
                                        value={formJabatanId}
                                        onChange={v => setFormJabatanId(v as string)}
                                        placeholder="Cari Jabatan..."
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-text-muted ml-1">Pangkat / Golongan Ruang</label>
                                    <Select
                                        searchable={true}
                                        options={rankOptions}
                                        value={formPangkatId}
                                        onChange={v => setFormPangkatId(v as string)}
                                        placeholder="Pilih Pangkat..."
                                    />
                                </div>
                            </div>
                        </div>
                    </section>

                    <section className="space-y-6 pt-6 border-t border-border-main/5 mb-4">
                        <div className="flex items-center gap-2 mb-2">
                            <div className="w-1.5 h-5 bg-warning-base rounded-full shadow-[0_0_8px_var(--warning-glow)]" />
                            <h4 className="text-xs font-black uppercase tracking-[0.2em] text-text-primary italic">Otoritas & Autentikasi</h4>
                        </div>

                        <div className="p-8 rounded-[32px] bg-surface-secondary/10 border border-white/5 shadow-neumorph-inset">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-start">
                                {/* Role & Status */}
                                <div className="space-y-6">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-text-muted ml-1">Level Akses Pengguna (Role)</label>
                                        <Select
                                            options={roleOptions}
                                            value={formRole}
                                            onChange={v => setFormRole(v as string)}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-text-muted ml-1">Status Keaktifan Akun</label>
                                        <Select
                                            options={[
                                                { label: "🟢 AKTIF - Dapat Mengakses Sistem", value: "active" },
                                                { label: "🔴 NON-AKTIF - Akses Dicekal", value: "inactive" },
                                            ]}
                                            value={formStatus}
                                            onChange={v => setFormStatus(v as "active" | "inactive")}
                                        />
                                    </div>
                                </div>

                                {/* Signature Area */}
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-text-muted ml-1">Digital Signature Specimen</label>
                                    <div className="p-4 rounded-[28px] bg-surface shadow-neumorph border border-white/5 space-y-4">
                                        <div className="h-28 w-full rounded-2xl bg-surface-secondary/10 shadow-neumorph-inset flex items-center justify-center p-3 relative overflow-hidden group border-2 border-dashed border-border-main/5">
                                            {formUrlSignature || formSignatureImg ? (
                                                <img src={getImageUrl(formSignatureImg, formUrlSignature)} alt="Signature" className="max-w-full max-h-full object-contain mix-blend-multiply dark:mix-blend-normal" />
                                            ) : (
                                                <div className="text-center space-y-1 opacity-20">
                                                    <Fingerprint size={32} className="mx-auto" />
                                                    <p className="text-[8px] font-black uppercase tracking-widest">Belum Ada Spesimen</p>
                                                </div>
                                            )}
                                        </div>
                                        <FileUploader
                                            maxFiles={1}
                                            accept="image/*"
                                            folder="signatures"
                                            description="Upload PNG Signature"
                                            className="!p-0"
                                            onUploadSuccess={(url, fileName) => {
                                                setFormSignatureImg(fileName);
                                                setFormUrlSignature(url);
                                            }}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* ACTIONS */}
                    <div className="pt-6 flex gap-4 border-t border-border-main/10">
                        <Button variant="ghost" className="flex-1 font-black uppercase tracking-widest text-[10px]" onClick={() => setIsModalOpen(false)}>Batal</Button>
                        <Button
                            variant="primary"
                            className="flex-[2] !bg-primary-base text-white shadow-neumorph gap-2 font-black uppercase tracking-widest text-[10px] h-12"
                            onClick={handleSave}
                        >
                            <Save size={16} /> {isEditing ? "Simpan Perubahan Data" : "Daftarkan Pengguna Baru"}
                        </Button>
                    </div>
                </div>
            </Modal >
        </div >
    );
}
