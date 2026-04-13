import { useState, useEffect, useCallback } from "react";
import { User } from "@/types/user";
import { userService } from "@/services/userService";

export const useUsers = () => {
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    const fetchUsers = useCallback(async () => {
        try {
            setLoading(true);
            const data = await userService.getUsers();
            setUsers(data);
            setError(null);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Unknown error");
        } finally {
            setLoading(false);
        }
    }, []);

    const addUser = async (data: Partial<User> & { password?: string }) => {
        try {
            await userService.createUser(data);
            await fetchUsers();
            return { success: true };
        } catch (err: any) {
            return { success: false, error: err.message };
        }
    };

    const editUser = async (id: string, data: Partial<User>) => {
        try {
            await userService.updateUser(id, data);
            await fetchUsers();
            return { success: true };
        } catch (err: any) {
            return { success: false, error: err.message };
        }
    };

    const removeUser = async (id: string) => {
        try {
            await userService.deleteUser(id);
            await fetchUsers();
            return { success: true };
        } catch (err: any) {
            return { success: false, error: err.message };
        }
    };

    useEffect(() => {
        fetchUsers();
    }, [fetchUsers]);

    return { 
        users, loading, error, 
        refresh: fetchUsers, 
        addUser, editUser, removeUser 
    };
};
