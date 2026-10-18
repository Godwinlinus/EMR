import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Users, UserPlus, ShieldCheck, ChevronLeft, ChevronRight, RefreshCw, AlertCircle } from "lucide-react";

import { useUsers } from "../hooks/queries";
import { useHasAccess } from "@/hooks/useHasAccess";
import { PERMISSIONS } from "@/constants/permissions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function UserListPage() {
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState("");

    const navigate = useNavigate();

    const { data, isLoading, isError, refetch, isFetching } = useUsers({
        page,
        limit: 20,
    });

    const canView = useHasAccess({
        permissions: [PERMISSIONS.USERS_VIEW],
    });

    const canCreate = useHasAccess({
        permissions: [PERMISSIONS.USERS_CREATE],
    });

    const users = data?.data ?? [];
    const meta = data?.meta;

    // Client-side filtering of the currently loaded page.
    const filteredUsers = users.filter((user) => {
        const query = search.trim().toLowerCase();

        return (
            user.full_name?.toLowerCase().includes(query) ||
            user.username?.toLowerCase().includes(query) ||
            user.roles?.some((role) =>
                role.toLowerCase().includes(query)
            )
        );
    });

    const totalUsers = meta?.total ?? users.length;
    const totalPages = meta?.total_pages ?? 1;
    const currentPage = meta?.page ?? page;

    const getStatusStyle = (status: string) => {
        switch (status?.toLowerCase()) {
            case "active":
                return "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20";
            case "inactive":
                return "bg-gray-100 text-gray-600 ring-1 ring-gray-500/20";
            case "suspended":
                return "bg-red-50 text-red-700 ring-1 ring-red-600/20";
            default:
                return "bg-amber-50 text-amber-700 ring-1 ring-amber-600/20";
        }
    };

    if (!canView) {
        return (
            <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-center">
                <div className="rounded-full bg-muted p-4">
                    <ShieldCheck className="h-8 w-8 text-muted-foreground" />
                </div>
                <h2 className="text-lg font-semibold">Access restricted</h2>
                <p className="max-w-sm text-sm text-muted-foreground">
                    You don't have permission to view user management.
                </p>
            </div>
        );
    }

    return (
        <div className="min-h-full space-y-7 pb-8">
            {/* Page heading */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <div className="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
                        <span>Administration</span>
                        <span>/</span>
                        <span className="text-foreground">Users</span>
                    </div>

                    <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                        User Management
                    </h1>

                    <p className="mt-1 text-sm text-muted-foreground">
                        Manage staff accounts, roles, and account access.
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    <Button
                        variant="outline"
                        onClick={() => refetch()}
                        disabled={isFetching}
                        className="gap-2"
                    >
                        <RefreshCw
                            className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
                        />
                        Refresh
                    </Button>

                    {canCreate && (
                        <Button
                            onClick={() => navigate("/users/new")}
                            className="gap-2"
                        >
                            <UserPlus className="h-4 w-4" />
                            Add user
                        </Button>
                    )}
                </div>
            </div>

            {/* Summary cards */}
            <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border bg-card p-5 shadow-sm">
                    <div className="flex items-start justify-between">
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">
                                Total users
                            </p>
                            <p className="mt-2 text-3xl font-bold tracking-tight">
                                {isLoading ? "—" : totalUsers.toLocaleString()}
                            </p>
                            <p className="mt-1 text-xs text-muted-foreground">
                                Registered accounts
                            </p>
                        </div>

                        <div className="rounded-xl bg-primary/10 p-3">
                            <Users className="h-5 w-5 text-primary" />
                        </div>
                    </div>
                </div>

                <div className="rounded-xl border bg-card p-5 shadow-sm">
                    <div className="flex items-start justify-between">
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">
                                Current page
                            </p>
                            <p className="mt-2 text-3xl font-bold tracking-tight">
                                {isLoading ? "—" : currentPage}
                                <span className="ml-1 text-base font-medium text-muted-foreground">
                                    / {totalPages}
                                </span>
                            </p>
                            <p className="mt-1 text-xs text-muted-foreground">
                                {users.length} accounts loaded
                            </p>
                        </div>

                        <div className="rounded-xl bg-blue-500/10 p-3">
                            <ShieldCheck className="h-5 w-5 text-blue-600" />
                        </div>
                    </div>
                </div>
            </div>

            {/* User table container */}
            <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
                <div className="flex flex-col gap-4 border-b p-5 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="font-semibold">All users</h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            View and manage registered staff accounts.
                        </p>
                    </div>

                    <div className="relative w-full sm:max-w-xs">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Search name, username, or role..."
                            className="pl-9"
                        />
                    </div>
                </div>

                {isError ? (
                    <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
                        <div className="rounded-full bg-destructive/10 p-3">
                            <AlertCircle className="h-6 w-6 text-destructive" />
                        </div>
                        <h3 className="font-semibold">Couldn't load users</h3>
                        <p className="text-sm text-muted-foreground">
                            Something went wrong while retrieving user accounts.
                        </p>
                        <Button variant="outline" onClick={() => refetch()}>
                            Try again
                        </Button>
                    </div>
                ) : isLoading ? (
                    <div className="space-y-4 p-5">
                        {Array.from({ length: 6 }).map((_, index) => (
                            <div
                                key={index}
                                className="flex animate-pulse items-center gap-4"
                            >
                                <div className="h-10 w-10 rounded-full bg-muted" />
                                <div className="flex-1 space-y-2">
                                    <div className="h-3 w-1/3 rounded bg-muted" />
                                    <div className="h-3 w-1/4 rounded bg-muted" />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : filteredUsers.length === 0 ? (
                    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
                        <div className="rounded-full bg-muted p-4">
                            <Users className="h-7 w-7 text-muted-foreground" />
                        </div>
                        <h3 className="mt-4 font-semibold">
                            {search ? "No matching users" : "No users yet"}
                        </h3>
                        <p className="mt-1 text-sm text-muted-foreground">
                            {search
                                ? "Try a different name, username, or role."
                                : "User accounts will appear here when they are created."}
                        </p>
                        {search && (
                            <Button
                                variant="ghost"
                                className="mt-2"
                                onClick={() => setSearch("")}
                            >
                                Clear search
                            </Button>
                        )}
                    </div>
                ) : (
                    <>
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[680px] text-sm">
                                <thead>
                                    <tr className="border-b bg-muted/40 text-left text-xs uppercase tracking-wider text-muted-foreground">
                                        <th className="px-5 py-4 font-medium">
                                            Staff member
                                        </th>
                                        <th className="px-5 py-4 font-medium">
                                            Username
                                        </th>
                                        <th className="px-5 py-4 font-medium">
                                            Roles
                                        </th>
                                        <th className="px-5 py-4 font-medium">
                                            Status
                                        </th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-border">
                                    {filteredUsers.map((user) => (
                                        <tr
                                            key={user.id}
                                            className="transition-colors hover:bg-muted/30"
                                        >
                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                                                        {user.full_name
                                                            ?.trim()
                                                            .split(/\s+/)
                                                            .slice(0, 2)
                                                            .map((part) => part[0])
                                                            .join("")
                                                            .toUpperCase() || "U"}
                                                    </div>

                                                    <div className="min-w-0">
                                                        <p className="truncate font-medium">
                                                            {user.full_name}
                                                        </p>
                                                        <p className="mt-0.5 text-xs text-muted-foreground">
                                                            ID: {user.id}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>

                                            <td className="px-5 py-4 text-muted-foreground">
                                                {user.username}
                                            </td>

                                            <td className="px-5 py-4">
                                                <div className="flex flex-wrap gap-1.5">
                                                    {user.roles?.length ? (
                                                        user.roles.map((role) => (
                                                            <span
                                                                key={role}
                                                                className="inline-flex rounded-md border bg-muted/50 px-2 py-1 text-xs font-medium"
                                                            >
                                                                {role}
                                                            </span>
                                                        ))
                                                    ) : (
                                                        <span className="text-muted-foreground">
                                                            No roles assigned
                                                        </span>
                                                    )}
                                                </div>
                                            </td>

                                            <td className="px-5 py-4">
                                                <span
                                                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium capitalize ${getStatusStyle(user.status)}`}
                                                >
                                                    <span className="h-1.5 w-1.5 rounded-full bg-current" />
                                                    {user.status || "Unknown"}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        <div className="flex flex-col gap-3 border-t px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                            <p className="text-sm text-muted-foreground">
                                Showing{" "}
                                <span className="font-medium text-foreground">
                                    {filteredUsers.length}
                                </span>{" "}
                                of{" "}
                                <span className="font-medium text-foreground">
                                    {users.length}
                                </span>{" "}
                                users on this page
                            </p>

                            <div className="flex items-center justify-between gap-3 sm:justify-end">
                                <p className="whitespace-nowrap text-sm text-muted-foreground">
                                    Page {currentPage} of {totalPages}
                                </p>

                                <div className="flex gap-2">
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        aria-label="Previous page"
                                        disabled={currentPage <= 1 || isFetching}
                                        onClick={() =>
                                            setPage((previous) => previous - 1)
                                        }
                                    >
                                        <ChevronLeft className="h-4 w-4" />
                                    </Button>

                                    <Button
                                        variant="outline"
                                        size="icon"
                                        aria-label="Next page"
                                        disabled={
                                            currentPage >= totalPages ||
                                            isFetching
                                        }
                                        onClick={() =>
                                            setPage((previous) => previous + 1)
                                        }
                                    >
                                        <ChevronRight className="h-4 w-4" />
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}