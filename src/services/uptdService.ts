import { UPTD } from "@/types/opd";
import { apiClient } from "@/utils/apiClient";

export const uptdService = {
    async getUPTDs(): Promise<UPTD[]> {
        const response = await apiClient("/uptd");
        return response.data;
    },

    async getUPTDById(id: string): Promise<UPTD> {
        const response = await apiClient(`/uptd/${id}`);
        return response.data;
    },

    async createUPTD(data: Partial<UPTD>): Promise<UPTD> {
        const response = await apiClient("/uptd", {
            method: "POST",
            body: JSON.stringify(data)
        });
        return response.data;
    },

    async updateUPTD(id: string, data: Partial<UPTD>): Promise<UPTD> {
        const response = await apiClient(`/uptd/${id}`, {
            method: "PUT",
            body: JSON.stringify(data)
        });
        return response.data;
    },

    async deleteUPTD(id: string): Promise<void> {
        await apiClient(`/uptd/${id}`, {
            method: "DELETE"
        });
    }
};
