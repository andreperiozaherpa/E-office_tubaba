"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Users, Building2, Shield, Tags, ArrowRight } from "lucide-react";
import { Card, Button } from "@/components/ui/Index";
import { useUsers } from "@/hooks/useUsers";
import { useOPDs } from "@/hooks/useOPDs";

export default function ManagementDashboardPage() {
    const router = useRouter();
    const { users } = useUsers();
    const { opds } = useOPDs();

    const modules = [
        {
            title: "Manajemen User",
            description: "Kelola akun pegawai, role sistem, pangkat, dan jabatan ASN.",
            icon: Users,
            count: users.length,
            countLabel: "Total Akun",
            href: "/management/user",
            color: "text-primary-base",
            bg: "bg-primary-base/10"
        },
        {
            title: "Manajemen Organisasi",
            description: "Kelola struktur OPD, UPTD/Kantor Cabang, dan kategori dinas daerah.",
            icon: Building2,
            count: opds.length,
            countLabel: "Total Instansi",
            href: "/management/organization",
            color: "text-success-base",
            bg: "bg-success-base/10"
        }
    ];

    return (
        <div className="space-y-10 pb-10">
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="space-y-1">
                    <h1 className="text-3xl font-black italic uppercase tracking-tighter text-text-primary">
                        Modul <span className="text-primary-base">Manajemen</span>
                    </h1>
                    <p className="text-[10px] font-bold text-text-muted uppercase tracking-[0.2em]">Pusat Kendali Utama Sistem E-Office</p>
                </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                {modules.map((mod, i) => (
                    <Card key={i} className="group hover-tactile p-8 shadow-neumorph border border-white/5 bg-surface relative overflow-hidden flex flex-col justify-between min-h-[250px]">
                        <div className="flex justify-between items-start">
                            <div className={`w-14 h-14 rounded-2xl ${mod.bg} ${mod.color} flex items-center justify-center shadow-inner`}>
                                <mod.icon size={28} />
                            </div>
                            <div className="text-right">
                                <h3 className="text-3xl font-black italic text-text-primary">{mod.count}</h3>
                                <p className="text-[9px] font-bold text-text-muted uppercase tracking-widest">{mod.countLabel}</p>
                            </div>
                        </div>

                        <div className="mt-8 space-y-4">
                            <div>
                                <h2 className="text-xl font-black uppercase italic tracking-tight text-text-primary mb-2">{mod.title}</h2>
                                <p className="text-xs text-text-muted font-bold leading-relaxed">{mod.description}</p>
                            </div>
                            
                            <Button 
                                variant="primary" 
                                className="w-full justify-between !py-4 text-[10px] uppercase font-black tracking-widest"
                                onClick={() => router.push(mod.href)}
                            >
                                <span>Buka Modul</span>
                                <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                            </Button>
                        </div>
                    </Card>
                ))}
            </div>
        </div>
    );
}
