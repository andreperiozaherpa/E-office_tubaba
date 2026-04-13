import { useState, useEffect, useCallback } from "react";
import { OrgCategory } from "@/types/opd";
import { categoryService } from "@/services/orgCategoryService";

export const useCategories = () => {
    const [categories, setCategories] = useState<OrgCategory[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetch = useCallback(async () => {
        try {
            setLoading(true);
            const data = await categoryService.getCategories();
            setCategories(data);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Error");
        } finally {
            setLoading(false);
        }
    }, []);

    const addCategory = async (data: { name: string, description?: string }) => {
        try {
            await categoryService.createCategory(data);
            await fetch();
            return { success: true };
        } catch (err: any) {
            return { success: false, error: err.message };
        }
    };

    const editCategory = async (id: string | number, data: { name: string, description?: string }) => {
        try {
            await categoryService.updateCategory(id, data);
            await fetch();
            return { success: true };
        } catch (err: any) {
            return { success: false, error: err.message };
        }
    };

    const removeCategory = async (id: string | number) => {
        try {
            await categoryService.deleteCategory(id);
            await fetch();
            return { success: true };
        } catch (err: any) {
            return { success: false, error: err.message };
        }
    };

    useEffect(() => { fetch(); }, [fetch]);
    return { categories, loading, error, refresh: fetch, addCategory, editCategory, removeCategory };
};
