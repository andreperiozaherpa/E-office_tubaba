"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Building2, Building, Tags, ArrowRight } from "lucide-react";
import { Card, Button } from "@/components/ui/Index";
import { useOPDs } from "@/hooks/useOPDs";
import { useUPTDs } from "@/hooks/useUPTDs";
import { useCategories } from "@/hooks/useCategories";

export default function OrganizationManagementDashboard() {
    const router = useRouter();
    
    // Fetch metrics to show lively stats
    const { opds } = useOPDs();
    const { uptds } = useUPTDs();
    const { categories } = useCategories();

    const submodules = [
        { title: "Daftar OPD Induk", desc: "Manajemen Organisasi Perangkat Daerah", icon: Building2, stat: opds.length, href: "/management/organization/list_opd", color: "text-primary-base", bg: "bg-primary-base/10" },
        { title: "UPTD / Cabang", desc: "Unit Pelaksana Teknis Daerah", icon: Building, stat: uptds.length, href: "/management/organization/list_uptd", color: "text-success-base", bg: "bg-success-base/10" },
        { title: "Kategori Instansi", desc: "Pengelompokan jenis OPD", icon: Tags, stat: categories.length, href: "/management/organization/list_category", color: "text-warning-base", bg: "bg-warning-base/10" },
    ];

    return (
        <div className="space-y-10 pb-10">
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="space-y-1">
                    <h1 className="text-3xl font-black italic uppercase tracking-tighter text-text-primary">
                        Dasbor <span className="text-primary-base">Organisasi</span>
                    </h1>
                    <p className="text-[10px] font-bold text-text-muted uppercase tracking-[0.2em]">Ringkasan Struktur Instansi Daerah</p>
                </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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
