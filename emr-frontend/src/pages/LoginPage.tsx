import { useNavigate } from "react-router";
import { useLogin } from "@/features/auth";
import type { LoginCredentials } from "@/features/auth";

export default function LoginPage() {
    const navigate = useNavigate();
    const loginMutation = useLogin();

    const handleSubmit = async (credentials: LoginCredentials): Promise<void> => {
        try {
            await loginMutation.mutateAsync(credentials);
            navigate("/");
        } catch {
            // loginMutation.error is set by React Query for display
        }
    };

    void handleSubmit; // TODO: wire into the real login form

    return null;
}