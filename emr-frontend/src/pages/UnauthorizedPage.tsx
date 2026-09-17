import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";

export default function UnauthorizedPage() {
    const navigate = useNavigate();

    return (
        <div className="flex min-h-screen flex-col items-center justify-center gap-4 text-center">
            <h1 className="text-2xl font-semibold">Access denied</h1>
            <p className="text-muted-foreground max-w-md">
                You don't have permission to view this page. If you believe
                this is a mistake, contact an administrator.
            </p>
            <div className="flex gap-2">
                <Button variant="outline" onClick={() => navigate(-1)}>
                    Go back
                </Button>
                <Button onClick={() => navigate("/dashboard")}>
                    Go to dashboard
                </Button>
            </div>
        </div>
    );
}