"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Users, Shield, Award, Briefcase, ListFilter, ArrowRight } from "lucide-react";
import { Card, Button } from "@/components/ui/Index";
import { useUsers } from "@/hooks/useUsers";
import { useRoles } from "@/hooks/useRoles";
import { usePositions } from "@/hooks/usePositions";
import { useRanks } from "@/hooks/useRanks";
import { useCareerTypes } from "@/hooks/useCareerTypes";

export default function UserManagementDashboard() {
    const router = useRouter();
    
    // Fetch metrics to show lively stats
    const { users } = useUsers();
    const { roles } = useRoles();
    const { positions } = usePositions();
    const { ranks } = useRanks();
    const { careerTypes } = useCareerTypes();

    const submodules = [
        { title: "Daftar Akun User", desc: "Kelola semua akun pegawai", icon: Users, stat: users.length, href: "/management/user/list", color: "text-primary-base", bg: "bg-primary-base/10" },
        { title: "Role & Hak Akses", desc: "Manajemen peruntukan role", icon: Shield, stat: roles.length, href: "/management/user/roles", color: "text-warning-base", bg: "bg-warning-base/10" },
        { title: "Daftar Jabatan", desc: "Jabatan struktural & fungsional", icon: Briefcase, stat: positions.length, href: "/management/user/position", color: "text-success-base", bg: "bg-success-base/10" },
        { title: "Manajemen Pangkat", desc: "Pengaturan daftar golongan PNS", icon: Award, stat: ranks.length, href: "/management/user/rank", color: "text-info-base", bg: "bg-info-base/10" },
        { title: "Jenis Karir/Jabatan", desc: "Kategorisasi karir", icon: ListFilter, stat: careerTypes.length, href: "/management/user/career_types", color: "text-indigo-400", bg: "bg-indigo-400/10" },
    ];

    return (
        <div className="space-y-10 pb-10">
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="space-y-1">
                    <h1 className="text-3xl font-black italic uppercase tracking-tighter text-text-primary">
                        Dasbor <span className="text-primary-base">User</span>
                    </h1>
                    <p className="text-[10px] font-bold text-text-muted uppercase tracking-[0.2em]">Ringkasan Data Pegawai & Hak Akses</p>
                </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {submodules.map((mod, i) => (
                    <Card key={i} className="group hover-tactile p-6 shadow-neumorph border border-white/5 bg-surface relative overflow-hidden flex flex-col justify-between">
                        <div className="flex justify-between items-start mb-6">
                            <div className={`w-12 h-12 rounded-xl ${mod.bg} ${mod.color} flex items-center justify-center shadow-inner`}>
                                <mod.icon size={24} />
                            </div>
                            <h3 className="text-3xl font-black italic text-text-primary">{mod.stat}</h3>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <h3 className="text-lg font-black uppercase italic tracking-tight text-text-primary">{mod.title}</h3>
                                <p className="text-[10px] text-text-muted font-bold tracking-widest uppercase mt-1">{mod.desc}</p>
                            </div>
                            <Button variant="ghost" className="w-full flex justify-between items-center text-[9px] uppercase font-black" onClick={() => router.push(mod.href)}>
                                Kelola Data <ArrowRight size={12} className="group-hover:translate-x-1 transition-transform" />
                            </Button>
                        </div>
                    </Card>
                ))}
            </div>
        </div>
    );
}
