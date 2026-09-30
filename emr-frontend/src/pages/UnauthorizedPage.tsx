import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";

export default function UnauthorizedPage() {
    const navigate = useNavigate();

    return (
        <main className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-background px-4 py-8 sm:px-6 sm:py-12">
            {/* Decorative background */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
                <div className="absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full border border-border/50 sm:h-80 sm:w-80 lg:h-96 lg:w-96" />

                <div className="absolute left-1/2 top-1/2 h-48 w-48 -translate-x-1/2 -translate-y-1/2 rounded-full border border-border/40 sm:h-60 sm:w-60 lg:h-72 lg:w-72" />

                <div className="absolute left-1/2 top-1/2 h-32 w-32 -translate-x-1/2 -translate-y-1/2 rounded-full border border-border/30 sm:h-40 sm:w-40 lg:h-48 lg:w-48" />

                <div className="absolute left-1/2 top-1/2 h-px w-64 -translate-x-1/2 bg-border/40 sm:w-80 lg:w-96" />

                <div className="absolute left-1/2 top-1/2 h-64 w-px -translate-x-1/2 bg-border/40 sm:h-80 lg:h-96" />
            </div>

            {/* Content */}
            <div className="relative z-10 flex w-full max-w-xl flex-col items-center text-center">
                {/* Message */}
                <div className="mt-6 space-y-3 sm:mt-8">
                    <h1 className="text-2xl font-light tracking-tight sm:text-3xl lg:text-4xl">
                        Access restricted
                    </h1>

                    <p className="mx-auto max-w-md px-2 text-sm font-light leading-relaxed text-muted-foreground sm:px-0 sm:text-base">
                        You don't have the required permission to access this
                        page. Your account can only access resources assigned
                        to your role.
                    </p>
                </div>

                {/* Actions */}
                <div className="mt-6 flex w-full flex-col gap-3 sm:mt-8 sm:w-auto sm:flex-row">
                    <Button
                        variant="outline"
                        onClick={() => navigate(-1)}
                        className="h-11 w-full rounded-lg px-6 font-light sm:w-auto"
                    >
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Go back
                    </Button>
                </div>

                {/* Support */}
                <p className="mt-12 max-w-sm px-4 text-xs font-light leading-relaxed text-muted-foreground/70 sm:mt-16 sm:px-0">
                    If you believe you should have access to this resource,
                    contact your facility administrator.
                </p>
            </div>
        </main>
    );
}