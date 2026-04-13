// src/types/mail.ts

export type DraftStatus =
  | "draft"
  | "in_review"
  | "revision"
  | "signed"
  | "rejected";

export type KategoriSurat = "nota" | "undangan" | "edaran" | "sk" | "laporan";

export interface WorkflowStep {
  id: string; // Changed from number to string to match UUID
  id_user: string;
  name: string;
  role: string;
  status: "pending" | "active" | "approved" | "revision" | "signed";
  metadata: string | null;
  isTTE: boolean;
  noteTitle?: string;
  instructionPoints?: string[];
  timestamp?: string;
}

export interface DraftSurat {
  id: string;
  nomorSurat: string;
  perihal: string;
  kategori: KategoriSurat;
  tanggal: string;
  penandatangan: string;
  visualisasi: string;
  fileUrl: string | null;
  status: DraftStatus;
  progress: number;
  posisiSaatIni: string;
  workflow: WorkflowStep[];
  lastUpdate: string;
}

export interface OrgNode {
  id: string;
  label: string;
  type: "opd" | "bidang" | "seksi" | "jabatan";
  children?: OrgNode[];
}

export interface OpdTarget {
  id: string;
  nama: string;
  kategori: "Dinas" | "Badan" | "Kecamatan" | "Bagian";
}

export interface IncomingLetter {
  id: string;
  noSuratAsli: string;
  pengirim: string;
  perihal: string;
  tglTerima: string;
  tglSurat: string;
  sifat: "Biasa" | "Penting" | "Rahasia";
  fileUrl: string | null;
  status: "registered" | "dispositioned" | "archived";
  tujuanSurat: string;
  historyDisposisi?: {
    kepada: string[];
    instruksi: string[];
    catatan: string;
    tanggal: string;
    oleh: string;
  }[];
}

export interface OutgoingLetter {
  id: string;
  noSurat: string;
  perihal: string;
  tglTTE: string;
  penandatangan: string;
  statusDistribusi: "pending" | "partial" | "completed";
  penerima: string[];
  fileUrl: string;
}

export interface MailCategory {
  id: string;
  nama: string;
  kode: string;
  deskripsi: string;
  status: "active" | "inactive";
  jumlahDokumen: number;
}

export interface ApprovalLevel {
  id: string;
  urutan: number;
  roleName: string;
  userId: string;
  type: "draft" | "review" | "paraf" | "tte";
  isFinal: boolean;
}

export interface WorkflowTemplate {
  id: string;
  name: string;
  description: string;
  finalSignerRole: string;
  levels: ApprovalLevel[];
}
