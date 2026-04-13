import { Rank } from "@/types/user";
import { apiClient } from "@/utils/apiClient";

export const rankService = {
    async getRanks(): Promise<Rank[]> {
        const response = await apiClient("/ranks");
        return response.data;
    },

    async getRankById(id: string): Promise<Rank> {
        const response = await apiClient(`/ranks/${id}`);
        return response.data;
    },

    async createRank(data: Partial<Rank>): Promise<Rank> {
        const response = await apiClient("/ranks", {
            method: "POST",
            body: JSON.stringify(data)
        });
        return response.data;
    },

    async updateRank(id: string, data: Partial<Rank>): Promise<Rank> {
        const response = await apiClient(`/ranks/${id}`, {
            method: "PUT",
            body: JSON.stringify(data)
        });
        return response.data;
    },

    async deleteRank(id: string): Promise<void> {
        await apiClient(`/ranks/${id}`, {
            method: "DELETE"
        });
    }
};
