import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocation, useNavigate } from "react-router-dom";

import {
    AlertCircle,
    CheckCircle2,
    Eye,
    EyeOff,
    LockKeyhole,
} from "lucide-react";

import {
    loginCredentialsSchema,
    useLogin,
} from "@/features/auth";
import type { LoginCredentials } from "@/features/auth";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useAuthStore } from "@/lib/auth/authStore";
import { PairedRevolution } from "@/components/ui/paired-revolution";

type LoginLocationState = {
    from?: {
        pathname?: string;
        search?: string;
        hash?: string;
    };
};

function getLoginDestination(state: LoginLocationState | null): string {
    const from = state?.from;

    if (!from?.pathname || !from.pathname.startsWith("/") || from.pathname.startsWith("//")) {
        return "/dashboard";
    }

    return `${from.pathname}${from.search ?? ""}${from.hash ?? ""}`;
}

export default function LoginPage() {
    const navigate = useNavigate();
    const location = useLocation();

    const loginMutation = useLogin();

    const user = useAuthStore((state) => state.user);
    const isInitializing = useAuthStore(
        (state) => state.isInitializing,
    );

    const [showPassword, setShowPassword] = useState(false);

    const {
        register,
        handleSubmit,
        setFocus,
        formState: { errors, isSubmitting },
    } = useForm<LoginCredentials>({
        resolver: zodResolver(loginCredentialsSchema),
        mode: "onTouched",
        reValidateMode: "onChange",
        shouldFocusError: true,
    });

    const locationState =
        location.state as LoginLocationState | null;

    const destination = getLoginDestination(locationState);

    const isBusy =
        loginMutation.isPending || isSubmitting;

    // Redirect authenticated users away from the login page.
    useEffect(() => {
        if (!isInitializing && user) {
            navigate(destination, { replace: true });
        }
    }, [isInitializing, user, destination, navigate]);

    // Focus the username field when the login page is ready.
    useEffect(() => {
        if (!isInitializing && !user) {
            setFocus("username");
        }
    }, [isInitializing, user, setFocus]);

    const onSubmit = async (credentials: LoginCredentials) => {
        if (isBusy) return;

        try {
            await loginMutation.mutateAsync(credentials);

            navigate(destination, { replace: true });
        } catch {
            // The mutation error is rendered below.
            // Keep the username and password available for correction.
        }
    };

    if (isInitializing || user) {
        return (
            <div
                className="flex min-h-48 w-full items-center justify-center"
                role="status"
                aria-label="Checking authentication"
            >
                <PairedRevolution />
            </div>
        );
    }

    const loginError = loginMutation.error;

    return (
        <div className="w-full max-w-md space-y-6 px-1 sm:space-y-8 sm:px-0">
            {/* Header */}
            <div className="text-center">
                <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                    <LockKeyhole size={22} />
                </div>

                <h1 className="text-lg font-semibold tracking-tight sm:text-xl">
                    Sign in to your account
                </h1>

                <p className="mt-2 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                    Enter your username and password to access your workspace.
                </p>
            </div>

            {/* Form */}
            <form
                onSubmit={handleSubmit(onSubmit)}
                className="space-y-5"
                noValidate
                aria-busy={isBusy}
            >
                {/* Username */}
                <div className="space-y-2">
                    <Label htmlFor="username">
                        Username
                    </Label>

                    <Input
                        id="username"
                        type="text"
                        placeholder="Your username"
                        autoComplete="username"
                        autoCapitalize="none"
                        spellCheck={false}
                        disabled={isBusy}
                        aria-invalid={Boolean(errors.username)}
                        aria-describedby={
                            errors.username
                                ? "username-error"
                                : undefined
                        }
                        className="h-11 border-transparent bg-muted/70 font-normal transition-colors focus-visible:bg-background"
                        {...register("username", {
                            onChange: () => {
                                if (loginMutation.error) {
                                    loginMutation.reset();
                                }
                            },
                        })}
                    />

                    {errors.username && (
                        <p
                            id="username-error"
                            role="alert"
                            className="flex items-start gap-1.5 text-xs leading-relaxed text-destructive"
                        >
                            <AlertCircle
                                size={14}
                                className="mt-0.5 shrink-0"
                            />
                            {errors.username.message}
                        </p>
                    )}
                </div>

                {/* Password */}
                <div className="space-y-2">
                    <Label htmlFor="password">
                        Password
                    </Label>

                    <div className="relative">
                        <Input
                            id="password"
                            type={showPassword ? "text" : "password"}
                            placeholder="Your password"
                            autoComplete="current-password"
                            disabled={isBusy}
                            aria-invalid={Boolean(errors.password)}
                            aria-describedby={
                                errors.password
                                    ? "password-error"
                                    : undefined
                            }
                            className="h-11 border-transparent bg-muted/70 pr-12 font-normal transition-colors focus-visible:bg-background"
                            {...register("password", {
                                onChange: () => {
                                    if (loginMutation.error) {
                                        loginMutation.reset();
                                    }
                                },
                            })}
                        />

                        <button
                            type="button"
                            onClick={() =>
                                setShowPassword((visible) => !visible)
                            }
                            disabled={isBusy}
                            className="absolute right-1 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                            aria-label={
                                showPassword
                                    ? "Hide password"
                                    : "Show password"
                            }
                            aria-pressed={showPassword}
                        >
                            {showPassword ? (
                                <EyeOff size={17} />
                            ) : (
                                <Eye size={17} />
                            )}
                        </button>
                    </div>

                    {errors.password && (
                        <p
                            id="password-error"
                            role="alert"
                            className="flex items-start gap-1.5 text-xs leading-relaxed text-destructive"
                        >
                            <AlertCircle
                                size={14}
                                className="mt-0.5 shrink-0"
                            />
                            {errors.password.message}
                        </p>
                    )}
                </div>

                {/* Login error */}
                {loginError && (
                    <div
                        role="alert"
                        aria-live="polite"
                        className="flex gap-3 rounded-xl border border-destructive/20 bg-destructive/5 p-3.5"
                    >
                        <AlertCircle
                            size={18}
                            className="mt-0.5 shrink-0 text-destructive"
                        />

                        <div className="min-w-0">
                            <p className="text-sm font-medium text-destructive">
                                Sign-in unsuccessful
                            </p>

                            <p className="mt-1 break-words text-xs leading-relaxed text-destructive/90">
                                {loginError.message ||
                                    "We couldn't sign you in. Check your credentials and try again."}
                            </p>
                        </div>
                    </div>
                )}

                {/* Submit */}
                <Button
                    type="submit"
                    disabled={isBusy}
                    className="h-11 w-full rounded-lg font-medium text-white transition-all active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70"
                >
                    {isBusy ? (
                        <>
                            <Spinner />
                            <span>Signing you in...</span>
                        </>
                    ) : (
                        "Sign in"
                    )}
                </Button>

                {/* Keyboard hint */}
                <p className="text-center text-[11px] text-muted-foreground">
                    Press Enter to sign in securely.
                </p>
            </form>

            {/* Account information */}
            <div className="space-y-3 border-t border-border/60 px-2 pt-5 text-center sm:px-0">
                <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
                    Account access is managed by your facility administrator.
                </p>

                <p className="text-[11px] leading-relaxed text-muted-foreground sm:text-xs">
                    If you don't have an account, contact your administrator
                    to request access.
                </p>

                <div className="flex items-center justify-center gap-1.5 pt-1 text-[10px] text-muted-foreground/80">
                    <CheckCircle2 size={13} />
                    Authorized access only
                </div>
            </div>
        </div>
    );
}