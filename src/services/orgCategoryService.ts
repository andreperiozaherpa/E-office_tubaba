import { apiClient } from "@/utils/apiClient";

export const categoryService = {
    async getCategories(): Promise<any[]> {
        const response = await apiClient("/org-categories");
        return response.data;
    },

    async createCategory(data: { name: string, description?: string }): Promise<any> {
        const response = await apiClient("/org-categories", {
            method: "POST",
            body: JSON.stringify(data)
        });
        return response.data;
    },

    async updateCategory(id: string | number, data: { name: string, description?: string }): Promise<any> {
        const response = await apiClient(`/org-categories/${id}`, {
            method: "PUT",
            body: JSON.stringify(data)
        });
        return response.data;
    },

    async deleteCategory(id: string | number): Promise<void> {
        await apiClient(`/org-categories/${id}`, {
            method: "DELETE"
        });
    }
};
