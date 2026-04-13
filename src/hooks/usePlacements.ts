import { useState, useEffect, useCallback } from "react";
import { placementService, UserPlacement } from "@/services/placementService";

export const usePlacements = (userId?: string) => {
    const [history, setHistory] = useState<UserPlacement[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchHistory = useCallback(async () => {
        if (!userId) return;
        try {
            setLoading(true);
            const data = await placementService.getPlacementHistory(userId);
            setHistory(data);
            setError(null);
        } catch (err: any) {
            setError(err.message || "Gagal mengambil riwayat penempatan");
        } finally {
            setLoading(false);
        }
    }, [userId]);

    const recordPlacement = async (data: Partial<UserPlacement>) => {
        if (!userId) return { success: false, error: "UserID required" };
        try {
            await placementService.createPlacement(userId, data);
            await fetchHistory(); // Refresh history
            return { success: true };
        } catch (err: any) {
            return { success: false, error: err.message || "Gagal mencatat penempatan" };
        }
    };

    useEffect(() => {
        fetchHistory();
    }, [fetchHistory]);

    return { history, loading, error, refresh: fetchHistory, recordPlacement };
};
