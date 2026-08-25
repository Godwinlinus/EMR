import { useNavigate } from "react-router";
import { useAuthStore } from "@/stores/authStore";
import type { LoginCredentials } from "@/types/auth";

export default function LoginPage() {
    const navigate = useNavigate();
    const login = useAuthStore((state) => state.login);

    const handleSubmit = async (
        credentials: LoginCredentials,
    ): Promise<void> => {
        await login(credentials);
        navigate("/");
    };

    // Keep the existing form JSX here.
    // Pass handleSubmit to the form component.
    return null;
}