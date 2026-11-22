import type { ReactNode } from "react";

import {
    UserRound,
    CalendarDays,
    Pencil,
    Phone,
    ArrowLeft,
} from "lucide-react";

import { cn } from "@/lib/utils";
import PatientIdentitySkeleton from "../skeletons/PatientIdentitySkeleton";
import type { Patient } from "../types";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

interface PatientIdentityHeaderProps {
    patient: Patient;
    fullName: string;
    initials: string;
    isArchived?: boolean;
    isEditing?: boolean;
    actions?: ReactNode;
    isLoading?: boolean;
    prevNavPath?: string;
    preNavTitle?: string;
    prevNavAria?: string;
    formatLabel: (value: string) => string;
    formatDate: (date: string) => string;
}

export default function PatientIdentityHeader({
    patient,
    fullName,
    initials,
    isArchived,
    isEditing = false,
    isLoading,
    actions,
    prevNavAria,
    preNavTitle,
    prevNavPath,
    formatLabel,
    formatDate,
}: PatientIdentityHeaderProps) {

    const navigate = useNavigate(); 

    // if isLoading display the skeleton
    if (isLoading) {
        return <PatientIdentitySkeleton />;
    }
    return (
        
        <section className="overflow-hidden rounded-xl border bg-card">

            <div className="p-5 sm:p-7">
                <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">

                    {/* Patient identity */}
                    <div className="flex min-w-0 items-start gap-4">
                        <div
                            className={cn(
                                "flex size-16 shrink-0 items-center justify-center rounded-2xl text-xl font-semibold",
                                isArchived
                                    ? "bg-muted text-muted-foreground"
                                    : "bg-primary/10 text-primary"
                            )}
                        >
                            {initials || "PT"}
                        </div>

                        <div className="min-w-0 flex-1">
                            {/* Name and status */}
                            <div className="flex flex-wrap items-center gap-2">
                                <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
                                    {fullName || `Patient #${patient.id}`}
                                </h1>

                                <span
                                    className={cn(
                                        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
                                        isArchived
                                            ? "bg-muted text-muted-foreground"
                                            : "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                                    )}
                                >
                                    <span
                                        className={cn(
                                            isArchived
                                                ? "bg-muted-foreground"
                                                : "bg-emerald-500"
                                        )}
                                    />
                                    {formatLabel(patient.status)}
                                </span>
                            </div>

                            {/* Patient metadata */}
                            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
                                <span className="flex items-center gap-1.5">
                                    {patient.patient_number}
                                </span>

                                <span className="flex items-center gap-1.5">
                                    <UserRound className="size-3.5" />
                                    {formatLabel(patient.gender)}
                                </span>

                                <span className="flex items-center gap-1.5">
                                    <CalendarDays className="size-3.5" />
                                    DOB: {formatDate(patient.date_of_birth)}
                                </span>
                            </div>
                            
                            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
                                <span className="flex items-center gap-1.5">
                                    <Phone className="size-3.5" />
                                    {patient.phone}
                                </span>
                                <p className="flex items-center gap-1.5">
                                    HMO: {patient.hmo_number}
                                </p>
                            </div>
                            
                            
                        </div>
                    </div>

                    {/* Header actions */}
                    {actions && (
                        <div className="flex shrink-0 flex-wrap items-center gap-2">
                            {actions}

                            <Button
                                variant="ghost"
                                size="icon"
                                title={preNavTitle}
                                aria-label={prevNavAria}
                                onClick={() => {
                                    if (prevNavPath) {
                                        navigate(prevNavPath);
                                    }
                                }}
                            >
                                <ArrowLeft className="size-4" />
                            </Button>
                        </div>
                    )}
                </div>

                {/* Editing notice */}
                {isEditing && (
                    <div className="mt-5 flex items-start gap-2 rounded-lg border border-primary/20 bg-primary/5 p-3 text-sm">
                        <Pencil className="mt-0.5 size-4 shrink-0 text-primary" />

                        <div>
                            <p className="font-medium">
                                Editing patient record
                            </p>

                            <p className="mt-0.5 text-xs text-muted-foreground">
                                Update the fields below and save your changes.
                                Identity information is read-only on this page.
                            </p>
                        </div>
                    </div>
                )}
            </div>
        </section>
    );
}
