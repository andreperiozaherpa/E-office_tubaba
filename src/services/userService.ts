import { User } from "@/types/user";
import { apiClient } from "@/utils/apiClient";

export const userService = {
    async getUsers(page = 1, perPage = 10): Promise<User[]> {
        const response = await apiClient("/users", {
            params: { page, per_page: perPage }
        });
        return response.data;
    },

    async getUserById(id: string): Promise<User> {
        const response = await apiClient(`/users/${id}`);
        return response.data;
    },

    async createUser(data: Partial<User> & { password?: string }): Promise<User> {
        const response = await apiClient("/users", {
            method: "POST",
            body: JSON.stringify(data)
        });
        return response.data;
    },

    async updateUser(id: string, data: Partial<User>): Promise<User> {
        const response = await apiClient(`/users/${id}`, {
            method: "PUT",
            body: JSON.stringify(data)
        });
        return response.data;
    },

    async deleteUser(id: string): Promise<void> {
        await apiClient(`/users/${id}`, {
            method: "DELETE"
        });
    }
};
