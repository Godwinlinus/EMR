import { Skeleton } from "@/components/ui/skeleton";

export function AppLayoutSkeleton() {
    return (
        <div className="flex min-h-screen w-full">
            {/* Sidebar */}
            <aside className="hidden w-64 border-r md:block">
                <div className="flex h-full flex-col">
                    {/* Logo */}
                    <div className="flex h-16 items-center border-b px-4">
                        <Skeleton className="h-5 w-24" />
                    </div>

                    {/* Navigation */}
                    <div className="flex-1 space-y-6 p-4">
                        {/* Overview */}
                        <div className="space-y-2">
                            <Skeleton className="h-4 w-20" />
                            <Skeleton className="h-9 w-full" />
                        </div>

                        {/* Clinical */}
                        <div className="space-y-2">
                            <Skeleton className="h-4 w-16" />
                            <Skeleton className="h-9 w-full" />
                            <Skeleton className="h-9 w-full" />
                            <Skeleton className="h-9 w-full" />
                            <Skeleton className="h-9 w-full" />
                        </div>

                        {/* Services */}
                        <div className="space-y-2">
                            <Skeleton className="h-4 w-16" />
                            <Skeleton className="h-9 w-full" />
                            <Skeleton className="h-9 w-full" />
                            <Skeleton className="h-9 w-full" />
                        </div>

                        {/* Administration */}
                        <div className="space-y-2">
                            <Skeleton className="h-4 w-28" />
                            <Skeleton className="h-9 w-full" />
                            <Skeleton className="h-9 w-full" />
                        </div>
                    </div>

                    {/* Logout */}
                    <div className="border-t p-4">
                        <Skeleton className="h-9 w-full" />
                    </div>
                </div>
            </aside>

            {/* Main */}
            <div className="flex min-w-0 flex-1 flex-col">
                {/* Header */}
                <header className="flex h-16 items-center justify-between border-b px-6">
                    <div className="flex items-center gap-3">
                        <Skeleton className="h-8 w-8 rounded-md" />
                        <Skeleton className="h-5 w-24" />
                    </div>

                    <div className="flex items-center gap-3">
                        <Skeleton className="h-8 w-8 rounded-full" />
                        <Skeleton className="h-4 w-20" />
                    </div>
                </header>

                {/* Page */}
                <main className="flex-1 p-6 md:p-8">
                    <div className="space-y-8">
                        {/* Heading */}
                        <div className="space-y-3">
                            <Skeleton className="h-8 w-64" />
                            <Skeleton className="h-4 w-40" />
                        </div>

                        {/* Cards */}
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                            {Array.from({ length: 9 }).map((_, index) => (
                                <div
                                    key={index}
                                    className="rounded-xl border p-6"
                                >
                                    <Skeleton className="mb-5 h-5 w-5" />
                                    <Skeleton className="h-5 w-28" />
                                </div>
                            ))}
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
}