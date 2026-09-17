import { Outlet } from "react-router-dom";

export default function AppLayout() {
    return (
        <div className="flex min-h-screen">
            {/* TODO: real sidebar nav */}
            <aside className="w-64 border-r">Sidebar</aside>

            <div className="flex flex-1 flex-col">
                {/* TODO: real header — user menu, breadcrumbs, etc. */}
                <header className="border-b p-4">Header</header>

                <main className="flex-1 p-6">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}