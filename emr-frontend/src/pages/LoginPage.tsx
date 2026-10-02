import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate, useLocation } from "react-router-dom";
import { loginCredentialsSchema, useLogin } from "@/features/auth";
import type { LoginCredentials } from "@/features/auth";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Eye, EyeOff } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import { useAuthStore } from "@/lib/auth/authStore";

import { PairedRevolution } from "@/components/ui/paired-revolution";

type LoginLocationState = {
    from?: {
        pathname?: string;
    };
};

export default function LoginPage() {
    const navigate = useNavigate();
    const location = useLocation();
    const loginMutation = useLogin();

    const [showPassword, setShowPassword] = useState(false);

    // fetching the isInitializing state to determine if the auth state is still being determined
    const isInitializing = useAuthStore((state) => state.isInitializing);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<LoginCredentials>({
        resolver: zodResolver(loginCredentialsSchema),
    });

    const onSubmit = async (credentials: LoginCredentials) => {
        try {
            await loginMutation.mutateAsync(credentials);

            const state = location.state as LoginLocationState | null;
            const from = state?.from?.pathname ?? "/dashboard";

            navigate(from, { replace: true });
        } catch {
            // React Query exposes the error through loginMutation.error.
        }
    };

    if (isInitializing) {
            return <PairedRevolution />;
        }

    return (
        <div className="w-full max-w-md space-y-6 px-1 sm:space-y-8 sm:px-0">
            {/* Header */}
            <div className="text-center">
                <h1 className="text-lg font-light tracking-wide sm:text-xl">
                    Sign in to your account
                </h1>

                <p className="mt-1 text-xs font-light text-muted-foreground sm:text-sm">
                    Enter your username and password to sign in
                </p>
            </div>

            {/* Form */}
            <form
                onSubmit={handleSubmit(onSubmit)}
                className="space-y-4 sm:space-y-5"
            >
                {/* Username */}
                <div className="space-y-1.5">
                    <Label htmlFor="username">Username</Label>

                    <Input
                        id="username"
                        type="text"
                        placeholder="Your username"
                        autoComplete="username"
                        aria-invalid={!!errors.username}
                        className="h-10 border-transparent bg-muted font-light sm:h-11"
                        {...register("username")}
                    />

                    {errors.username && (
                        <p className="text-xs text-destructive sm:text-sm">
                            {errors.username.message}
                        </p>
                    )}
                </div>

                {/* Password */}
                <div className="space-y-1.5">
                    <Label htmlFor="password">Password</Label>

                    <div className="relative">
                        <Input
                            id="password"
                            type={showPassword ? "text" : "password"}
                            placeholder="Your password"
                            autoComplete="current-password"
                            aria-invalid={!!errors.password}
                            className="h-10 border-transparent bg-muted pr-11 font-light sm:h-11"
                            {...register("password")}
                        />

                        <button
                            type="button"
                            onClick={() =>
                                setShowPassword((visible) => !visible)
                            }
                            className="absolute right-0 top-0 flex h-full w-11 items-center justify-center text-muted-foreground transition-colors hover:text-foreground cursor-pointer"
                            aria-label={
                                showPassword
                                    ? "Hide password"
                                    : "Show password"
                            }
                        >
                            {showPassword ? (
                                <EyeOff className="h-4 w-4" />
                            ) : (
                                <Eye className="h-4 w-4" />
                            )}
                        </button>
                    </div>

                    {errors.password && (
                        <p className="text-xs text-destructive sm:text-sm">
                            {errors.password.message}
                        </p>
                    )}
                </div>

                {/* Login error */}
                {loginMutation.error && (
                    <p
                        role="alert"
                        className="text-xs leading-relaxed text-destructive sm:text-sm"
                    >
                        {loginMutation.error.message}
                    </p>
                )}

                {/* Submit */}
                <Button
                    type="submit"
                    variant="default"
                    disabled={loginMutation.isPending}
                    className="h-10 w-full rounded-lg text-white  sm:h-11 cursor-pointer"
                >
                    {loginMutation.isPending ? <Spinner /> : "Sign in"}
                </Button>
            </form>

            {/* Account information */}
            <div className="space-y-2 px-2 text-center sm:px-0">
                <p className="text-xs font-light leading-relaxed text-muted-foreground sm:text-sm">
                    Account access is managed by your facility administrator.
                </p>

                <p className="text-[11px] font-light leading-relaxed text-muted-foreground sm:text-xs">
                    If you don't have an account, contact your administrator
                    to request access.
                </p>
            </div>
        </div>
    );
}