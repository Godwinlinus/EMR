import { useEffect } from "react";
import { useAuthStore } from "@/stores/authStore";

export function useAuthStorageSync(): void {
    const setAuthenticated = useAuthStore(
        (state) => state.setAuthenticated,
    );

    useEffect(() => {
        const handleStorage = (event: StorageEvent) => {
            if (event.key !== "accessToken") {
                return;
            }

            setAuthenticated(Boolean(event.newValue));
        };

        window.addEventListener("storage", handleStorage);

        return () => {
            window.removeEventListener("storage", handleStorage);
        };
    }, [setAuthenticated]);
}