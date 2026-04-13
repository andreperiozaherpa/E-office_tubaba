import { Role } from "@/types/user";
import { apiClient } from "@/utils/apiClient";

export const roleService = {
    async getRoles(): Promise<Role[]> {
        const response = await apiClient("/roles");
        return response.data;
    },

    async getRoleById(id: string): Promise<Role> {
        const response = await apiClient(`/roles/${id}`);
        return response.data;
    },

    async createRole(data: Partial<Role>): Promise<Role> {
        const response = await apiClient("/roles", {
            method: "POST",
            body: JSON.stringify(data)
        });
        return response.data;
    },

    async updateRole(id: string, data: Partial<Role>): Promise<Role> {
        const response = await apiClient(`/roles/${id}`, {
            method: "PUT",
            body: JSON.stringify(data)
        });
        return response.data;
    },

    async deleteRole(id: string): Promise<void> {
        await apiClient(`/roles/${id}`, {
            method: "DELETE"
        });
    }
};
