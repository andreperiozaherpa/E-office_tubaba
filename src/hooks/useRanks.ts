import { useState, useEffect, useCallback } from "react";
import { Rank } from "@/types/user";
import { rankService } from "@/services/rankService";

export const useRanks = () => {
    const [ranks, setRanks] = useState<Rank[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetch = useCallback(async () => {
        try {
            setLoading(true);
            const data = await rankService.getRanks();
            setRanks(data);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Error");
        } finally {
            setLoading(false);
        }
    }, []);

    const addRank = async (data: Partial<Rank>) => {
        try {
            await rankService.createRank(data);
            await fetch();
            return { success: true };
        } catch (err: any) {
            return { success: false, error: err.message };
        }
    };

    const editRank = async (id: string, data: Partial<Rank>) => {
        try {
            await rankService.updateRank(id, data);
            await fetch();
            return { success: true };
        } catch (err: any) {
            return { success: false, error: err.message };
        }
    };

    const removeRank = async (id: string) => {
        try {
            await rankService.deleteRank(id);
            await fetch();
            return { success: true };
        } catch (err: any) {
            return { success: false, error: err.message };
        }
    };

    useEffect(() => { fetch(); }, [fetch]);
    return { ranks, loading, error, refresh: fetch, addRank, editRank, removeRank };
};
