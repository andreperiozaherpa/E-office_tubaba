import { useState, useEffect, useCallback } from "react";
import { Position } from "@/types/user";
import { positionService } from "@/services/positionService";

export const usePositions = () => {
    const [positions, setPositions] = useState<Position[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetch = useCallback(async () => {
        try {
            setLoading(true);
            const data = await positionService.getPositions();
            setPositions(data);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Error");
        } finally {
            setLoading(false);
        }
    }, []);

    const addPosition = async (data: Partial<Position>) => {
        try {
            await positionService.createPosition(data);
            await fetch();
            return { success: true };
        } catch (err: any) {
            return { success: false, error: err.message };
        }
    };

    const editPosition = async (id: string, data: Partial<Position>) => {
        try {
            await positionService.updatePosition(id, data);
            await fetch();
            return { success: true };
        } catch (err: any) {
            return { success: false, error: err.message };
        }
    };

    const removePosition = async (id: string) => {
        try {
            await positionService.deletePosition(id);
            await fetch();
            return { success: true };
        } catch (err: any) {
            return { success: false, error: err.message };
        }
    };

    useEffect(() => { fetch(); }, [fetch]);
    return { positions, loading, error, refresh: fetch, addPosition, editPosition, removePosition };
};
