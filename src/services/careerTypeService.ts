import { CareerType } from "@/types/user";
import { apiClient } from "@/utils/apiClient";

export const careerTypeService = {
    async getCareerTypes(): Promise<CareerType[]> {
        const response = await apiClient("/career-types");
        return response.data;
    },

    async getCareerTypeById(id: string): Promise<CareerType> {
        const response = await apiClient(`/career-types/${id}`);
        return response.data;
    },

    async createCareerType(data: Partial<CareerType>): Promise<CareerType> {
        const response = await apiClient("/career-types", {
            method: "POST",
            body: JSON.stringify(data)
        });
        return response.data;
    },

    async updateCareerType(id: string, data: Partial<CareerType>): Promise<CareerType> {
        const response = await apiClient(`/career-types/${id}`, {
            method: "PUT",
            body: JSON.stringify(data)
        });
        return response.data;
    },

    async deleteCareerType(id: string): Promise<void> {
        await apiClient(`/career-types/${id}`, {
            method: "DELETE"
        });
    }
};
