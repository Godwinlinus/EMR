
import { useNavigate } from "react-router-dom";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
    UserRound,
    Mail,
    LockKeyhole,
    Phone,
    ShieldCheck,
    UserPlus,
    LoaderCircle,
    AlertCircle,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";

import { useRoles } from "@/features/roles";
import { useCreateUser } from "../hooks/mutations";
import {
    createUserSchema,
    type CreateInput,
} from "../schemas/schema";

export default function CreateUserDialog() {
    const navigate = useNavigate();
    const createUser = useCreateUser();
    const { data: roles = [], isLoading: isLoadingRoles } = useRoles();

    const {
        register,
        handleSubmit,
        control,
        formState: { errors },
    } = useForm<CreateInput>({
        resolver: zodResolver(createUserSchema),
        defaultValues: {
            username: "",
            email: "",
            password: "",
            full_name: "",
            phone: "",
            role_ids: [],
        },
    });

    const onSubmit = (data: CreateInput) => {
        createUser.mutate(data, {
            onSuccess: () => navigate("/users"),
        });
    };

    const inputClassName =
        "h-10 rounded-lg border-border bg-background shadow-none transition-colors focus-visible:ring-2";

    const renderError = (message?: string) =>
        message ? (
            <p className="mt-1.5 flex items-center gap-1.5 text-sm text-destructive">
                <AlertCircle className="size-3.5 shrink-0" />
                {message}
            </p>
        ) : null;

    return (
        <div className="mx-auto w-full max-w-4xl space-y-6 pb-8">
            {/* Page heading */}
            <div className="space-y-1">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <UserRound className="size-4" />
                    User management
                    <span>/</span>
                    <span className="text-foreground">Create user</span>
                </div>

                <h1 className="text-2xl font-semibold tracking-tight">
                    Create a new user
                </h1>

                <p className="text-sm text-muted-foreground">
                    Add a staff account and assign the appropriate system roles.
                </p>
            </div>

            <form
                onSubmit={handleSubmit(onSubmit)}
                className="overflow-hidden rounded-xl border bg-card"
            >
                {/* Account details */}
                <section className="space-y-5 p-5 sm:p-6">
                    <div className="flex items-start gap-3">
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                            <UserRound className="size-5" />
                        </div>

                        <div className="space-y-1">
                            <h2 className="font-semibold">Account details</h2>
                            <p className="text-sm text-muted-foreground">
                                Basic information used to identify the user.
                            </p>
                        </div>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                        <div className="space-y-2">
                            <Label htmlFor="full_name">Full name</Label>
                            <Input
                                id="full_name"
                                placeholder="e.g. Dr Ibrahim Musa"
                                autoComplete="name"
                                aria-invalid={!!errors.full_name}
                                className={inputClassName}
                                {...register("full_name")}
                            />
                            {renderError(errors.full_name?.message)}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="username">Username</Label>
                            <Input
                                id="username"
                                placeholder="e.g. ibrahim.musa"
                                autoComplete="username"
                                aria-invalid={!!errors.username}
                                className={inputClassName}
                                {...register("username")}
                            />
                            {renderError(errors.username?.message)}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="password">Password</Label>
                            <div className="relative">
                                <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                    id="password"
                                    type="password"
                                    placeholder="Create a password"
                                    autoComplete="new-password"
                                    aria-invalid={!!errors.password}
                                    className={`pl-9 ${inputClassName}`}
                                    {...register("password")}
                                />
                            </div>
                            {renderError(errors.password?.message)}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="email">Email address</Label>
                            <div className="relative">
                                <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                    id="email"
                                    type="email"
                                    placeholder="staff@hospital.com"
                                    autoComplete="email"
                                    aria-invalid={!!errors.email}
                                    className={`pl-9 ${inputClassName}`}
                                    {...register("email")}
                                />
                            </div>
                            {renderError(errors.email?.message)}
                        </div>

                        <div className="space-y-2 sm:col-span-2">
                            <Label htmlFor="phone">Phone number</Label>
                            <div className="relative">
                                <Phone className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                    id="phone"
                                    type="tel"
                                    placeholder="Enter phone number"
                                    autoComplete="tel"
                                    aria-invalid={!!errors.phone}
                                    className={`pl-9 ${inputClassName}`}
                                    {...register("phone")}
                                />
                            </div>
                            {renderError(errors.phone?.message)}
                        </div>
                    </div>
                </section>

                <Separator />

                {/* Role assignment */}
                <section className="space-y-5 p-5 sm:p-6">
                    <div className="flex items-start gap-3">
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                            <ShieldCheck className="size-5" />
                        </div>

                        <div className="space-y-1">
                            <h2 className="font-semibold">Assign roles</h2>
                            <p className="text-sm text-muted-foreground">
                                Choose the roles that determine this user's access.
                            </p>
                        </div>
                    </div>

                    <Controller
                        name="role_ids"
                        control={control}
                        render={({ field }) => (
                            <div className="space-y-3">
                                {isLoadingRoles ? (
                                    <div className="flex items-center gap-2 rounded-lg border p-4 text-sm text-muted-foreground">
                                        <LoaderCircle className="size-4 animate-spin" />
                                        Loading available roles...
                                    </div>
                                ) : roles.length === 0 ? (
                                    <div className="rounded-lg border border-dashed p-6 text-center">
                                        <ShieldCheck className="mx-auto mb-2 size-6 text-muted-foreground" />
                                        <p className="text-sm font-medium">
                                            No roles available
                                        </p>
                                        <p className="mt-1 text-sm text-muted-foreground">
                                            Create or configure roles before assigning access.
                                        </p>
                                    </div>
                                ) : (
                                    <div className="grid gap-3 sm:grid-cols-2">
                                        {roles.map((role) => {
                                            const checked =
                                                field.value.includes(role.id);

                                            return (
                                                <label
                                                    key={role.id}
                                                    className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition-colors ${
                                                        checked
                                                            ? "border-primary/60 bg-primary/5"
                                                            : "border-border hover:bg-muted/50"
                                                    }`}
                                                >
                                                    <Checkbox
                                                        checked={checked}
                                                        onCheckedChange={(value) => {
                                                            const selected = value === true;

                                                            field.onChange(
                                                                selected
                                                                    ? [...field.value, role.id]
                                                                    : field.value.filter(
                                                                          (id) => id !== role.id
                                                                      )
                                                            );
                                                        }}
                                                        className="mt-0.5"
                                                    />

                                                    <span className="min-w-0 flex-1">
                                                        <span className="block text-sm font-medium">
                                                            {role.name}
                                                        </span>
                                                        <span className="mt-1 block text-xs text-muted-foreground">
                                                            {checked
                                                                ? "Role selected"
                                                                : "Select to assign this role"}
                                                        </span>
                                                    </span>
                                                </label>
                                            );
                                        })}
                                    </div>
                                )}

                                {renderError(errors.role_ids?.message)}
                            </div>
                        )}
                    />
                </section>

                <Separator />

                {/* Submission */}
                <footer className="space-y-3 bg-muted/20 p-5 sm:px-6">
                    {createUser.isError && (
                        <div
                            role="alert"
                            className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
                        >
                            <AlertCircle className="mt-0.5 size-4 shrink-0" />
                            <span>
                                {createUser.error instanceof Error
                                    ? createUser.error.message
                                    : "Unable to create the user. Please try again."}
                            </span>
                        </div>
                    )}

                    <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                        <Button
                            type="button"
                            variant="outline"
                            disabled={createUser.isPending}
                            onClick={() => navigate("/users")}
                        >
                            Cancel
                        </Button>

                        <Button
                            type="submit"
                            disabled={createUser.isPending || isLoadingRoles}
                        >
                            {createUser.isPending ? (
                                <>
                                    <LoaderCircle className="size-4 animate-spin" />
                                    Creating user...
                                </>
                            ) : (
                                <>
                                    <UserPlus className="size-4" />
                                    Create user
                                </>
                            )}
                        </Button>
                    </div>
                </footer>
            </form>
        </div>
    );
}
