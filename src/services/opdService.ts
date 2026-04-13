import { OPD } from "@/types/opd";
import { apiClient } from "@/utils/apiClient";

export const opdService = {
    async getOPDs(): Promise<OPD[]> {
        const response = await apiClient("/opd");
        return response.data;
    },

    async getOPDById(id: string): Promise<OPD> {
        const response = await apiClient(`/opd/${id}`);
        return response.data;
    },

    async createOPD(data: Partial<OPD>): Promise<OPD> {
        const response = await apiClient("/opd", {
            method: "POST",
            body: JSON.stringify(data)
        });
        return response.data;
    },

    async updateOPD(id: string, data: Partial<OPD>): Promise<OPD> {
        const response = await apiClient(`/opd/${id}`, {
            method: "PUT",
            body: JSON.stringify(data)
        });
        return response.data;
    },

    async deleteOPD(id: string): Promise<void> {
        await apiClient(`/opd/${id}`, {
            method: "DELETE"
        });
    }
};
