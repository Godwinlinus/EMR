import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import type { UpdateInput } from "../schemas/schema";
import { usePatient } from "../hooks/queries";
import { useUpdatePatient } from "../hooks/mutations";
import { useHasAccess } from "@/hooks/useHasAccess";
import { PERMISSIONS } from "@/constants/permissions";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Pencil, X, Archive } from "lucide-react";

import { ArchivePatientDialog } from "./ArchivePatientDialog";

const inputClass = "h-9 w-full rounded-md border bg-transparent px-3 text-sm";

export default function PatientDetailPage() {
    const { id } = useParams<{ id: string }>();
    const patientId = Number(id);

    const canArchive = useHasAccess({ permissions: [PERMISSIONS.PATIENTS_ARCHIVE] });
    const { data: patient, isLoading, isError } = usePatient(patientId);
    const updatePatient = useUpdatePatient();
    const canUpdate = useHasAccess({ permissions: [PERMISSIONS.PATIENTS_UPDATE] });

    const [isEditing, setIsEditing] = useState(false);

    const navigate = useNavigate();


    const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm<UpdateInput>();

    const onSubmit = async (data: UpdateInput) => {
        try {
            await updatePatient.mutateAsync({ id: patientId, data });
            setIsEditing(false);
        } catch {
            // updatePatient.error surfaced below
        }
    };

    const cancelEdit = () => {
        reset();
        setIsEditing(false);
    };

    if (isLoading) {
        return (
            <div className="mx-auto max-w-3xl space-y-4">
                <Skeleton className="h-8 w-64" />
                <Skeleton className="h-32 w-full" />
                <Skeleton className="h-48 w-full" />
            </div>
        );
    }

    if (isError || !patient) {
        return <p className="text-sm text-destructive">Couldn't load this patient.</p>;
    }

    return (
        <div className="mx-auto max-w-3xl space-y-8">
            {/* Identity header — always read-only */}
            <div className="flex items-start justify-between">
                <div>
                    <h1 className="text-xl font-semibold">
                        {patient.first_name} {patient.middle_name ?? ""} {patient.last_name}
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        {patient.patient_number} · {patient.gender} · DOB {patient.date_of_birth}
                    </p>
                    <p className="text-xs text-muted-foreground">Status: {patient.status}</p>
                </div>

                {canUpdate && !isEditing && (
                    <Button variant="outline" onClick={() => setIsEditing(true)}>
                        <Pencil className="mr-2 h-4 w-4" />
                        Edit
                    </Button>
                )}
                {isEditing && (
                    <Button variant="ghost" onClick={cancelEdit}>
                        <X className="mr-2 h-4 w-4" />
                        Cancel
                    </Button>
                )}

                {canArchive && !isEditing && (
                    <ArchivePatientDialog
                        patientId={patient.id}
                        patientName={`${patient.first_name} ${patient.last_name}`}
                        trigger={
                            <Button variant="outline">
                                <Archive className="mr-2 h-4 w-4" />
                                Archive
                            </Button>
                        }
                        onArchived={() => navigate("/patients")}
                    />
                )}   
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
                {/* Contact */}
                <section className="space-y-4">
                    <h2 className="text-sm font-semibold text-muted-foreground">Contact</h2>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <Field
                            label="Phone"
                            value={patient.phone}
                            isEditing={isEditing}
                            inputProps={register("phone")}
                            error={errors.phone?.message}
                        />
                        <Field
                            label="Email"
                            value={patient.email}
                            isEditing={isEditing}
                            inputProps={register("email")}
                            error={errors.email?.message}
                        />
                    </div>
                    <Field
                        label="Address"
                        value={patient.address_line}
                        isEditing={isEditing}
                        inputProps={register("address_line")}
                    />
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <Field label="State" value={patient.state} isEditing={isEditing} inputProps={register("state")} />
                        <Field label="LGA" value={patient.lga} isEditing={isEditing} inputProps={register("lga")} />
                    </div>
                </section>

                {/* Medical */}
                <section className="space-y-4">
                    <h2 className="text-sm font-semibold text-muted-foreground">Medical</h2>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <Field
                            label="Blood group"
                            value={patient.blood_group}
                            isEditing={isEditing}
                            inputProps={register("blood_group")}
                        />
                        <Field
                            label="Genotype"
                            value={patient.genotype}
                            isEditing={isEditing}
                            inputProps={register("genotype")}
                        />
                        <Field
                            label="Occupation"
                            value={patient.occupation}
                            isEditing={isEditing}
                            inputProps={register("occupation")}
                        />
                    </div>

                    {isEditing ? (
                        <div className="space-y-1.5">
                            <Label htmlFor="marital_status">Marital status</Label>
                            <select
                                id="marital_status"
                                className={inputClass}
                                {...register("marital_status")}
                                defaultValue={patient.marital_status ?? ""}
                            >
                                <option value="">Select...</option>
                                <option value="single">Single</option>
                                <option value="married">Married</option>
                                <option value="divorced">Divorced</option>
                                <option value="widowed">Widowed</option>
                                <option value="other">Other</option>
                            </select>
                        </div>
                    ) : (
                        <ReadField label="Marital status" value={patient.marital_status} />
                    )}
                </section>

                {/* Emergency contact */}
                <section className="space-y-4">
                    <h2 className="text-sm font-semibold text-muted-foreground">Emergency Contact</h2>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <Field
                            label="Name"
                            value={patient.emergency_contact_name}
                            isEditing={isEditing}
                            inputProps={register("emergency_contact_name")}
                        />
                        <Field
                            label="Relationship"
                            value={patient.emergency_contact_relationship}
                            isEditing={isEditing}
                            inputProps={register("emergency_contact_relationship")}
                        />
                        <Field
                            label="Phone"
                            value={patient.emergency_contact_phone}
                            isEditing={isEditing}
                            inputProps={register("emergency_contact_phone")}
                        />
                    </div>
                </section>

                {/* Next of kin */}
                <section className="space-y-4">
                    <h2 className="text-sm font-semibold text-muted-foreground">Next of Kin</h2>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <Field
                            label="Name"
                            value={patient.next_of_kin_name}
                            isEditing={isEditing}
                            inputProps={register("next_of_kin_name")}
                        />
                        <Field
                            label="Relationship"
                            value={patient.next_of_kin_relationship}
                            isEditing={isEditing}
                            inputProps={register("next_of_kin_relationship")}
                        />
                        <Field
                            label="Phone"
                            value={patient.next_of_kin_phone}
                            isEditing={isEditing}
                            inputProps={register("next_of_kin_phone")}
                        />
                    </div>
                </section>

                {/* HMO */}
                <section className="space-y-4">
                    <h2 className="text-sm font-semibold text-muted-foreground">HMO</h2>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <Field
                            label="Provider"
                            value={patient.hmo_provider}
                            isEditing={isEditing}
                            inputProps={register("hmo_provider")}
                        />
                        <Field
                            label="Number"
                            value={patient.hmo_number}
                            isEditing={isEditing}
                            inputProps={register("hmo_number")}
                        />
                    </div>
                </section>

                {updatePatient.error && (
                    <p className="text-sm text-destructive">{updatePatient.error.message}</p>
                )}

                {isEditing && (
                    <div className="flex justify-end gap-2">
                        <Button type="button" variant="outline" onClick={cancelEdit}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={updatePatient.isPending}>
                            {updatePatient.isPending ? "Saving..." : "Save Changes"}
                        </Button>
                    </div>
                )}
            </form>
        </div>
    );
}

// Small helper: renders either plain text or an input, based on edit mode —
// avoids repeating the ternary for every one of the ~14 fields above.
function Field({
    label,
    value,
    isEditing,
    inputProps,
    error,
}: {
    label: string;
    value: string | null | undefined;
    isEditing: boolean;
    inputProps: ReturnType<ReturnType<typeof useForm>["register"]>;
    error?: string;
}) {
    if (!isEditing) {
        return <ReadField label={label} value={value} />;
    }

    return (
        <div className="space-y-1.5">
            <Label htmlFor={inputProps.name}>{label}</Label>
            <Input id={inputProps.name} className={inputClass} {...inputProps} />
            {error && <p className="text-sm text-destructive">{error}</p>}
        </div>
    );
}

function ReadField({ label, value }: { label: string; value: string | null | undefined }) {
    return (
        <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">{label}</p>
            <p className="text-sm">{value || <span className="text-muted-foreground">—</span>}</p>
        </div>
    );
}