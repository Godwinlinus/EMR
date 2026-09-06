import type { UserStatus } from "./schemas/schema";

export interface Response {
    id: number;
    username: string;
    email: string | null;
    full_name: string;
    phone: string | null;
    status: UserStatus;
    roles?: string[];
    last_login_at: string | null;
    created_at: string;
}