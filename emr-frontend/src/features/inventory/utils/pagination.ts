import type { ApiPaginated } from "@/types/api";

export const totalOf = <T,>(res?: ApiPaginated<T>) => res?.meta.total;  