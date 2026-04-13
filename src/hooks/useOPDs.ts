import { useState, useEffect, useCallback } from "react";
import { OPD } from "@/types/opd";
import { opdService } from "@/services/opdService";

export const useOPDs = () => {
    const [opds, setOpds] = useState<OPD[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    const fetchOPDs = useCallback(async () => {
        try {
            setLoading(true);
            const data = await opdService.getOPDs();
            setOpds(data);
            setError(null);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Unknown error");
        } finally {
            setLoading(false);
        }
    }, []);

    const addOPD = async (data: Partial<OPD>) => {
        try {
            await opdService.createOPD(data);
            await fetchOPDs();
            return { success: true };
        } catch (err: any) {
            return { success: false, error: err.message };
        }
    };

    const editOPD = async (id: string, data: Partial<OPD>) => {
        try {
            await opdService.updateOPD(id, data);
            await fetchOPDs();
            return { success: true };
        } catch (err: any) {
            return { success: false, error: err.message };
        }
    };

    const removeOPD = async (id: string) => {
        try {
            await opdService.deleteOPD(id);
            await fetchOPDs();
            return { success: true };
        } catch (err: any) {
            return { success: false, error: err.message };
        }
    };

    useEffect(() => {
        fetchOPDs();
    }, [fetchOPDs]);

    return { opds, loading, error, refresh: fetchOPDs, addOPD, editOPD, removeOPD };
};
