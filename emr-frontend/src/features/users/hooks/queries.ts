import {
    useQuery,
    keepPreviousData,
} from "@tanstack/react-query";
import { usersApi } from "../api/users.api";
import { usersKeys } from "./mutations";
export function useUsers(params?: { page?: number; limit?: number }) {
    return useQuery({
        queryKey: usersKeys.list(params),
        queryFn: () => usersApi.list(params),
        placeholderData: keepPreviousData,
    });
}

export function useUser(id: number) {
    return useQuery({
        queryKey: usersKeys.detail(id),
        queryFn: () => usersApi.get(id),
        enabled: !!id,
    });
}