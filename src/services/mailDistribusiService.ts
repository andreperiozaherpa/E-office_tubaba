// src/services/mailDistribusiService.ts

import { 
    OrgNode, 
    OpdTarget, 
    IncomingLetter, 
    OutgoingLetter
} from "@/types/mail";
import { apiClient } from "@/utils/apiClient";

export const distribusiService = {
  // --- LAYANAN MASTER DATA ---
  
  async getOrgTree(): Promise<OrgNode[]> {
    const response = await apiClient("/org-tree");
    return response.data;
  },

  async getOpdList(): Promise<OpdTarget[]> {
    const response = await apiClient("/opd");
    return response.data;
  },

  // --- LAYANAN SURAT MASUK (INCOMING) ---

  async getIncomingLetters(): Promise<IncomingLetter[]> {
    const response = await apiClient("/mail/incoming");
    return response.data;
  },

  // --- WRITE OPERATIONS ---

  async registerLetter(data: Omit<IncomingLetter, "id" | "status" | "historyDisposisi">): Promise<IncomingLetter> {
    const response = await apiClient("/mail/incoming", {
      method: "POST",
      body: JSON.stringify(data),
    });
    return response.data;
  },

  async deleteIncomingLetter(id: string): Promise<void> {
    await apiClient(`/mail/incoming/${id}`, {
      method: "DELETE",
    });
  },

  async processDisposition(
    id: string,
    payload: { kepada: string[]; instruksi: string[]; catatan: string },
  ): Promise<void> {
    await apiClient(`/mail/incoming/${id}/disposition`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  // --- LAYANAN DISTRIBUSI SURAT TTE (OUTGOING) ---

  async getOutgoingLetters(): Promise<OutgoingLetter[]> {
    const response = await apiClient("/mail/outgoing");
    return response.data;
  },

  async distributeLetter(id: string, targetOpdIds: string[]): Promise<void> {
    await apiClient(`/mail/outgoing/${id}/distribute`, {
      method: "POST",
      body: JSON.stringify({ target_opd_ids: targetOpdIds }),
    });
  },
};
