import { Position } from "@/types/user";
import { apiClient } from "@/utils/apiClient";

export const positionService = {
    async getPositions(): Promise<Position[]> {
        const response = await apiClient("/positions");
        return response.data;
    },

    async getPositionById(id: string): Promise<Position> {
        const response = await apiClient(`/positions/${id}`);
        return response.data;
    },

    async createPosition(data: Partial<Position>): Promise<Position> {
        const response = await apiClient("/positions", {
            method: "POST",
            body: JSON.stringify(data)
        });
        return response.data;
    },

    async updatePosition(id: string, data: Partial<Position>): Promise<Position> {
        const response = await apiClient(`/positions/${id}`, {
            method: "PUT",
            body: JSON.stringify(data)
        });
        return response.data;
    },

    async deletePosition(id: string): Promise<void> {
        await apiClient(`/positions/${id}`, {
            method: "DELETE"
        });
    }
};
