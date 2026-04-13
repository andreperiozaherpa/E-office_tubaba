"use client";

import React, { useEffect } from "react";
import { Sidebar, NavItem, Header, Footer, Loading } from "@/components/ui/Index";
import { Layers, LayoutDashboard, Palette, Mail, FilePlus, Share2, Settings, MonitorCog, Building2, Users, Castle } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";

// Menu Configuration
const menuItems: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/structure", label: "Penempatan Pegawai", icon: Castle },
  {
    href: "/mail",
    label: "Surat",
    icon: Mail,
    children: [
      {
        href: "/mail/pembuatan",
        label: "Pembuatan Surat",
        icon: FilePlus,
        children: [
          { href: "/mail/pembuatan/daftar", label: "Daftar Surat" },
          { href: "/mail/pembuatan/editor", label: "Pembuatan & Editor Surat" },
          { href: "/mail/pembuatan/koordinasi", label: "Koordinasi & TTE" },
        ]
      },
      {
        href: "/mail/distribusi",
        label: "Distribusi Surat",
        icon: Share2,
        children: [
          { href: "/mail/distribusi/daftar", label: "Daftar Distribusi Surat" },
          { href: "/mail/distribusi/masuk", label: "Registrasi Surat" },
          { href: "/mail/distribusi/disposisi", label: "Surat Disposisi" },
        ]
      },
      {
        href: "/mail/config",
        label: "Config",
        icon: MonitorCog,
        children: [
          { href: "/mail/config/kategori", label: "Kategori" },
          { href: "/mail/config/koordinasi", label: "List Paraf Koordinasi" },
        ]
      }
    ]
  },
  {
    href: "/management",
    label: "Manajemen",
    icon: Building2,
    children: [
      {
        href: "/management/user",
        label: "Manajemen User",
        icon: Users,
        children: [
          { href: "/management/user/list", label: "Daftar User" },
          { href: "/management/user/roles", label: "Daftar Role" },
          { href: "/management/user/rank", label: "Daftar Pangkat" },
          { href: "/management/user/position", label: "Daftar Jabatan" },
          { href: "/management/user/career_types", label: "Jenis Jabatan" },
        ]
      },
      {
        href: "/management/organization",
        label: "Manajemen OPD",
        icon: Building2,
        children: [
          { href: "/management/organization/list_opd", label: "Daftar OPD" },
          { href: "/management/organization/list_uptd", label: "Daftar UPTD/Kantor" },
          { href: "/management/organization/list_category", label: "Daftar Kategori" },
        ]
      }
    ]
  },
  {
    href: "/documentation",
    label: "Components",
    icon: Layers,
    children: [
      { href: "/documentation/atom", label: "Atoms" },
      { href: "/documentation/molecules", label: "Molecules" }
    ]
  },
  { href: "/documentation/foundations/colors", label: "Colors & Tokens", icon: Palette },
];

export default function PagesLayout({
  children,
  activeColor = "peach", // Default Theme Color
}: {
  children: React.ReactNode;
  activeColor?: "primary" | "success" | "danger" | "warning" | "info" | "teal" | "peach" | "lime";
}) {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/login");
    }
  }, [isAuthenticated, isLoading, router]);

  // Apply CSS Variables for Theme
  const themeStyles = {
    "--theme-base": `var(--${activeColor}-base)`,
    "--theme-active": `var(--${activeColor}-active)`,
    "--theme-hover": `var(--${activeColor}-hover)`,
    "--theme-glow": `var(--${activeColor}-glow)`,
  } as React.CSSProperties;

  if (isLoading || !isAuthenticated) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-main-bg">
        <Loading size="lg" />
      </div>
    );
  }

  return (
    // Wrapper div ini menggantikan fungsi body di layout sebelumnya
    <div className="flex min-h-screen overflow-hidden transition-colors duration-500" style={themeStyles}>

      {/* 1. SIDEBAR */}
      <Sidebar menuItems={menuItems} />

      {/* 2. MAIN WRAPPER */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden transition-all duration-500 ml-0 lg:ml-72 2xl:ml-80 [media(min-width:2560px)]:ml-96">

        {/* 3. HEADER */}
        <Header />

        {/* 4. CONTENT AREA */}
        <main className="flex-1 overflow-y-auto custom-scrollbar relative">
          <div className="relative p-6 md:p-10 max-w-7xl mx-auto">
            {children}
          </div>
          <Footer />
        </main>
      </div>
    </div>
  );
}