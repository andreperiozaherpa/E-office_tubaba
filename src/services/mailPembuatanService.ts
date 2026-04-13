// src/services/mailPembuatanService.ts

import { DraftSurat } from "@/types/mail";
import { apiClient } from "@/utils/apiClient";

export const pembuatanService = {
  // --- READ OPERATIONS ---

  // 1. Ambil Semua Draft (Untuk Halaman Daftar)
  async getAllDrafts(): Promise<DraftSurat[]> {
    const response = await apiClient("/mail/drafts");
    return response.data;
  },

  // 2. Ambil Single Draft by ID (Untuk Halaman Editor & Koordinasi)
  async getDraftById(id: string): Promise<DraftSurat | null> {
    const response = await apiClient(`/mail/drafts/${id}`);
    return response.data;
  },

  // --- WRITE OPERATIONS ---

  // 3. Simpan Draft Baru / Update (Untuk Halaman Editor)
  async saveDraft(data: Partial<DraftSurat>): Promise<DraftSurat> {
    if (data.id) {
      const response = await apiClient(`/mail/drafts/${data.id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      });
      return response.data;
    } else {
      const response = await apiClient("/mail/drafts", {
        method: "POST",
        body: JSON.stringify(data),
      });
      return response.data;
    }
  },

  // 4. Hapus Draft (Untuk Halaman Daftar)
  async deleteDraft(id: string): Promise<void> {
    await apiClient(`/mail/drafts/${id}`, {
      method: "DELETE",
    });
  },

  // --- WORKFLOW OPERATIONS (KOORDINASI) ---

  // 5. Ajukan Verifikasi (Staf -> Atasan)
  async submitVerification(id: string): Promise<void> {
    await apiClient(`/mail/drafts/${id}/submit`, {
      method: "POST",
    });
  },

  // 6. Review Draft (Atasan memberi Revisi / Setuju)
  async reviewDraft(
    id: string,
    action: "approve" | "revise",
    note?: { title: string; points: string[] },
  ): Promise<void> {
    await apiClient(`/mail/drafts/${id}/review`, {
      method: "POST",
      body: JSON.stringify({ action, note }),
    });
  },

  // 7. TTE Final (Signing)
  async signDocument(id: string, signedFileUrl: string): Promise<void> {
    await apiClient(`/mail/drafts/${id}/sign`, {
      method: "POST",
      body: JSON.stringify({ signed_file_url: signedFileUrl }),
    });
  },
};
