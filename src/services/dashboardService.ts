import { apiClient } from "@/utils/apiClient";
import { DashboardStats } from "@/types/dashboard";

export const getDashboardStats = async (): Promise<DashboardStats> => {
    const response = await apiClient("/dashboard/stats");
    return response.data;
};
