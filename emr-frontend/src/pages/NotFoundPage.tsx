import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";

export default function NotFoundPage() {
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
                {/* 404 */}
                <div className="relative">
                    <span className="select-none text-[7rem] font-extralight leading-none tracking-[-0.08em] text-muted-foreground/20 sm:text-[10rem] lg:text-[12rem]">
                        404
                    </span>

                    <span className="absolute inset-0 flex items-center justify-center text-5xl font-light tracking-[-0.04em] text-foreground sm:text-7xl lg:text-8xl">
                        404
                    </span>
                </div>

                {/* Message */}
                <div className="mt-6 space-y-3 sm:mt-8">
                    <h1 className="text-2xl font-light tracking-tight sm:text-3xl">
                        Page not found
                    </h1>

                    <p className="mx-auto max-w-md px-2 text-sm font-light leading-relaxed text-muted-foreground sm:px-0 sm:text-base">
                        The page you're looking for doesn't exist, has been
                        moved, or you may not have access to it.
                    </p>
                </div>

                {/* Actions */}
                <div className="mt-6 flex w-full flex-col gap-3 sm:mt-8 sm:w-auto sm:flex-row">
                    <Button
                        onClick={() => navigate("/dashboard")}
                        className="h-11 w-full rounded-lg bg-brand-teal px-6 font-light text-white hover:bg-brand-teal/90 sm:w-auto"
                    >
                        Go to dashboard
                        <ArrowUpRight className="ml-2 h-4 w-4" />
                    </Button>

                    <Button
                        variant="outline"
                        onClick={() => navigate(-1)}
                        className="h-11 w-full rounded-lg px-6 font-light sm:w-auto"
                    >
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Go back
                    </Button>
                </div>

                {/* Footer */}
                <p className="mt-12 text-xs font-light tracking-wide text-muted-foreground/70 sm:mt-16">
                    Electronic health system
                </p>
            </div>
        </main>
    );
}