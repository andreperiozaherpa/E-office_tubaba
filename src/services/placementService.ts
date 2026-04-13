import { apiClient } from "@/utils/apiClient";
import { Rank, Position, User } from "@/types/user";
import { OPD } from "@/types/opd";

export interface UserPlacement {
    id: string;
    user_id: string;
    opd_id: string;
    uptd_id?: string;
    jabatan_id: string;
    pangkat_id: string;
    sk_jabatan_number?: string;
    sk_jabatan_date?: string;
    sk_jabatan_tmt?: string;
    sk_jabatan_end_date?: string;
    sk_file_jabatan?: string;
    sk_file_jabatan_url?: string;
    sk_pangkat_number?: string;
    sk_pangkat_date?: string;
    sk_pangkat_tmt?: string;
    sk_pangkat_end_date?: string;
    sk_file_pangkat?: string;
    sk_file_pangkat_url?: string;
    description?: string;
    is_current: boolean;
    created_at: string;
    updated_at: string;
    
    // Relations (Populated if preloaded)
    opd?: OPD;
    uptd?: OPD;
    position?: Position;
    rank?: Rank;
    user?: User;
}

export const placementService = {
    async getPlacementHistory(userId: string): Promise<UserPlacement[]> {
        const response = await apiClient(`/users/${userId}/placements`);
        return response.data;
    },

    async createPlacement(userId: string, data: Partial<UserPlacement>): Promise<UserPlacement> {
        const response = await apiClient(`/users/${userId}/placements`, {
            method: "POST",
            body: JSON.stringify(data)
        });
        return response.data;
    },

    async updatePlacement(userId: string, placementId: string, data: Partial<UserPlacement>): Promise<UserPlacement> {
        const response = await apiClient(`/users/${userId}/placements/${placementId}`, {
            method: "PUT",
            body: JSON.stringify(data)
        });
        return response.data;
    },

    async activatePlacement(userId: string, placementId: string): Promise<void> {
        await apiClient(`/users/${userId}/placements/${placementId}/activate`, {
            method: "POST"
        });
    }
};
