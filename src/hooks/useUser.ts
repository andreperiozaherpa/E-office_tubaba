import { useState, useEffect, useCallback } from "react";
import { User } from "@/types/user";
import { userService } from "@/services/userService";

export const useUser = (id?: string) => {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    const fetchUser = useCallback(async () => {
        if (!id) return;
        try {
            setLoading(true);
            const data = await userService.getUserById(id);
            setUser(data);
            setError(null);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Unknown error");
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        fetchUser();
    }, [fetchUser]);

    return { user, loading, error, refresh: fetchUser };
};
