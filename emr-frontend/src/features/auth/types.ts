export interface LoginCredentials {
    username: string;
    password: string;
}

export interface RefreshRequest {
    refresh_token: string;
}

export interface LogoutRequest {
    refresh_token: string;
}