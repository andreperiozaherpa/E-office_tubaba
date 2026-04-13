import { useState, useEffect, useCallback } from "react";
import { CareerType } from "@/types/user";
import { careerTypeService } from "@/services/careerTypeService";

export const useCareerTypes = () => {
    const [careerTypes, setCareerTypes] = useState<CareerType[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetch = useCallback(async () => {
        try {
            setLoading(true);
            const data = await careerTypeService.getCareerTypes();
            setCareerTypes(data);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Error");
        } finally {
            setLoading(false);
        }
    }, []);

    const addCareerType = async (data: Partial<CareerType>) => {
        try {
            await careerTypeService.createCareerType(data);
            await fetch();
            return { success: true };
        } catch (err: any) {
            return { success: false, error: err.message };
        }
    };

    const editCareerType = async (id: string, data: Partial<CareerType>) => {
        try {
            await careerTypeService.updateCareerType(id, data);
            await fetch();
            return { success: true };
        } catch (err: any) {
            return { success: false, error: err.message };
        }
    };

    const removeCareerType = async (id: string) => {
        try {
            await careerTypeService.deleteCareerType(id);
            await fetch();
            return { success: true };
        } catch (err: any) {
            return { success: false, error: err.message };
        }
    };

    useEffect(() => { fetch(); }, [fetch]);
    return { careerTypes, loading, error, refresh: fetch, addCareerType, editCareerType, removeCareerType };
};
