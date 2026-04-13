"use client";

import React, { useState, useMemo } from "react";
import {
    Users as UsersIcon, Building2, MapPin,
    Briefcase, Award, Search, ArrowLeftRight,
    History, Plus, Landmark, Fingerprint, Trophy,
    Activity, ChevronRight
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Loading, Card, Typography, Badge, Button,
    Table, TableRow, TableCell, Avatar,
    SearchInput, TablePagination
} from "@/components/ui/Index";
import { useUsers } from "@/hooks/useUsers";
import { useOPDs } from "@/hooks/useOPDs";
import { usePositions } from "@/hooks/usePositions";
import { useRanks } from "@/hooks/useRanks";
import { useUPTDs } from "@/hooks/useUPTDs";

// Import Refactored Modals
import PlacementHistoryModal from "./PlacementHistoryModal";
import NewMutationModal from "./NewMutationModal";
import EditPlacementModal from "./EditPlacementModal";




export default function PlacementManagementPage() {
    const { users, loading, error, refresh: refreshUsers } = useUsers();
    const { opds } = useOPDs();
    const { uptds } = useUPTDs();
    const { positions } = usePositions();
    const { ranks } = useRanks();

    const [searchQuery, setSearchQuery] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(6);

    // Modal Control States
    const [isHistoryOpen, setIsHistoryOpen] = useState(false);
    const [isMutationOpen, setIsMutationOpen] = useState(false);
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
    const [selectedPlacement, setSelectedPlacement] = useState<any>(null);

    const handleOpenHistory = (userId: string) => {
        setSelectedUserId(userId);
        setIsHistoryOpen(true);
    };

    const handleOpenMutation = (userId: string) => {
        setSelectedUserId(userId);
        setIsMutationOpen(true);
    };

    const handleOpenEdit = (placement: any) => {
        setIsHistoryOpen(false);
        setSelectedPlacement(placement);
        setIsEditOpen(true);
    };

    // Filter Logic
    const filteredUsers = useMemo(() => {
        return users.filter(user =>
            user.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            user.nip?.includes(searchQuery)
        );
    }, [users, searchQuery]);

    const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);
    const paginatedUsers = filteredUsers.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    if (loading) return <div className="flex justify-center p-20"><Loading /></div>;
    if (error) return <div className="p-10 text-danger-base font-black uppercase italic">Error: {error}</div>;

    return (
        <div className="space-y-8 pb-10">
            {/* 1. HEADER SECTION */}
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div className="space-y-1">
                    <h1 className="text-4xl font-black italic uppercase tracking-tighter text-text-primary">
                        Manajemen <span className="text-primary-base">Penempatan</span>
                    </h1>
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-1 bg-primary-base rounded-full" />
                        <p className="text-[10px] font-black text-text-muted uppercase tracking-[0.3em]">Pengelolaan Unit Kerja & Struktur Organisasi</p>
                    </div>
                </div>
            </header>

            {/* 2. STATS OVERVIEW */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                    <Card padding="sm" className="flex items-center gap-5 border-none shadow-neumorph bg-gradient-to-br from-surface to-surface-secondary/20 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-2 opacity-[0.03] group-hover:scale-125 transition-transform duration-700">
                            <UsersIcon size={80} />
                        </div>
                        <div className="w-14 h-14 rounded-2xl bg-primary-base/10 text-primary-base flex items-center justify-center shadow-inner ring-1 ring-primary-base/20 transition-all group-hover:bg-primary-base group-hover:text-white">
                            <UsersIcon size={24} />
                        </div>
                        <div>
                            <h3 className="text-3xl font-black italic text-text-primary tracking-tighter leading-none">{users.length}</h3>
                            <p className="text-[10px] font-black text-text-muted uppercase tracking-widest mt-1">Total Pegawai</p>
                        </div>
                    </Card>
                </motion.div>

                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                    <Card padding="sm" className="flex items-center gap-5 border-none shadow-neumorph bg-gradient-to-br from-surface to-surface-secondary/20 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-2 opacity-[0.03] group-hover:scale-125 transition-transform duration-700">
                            <Building2 size={80} />
                        </div>
                        <div className="w-14 h-14 rounded-2xl bg-success-base/10 text-success-base flex items-center justify-center shadow-inner ring-1 ring-success-base/20 transition-all group-hover:bg-success-base group-hover:text-white">
                            <Building2 size={24} />
                        </div>
                        <div>
                            <h3 className="text-3xl font-black italic text-text-primary tracking-tighter leading-none">{opds.length}</h3>
                            <p className="text-[10px] font-black text-text-muted uppercase tracking-widest mt-1">Unit Kerja (OPD)</p>
                        </div>
                    </Card>
                </motion.div>

                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                    <Card padding="sm" className="flex items-center gap-5 border-none shadow-neumorph bg-gradient-to-br from-surface to-surface-secondary/20 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-2 opacity-[0.03] group-hover:scale-125 transition-transform duration-700">
                            <Briefcase size={80} />
                        </div>
                        <div className="w-14 h-14 rounded-2xl bg-warning-base/10 text-warning-base flex items-center justify-center shadow-inner ring-1 ring-warning-base/20 transition-all group-hover:bg-warning-base group-hover:text-white">
                            <Briefcase size={24} />
                        </div>
                        <div>
                            <h3 className="text-3xl font-black italic text-text-primary tracking-tighter leading-none">{positions.length}</h3>
                            <p className="text-[10px] font-black text-text-muted uppercase tracking-widest mt-1">Struktur Jabatan</p>
                        </div>
                    </Card>
                </motion.div>

                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
                    <Card padding="sm" className="flex items-center gap-5 border-none shadow-neumorph bg-gradient-to-br from-surface to-surface-secondary/20 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-2 opacity-[0.03] group-hover:scale-125 transition-transform duration-700">
                            <Activity size={80} />
                        </div>
                        <div className="w-14 h-14 rounded-2xl bg-info-base/10 text-info-base flex items-center justify-center shadow-inner ring-1 ring-info-base/20 transition-all group-hover:bg-info-base group-hover:text-white">
                            <ArrowLeftRight size={24} />
                        </div>
                        <div>
                            <h3 className="text-3xl font-black italic text-text-primary tracking-tighter leading-none">24</h3>
                            <p className="text-[10px] font-black text-text-muted uppercase tracking-widest mt-1">Mutasi Periode Ini</p>
                        </div>
                    </Card>
                </motion.div>
            </div>

            {/* 3. MAIN CONTENT AREA */}
            <Card variant="standard" padding="lg" className="border-none shadow-neumorph rounded-[40px] overflow-hidden">
                <div className="flex flex-col md:flex-row justify-between items-end gap-6 mb-8 border-b border-border-main/5 pb-8">
                    <div className="w-full md:w-[400px] space-y-3">
                        <div className="flex items-center gap-2 ml-1">
                            <div className="w-1 h-3 bg-primary-base rounded-full" />
                            <span className="text-[10px] font-black uppercase text-text-muted tracking-widest">Direktori Pegawai</span>
                        </div>
                        <SearchInput
                            value={searchQuery}
                            onChange={(val) => { setSearchQuery(val); setCurrentPage(1); }}
                            placeholder="Cari nama atau NIP..."
                        />
                    </div>

                    {totalPages > 1 && (
                        <div className="pb-1">
                            <TablePagination
                                currentPage={currentPage}
                                totalPages={totalPages}
                                onPageChange={setCurrentPage}
                            />
                        </div>
                    )}
                </div>

                <Table
                    headers={["Pegawai / NIP", "Unit Kerja Induk", "Jabatan & Pangkat", "Status", "Kelola"]}
                    isEmpty={paginatedUsers.length === 0}
                    footer={
                        totalPages > 1 && (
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
                                <div className="flex items-center gap-4">
                                    <Avatar src={user.url_profile_img || undefined} size="md" className="shadow-neumorph ring-2 ring-white/5" />
                                    <div className="space-y-1">
                                        <p className="font-black italic text-text-primary text-xs uppercase tracking-tight">{user.name}</p>
                                        <div className="flex items-center gap-1.5 text-[9px] text-text-muted font-bold bg-surface-secondary/30 px-2 py-0.5 rounded-md w-fit">
                                            <Fingerprint size={10} className="text-primary-base" />
                                            <span>{user.nip}</span>
                                        </div>
                                    </div>
                                </div>
                            </TableCell>
                            <TableCell>
                                <div className="space-y-1.5">
                                    <div className="flex items-center gap-2 text-[11px] font-black text-text-primary uppercase italic">
                                        <Landmark size={12} className="text-primary-base" />
                                        {opds.find(o => o.id === user.opd_id)?.nama || "BELUM DISET"}
                                    </div>
                                    <div className="flex items-center gap-2 text-[9px] text-text-muted font-bold">
                                        <MapPin size={10} className="text-success-base" />
                                        <span className="uppercase tracking-widest opacity-60">
                                            {user.uptd_id ? (uptds.find(u => u.id === user.uptd_id)?.nama || "---") : "NON-UPTD"}
                                        </span>
                                    </div>
                                </div>
                            </TableCell>
                            <TableCell>
                                <div className="space-y-1.5">
                                    <div className="flex items-center gap-2 text-[11px] font-black text-text-primary uppercase italic">
                                        <Briefcase size={12} className="text-warning-base" />
                                        {positions.find(p => p.id === user.jabatan_id)?.name || "N/A"}
                                    </div>
                                    <div className="flex items-center gap-2 text-[9px] text-primary-base font-black uppercase tracking-[0.15em] leading-none">
                                        <Trophy size={10} className="text-info-base" />
                                        {ranks.find(r => r.id === user.pangkat_id)?.name || "N/A"}
                                    </div>
                                </div>
                            </TableCell>
                            <TableCell>
                                <Badge
                                    variant="soft"
                                    color={user.status === 'active' ? 'success' : 'muted'}
                                    className="uppercase font-black text-[8px] px-3 py-1 ring-1 ring-white/10"
                                >
                                    {user.status === 'active' ? "Terdaftar" : "Non-Aktif"}
                                </Badge>
                            </TableCell>
                            <TableCell>
                                <div className="flex items-center gap-2">
                                    <Button
                                        variant="primary"
                                        className="!p-2.5 rounded-2xl bg-primary-base/5 hover:bg-primary-base text-primary-base hover:text-white transition-all shadow-neumorph group border-none"
                                        onClick={() => handleOpenMutation(user.id)}
                                        title="Mutasi Baru"
                                    >
                                        <ArrowLeftRight size={14} className="group-hover:rotate-180 transition-transform duration-700" />
                                    </Button>
                                    <Button
                                        variant="expel"
                                        className="!p-2.5 rounded-2xl bg-surface shadow-neumorph hover:bg-surface-secondary text-text-muted hover:text-text-primary transition-all border-none"
                                        onClick={() => handleOpenHistory(user.id)}
                                        title="Lihat Riwayat"
                                    >
                                        <History size={14} />
                                    </Button>
                                </div>
                            </TableCell>
                        </TableRow>
                    ))}
                </Table>

                {filteredUsers.length === 0 && (
                    <div className="p-20 text-center space-y-4 rounded-[48px] bg-surface-secondary/5 border border-dashed border-border-main/10 shadow-inner animate-in fade-in zoom-in">
                        <Search size={64} className="mx-auto text-text-muted opacity-20" />
                        <div className="space-y-1">
                            <h5 className="text-lg font-black text-text-primary uppercase tracking-tight">Pegawai Tidak Ditemukan</h5>
                            <p className="text-[10px] font-bold text-text-muted uppercase tracking-widest italic">Coba gunakan kata kunci pencarian lain.</p>
                        </div>
                    </div>
                )}
            </Card>

            {/* 4. MODALS */}
            {selectedUserId && (
                <>
                    <PlacementHistoryModal
                        isOpen={isHistoryOpen}
                        onClose={() => setIsHistoryOpen(false)}
                        userId={selectedUserId}
                        onEdit={handleOpenEdit}
                        onRefresh={refreshUsers}
                    />

                    <NewMutationModal
                        isOpen={isMutationOpen}
                        onClose={() => setIsMutationOpen(false)}
                        userId={selectedUserId}
                    />

                    <EditPlacementModal
                        isOpen={isEditOpen}
                        onClose={() => {
                            setIsEditOpen(false);
                            setSelectedPlacement(null);
                            // Re-open history when edit modal closes?
                            setIsHistoryOpen(true);
                        }}
                        userId={selectedUserId}
                        placement={selectedPlacement}
                    />
                </>
            )}
        </div>
    );
}
