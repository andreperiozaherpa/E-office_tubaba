import { useState, useEffect, useCallback } from "react";
import { UPTD } from "@/types/opd";
import { uptdService } from "@/services/uptdService";

export const useUPTDs = () => {
    const [uptds, setUptds] = useState<UPTD[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetch = useCallback(async () => {
        try {
            setLoading(true);
            const data = await uptdService.getUPTDs();
            setUptds(data);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Error");
        } finally {
            setLoading(false);
        }
    }, []);

    const addUPTD = async (data: Partial<UPTD>) => {
        try {
            await uptdService.createUPTD(data);
            await fetch();
            return { success: true };
        } catch (err: any) {
            return { success: false, error: err.message };
        }
    };

    const editUPTD = async (id: string, data: Partial<UPTD>) => {
        try {
            await uptdService.updateUPTD(id, data);
            await fetch();
            return { success: true };
        } catch (err: any) {
            return { success: false, error: err.message };
        }
    };

    const removeUPTD = async (id: string) => {
        try {
            await uptdService.deleteUPTD(id);
            await fetch();
            return { success: true };
        } catch (err: any) {
            return { success: false, error: err.message };
        }
    };

    useEffect(() => { fetch(); }, [fetch]);
    return { uptds, loading, error, refresh: fetch, addUPTD, editUPTD, removeUPTD };
};
