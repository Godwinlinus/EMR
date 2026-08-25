export interface CreateInput {
    username: string;
    email?: string;
    password: string;
    full_name: string;
    phone?: string;
    role_ids: number[];
}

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

export type UserStatus =
    | "active"
    | "inactive"
    | "suspended";

export interface SetStatusInput {
    status: UserStatus;
}