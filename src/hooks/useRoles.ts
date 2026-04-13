import { useState, useEffect, useCallback } from "react";
import { Role } from "@/types/user";
import { roleService } from "@/services/roleService";

export const useRoles = () => {
    const [roles, setRoles] = useState<Role[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetch = useCallback(async () => {
        try {
            setLoading(true);
            const data = await roleService.getRoles();
            setRoles(data);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Error");
        } finally {
            setLoading(false);
        }
    }, []);

    const addRole = async (data: Partial<Role>) => {
        try {
            await roleService.createRole(data);
            await fetch();
            return { success: true };
        } catch (err: any) {
            return { success: false, error: err.message };
        }
    };

    const editRole = async (id: string, data: Partial<Role>) => {
        try {
            await roleService.updateRole(id, data);
            await fetch();
            return { success: true };
        } catch (err: any) {
            return { success: false, error: err.message };
        }
    };

    const removeRole = async (id: string) => {
        try {
            await roleService.deleteRole(id);
            await fetch();
            return { success: true };
        } catch (err: any) {
            return { success: false, error: err.message };
        }
    };

    useEffect(() => { fetch(); }, [fetch]);
    return { roles, loading, error, refresh: fetch, addRole, editRole, removeRole };
};
