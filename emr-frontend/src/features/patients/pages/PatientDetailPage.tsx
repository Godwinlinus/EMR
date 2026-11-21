import { useState, useEffect } from "react";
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

import {
    ArrowLeft,
    Archive,
    Phone,
    Mail,
    MapPin,
    HeartPulse,
    ShieldCheck,
    Users,
    ContactRound,
    BriefcaseMedical,
    Save,
    LoaderCircle,
    AlertCircle,
} from "lucide-react";

import { ArchivePatientDialog } from "../components/ArchivePatientDialog";
import Breadcrumb from "@/components/share/Breadcrumb";
import PatientIdentityHeader from "../components/PatientIdentityHeader";
import { getPatientFullName, getPatientInitials } from "../utils/patientUtils";
import { formatDate, formatLabel } from "@/components/share/Fomats";
import { inputClass } from "@/components/share/InputClass";
import { getPatientActions } from "../constants/patientActions";
import PatientSkeleton from "../components/PatientSkeleton";

const sectionClass = "overflow-hidden rounded-xl border bg-card";

export default function PatientDetailPage() {
    const { id } = useParams<{ id: string }>();
    const patientId = Number(id);
    const navigate = useNavigate();

    const canArchive = useHasAccess({
        permissions: [PERMISSIONS.PATIENTS_ARCHIVE],
    });

    const canUpdate = useHasAccess({
        permissions: [PERMISSIONS.PATIENTS_UPDATE],
    });

    const validPatientId =
        Number.isSafeInteger(patientId) && patientId > 0;

    const {
        data: patient,
        isLoading,
        isError,
        refetch,
    } = usePatient(validPatientId ? patientId : 0);

    const updatePatient = useUpdatePatient();

    const [isEditing, setIsEditing] = useState(false);

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors, isDirty },
    } = useForm<UpdateInput>();

    // Always initialize edit fields from the current patient record.
    const beginEdit = () => {
        if (!patient) return;

        reset({
            phone: patient.phone ?? "",
            email: patient.email ?? "",
            address_line: patient.address_line ?? "",
            state: patient.state ?? "",
            lga: patient.lga ?? "",
            blood_group: patient.blood_group ?? "",
            genotype: patient.genotype ?? "",
            occupation: patient.occupation ?? "",
            marital_status: patient.marital_status ?? undefined,
            emergency_contact_name:
                patient.emergency_contact_name ?? "",
            emergency_contact_relationship:
                patient.emergency_contact_relationship ?? "",
            emergency_contact_phone:
                patient.emergency_contact_phone ?? "",
            next_of_kin_name: patient.next_of_kin_name ?? "",
            next_of_kin_relationship:
                patient.next_of_kin_relationship ?? "",
            next_of_kin_phone: patient.next_of_kin_phone ?? "",
            hmo_provider: patient.hmo_provider ?? "",
            hmo_number: patient.hmo_number ?? "",
        });

        setIsEditing(true);
    };

    const cancelEdit = () => {
        reset();
        setIsEditing(false);
    };

    // Refresh the form baseline after a successful update.
    useEffect(() => {
        if (patient && !isEditing) {
            reset({
                phone: patient.phone ?? "",
                email: patient.email ?? "",
                address_line: patient.address_line ?? "",
                state: patient.state ?? "",
                lga: patient.lga ?? "",
                blood_group: patient.blood_group ?? "",
                genotype: patient.genotype ?? "",
                occupation: patient.occupation ?? "",
                marital_status: patient.marital_status ?? undefined,
                emergency_contact_name:
                    patient.emergency_contact_name ?? "",
                emergency_contact_relationship:
                    patient.emergency_contact_relationship ?? "",
                emergency_contact_phone:
                    patient.emergency_contact_phone ?? "",
                next_of_kin_name: patient.next_of_kin_name ?? "",
                next_of_kin_relationship:
                    patient.next_of_kin_relationship ?? "",
                next_of_kin_phone: patient.next_of_kin_phone ?? "",
                hmo_provider: patient.hmo_provider ?? "",
                hmo_number: patient.hmo_number ?? "",
            });
        }
    }, [patient, isEditing, reset]);

    const onSubmit = async (data: UpdateInput) => {
        try {
            await updatePatient.mutateAsync({
                id: patientId,
                data,
            });

            setIsEditing(false);
        } catch {
            // Display the mutation error in the form.
        }
    };

    if (!validPatientId) {
        return (
            <div className="mx-auto max-w-3xl rounded-xl border p-8 text-center">
                <AlertCircle className="mx-auto h-8 w-8 text-destructive" />
                <h1 className="mt-3 font-semibold">
                    Invalid patient ID
                </h1>
                <p className="mt-1 text-sm text-muted-foreground">
                    The patient identifier in this URL is invalid.
                </p>
                <Button
                    className="mt-4"
                    variant="outline"
                    onClick={() => navigate("/patients")}
                >
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to patients
                </Button>
            </div>
        );
    }

    if (isLoading) {
        return (
            <PatientSkeleton />
        );
    }

    if (isError || !patient) {
        return (
            <div className="mx-auto max-w-3xl rounded-xl border p-8 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10">
                    <AlertCircle className="h-6 w-6 text-destructive" />
                </div>

                <h1 className="mt-4 font-semibold">
                    Unable to load patient
                </h1>

                <p className="mt-1 text-sm text-muted-foreground">
                    The patient record could not be retrieved.
                </p>

                <div className="mt-5 flex justify-center gap-2">
                    <Button
                        variant="outline"
                        onClick={() => navigate("/patients")}
                    >
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Back to patients
                    </Button>

                    <Button onClick={() => void refetch()}>
                        Try again
                    </Button>
                </div>
            </div>
        );
    }
    const isArchived = patient.status === "archived";


    const actions = getPatientActions({
        canUpdate,
        canArchive,
        isEditing,
        isArchived,
        beginEdit,
        cancelEdit,
    })

    const headerActions = actions
        .filter((action) => action.visible)
        .map(({ label, icon: Icon, variant, onClick }) => (
            <Button 
                key={label} 
                variant={variant} 
                disabled={!isEditing}
                onClick={onClick}
            >
                    <Icon className="size-4" />
                    {label}
            </Button>
        ));

    const fullName = getPatientFullName(patient);
    const initials = getPatientInitials(patient);

    return (
        <div className="mx-auto max-w-6xl space-y-6 pb-10">
            {/* Breadcrumb */}
            <Breadcrumb
                items={[
                    { label: "Patients", to: "/patients" },
                    { label: "Patient record" },
                ]}
            />

            {/* Patient identity */}
            <PatientIdentityHeader
                patient={patient}
                fullName={fullName}
                initials={initials}
                isArchived={isArchived}
                isEditing={isEditing}
                formatLabel={formatLabel}
                formatDate={formatDate}
                actions={
                    <>
                        {headerActions}

                        {canArchive && !isEditing && !isArchived && (
                            <ArchivePatientDialog
                                patientId={patient.id}
                                patientName={fullName}
                                trigger={
                                    <Button variant="outline">
                                        <Archive className="size-4" />
                                        Archive
                                    </Button>
                                }
                                onArchived={() => navigate("/patients")}
                            />
                        )}

                        <Button
                            variant="ghost"
                            size="icon"
                            title="Back to patients"
                            aria-label="Back to patients"
                            onClick={() => navigate("/patients")}
                        >
                            <ArrowLeft className="size-4" />
                        </Button>
                    </>
                }
            />

            {/* Patient information form */}
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    {/* Contact details */}
                    <Section
                        title="Contact information"
                        description="How to reach this patient"
                        icon={<ContactRound className="h-5 w-5" />}
                    >
                        <div className="grid gap-5 sm:grid-cols-2">
                            <Field
                                label="Phone number"
                                value={patient.phone}
                                isEditing={isEditing}
                                inputProps={register("phone")}
                                error={errors.phone?.message}
                                icon={<Phone className="h-4 w-4" />}
                            />

                            <Field
                                label="Email address"
                                value={patient.email}
                                isEditing={isEditing}
                                inputProps={register("email")}
                                error={errors.email?.message}
                                icon={<Mail className="h-4 w-4" />}
                            />
                        </div>

                        <Field
                            label="Residential address"
                            value={patient.address_line}
                            isEditing={isEditing}
                            inputProps={register("address_line")}
                            error={errors.address_line?.message}
                            icon={<MapPin className="h-4 w-4" />}
                        />

                        <div className="grid gap-5 sm:grid-cols-2">
                            <Field
                                label="State"
                                value={patient.state}
                                isEditing={isEditing}
                                inputProps={register("state")}
                                error={errors.state?.message}
                            />

                            <Field
                                label="Local government area"
                                value={patient.lga}
                                isEditing={isEditing}
                                inputProps={register("lga")}
                                error={errors.lga?.message}
                            />
                        </div>
                    </Section>

                    {/* Medical details */}
                    <Section
                        title="Medical information"
                        description="Relevant demographic and clinical details"
                        icon={<HeartPulse className="h-5 w-5" />}
                    >
                        <div className="grid gap-5 sm:grid-cols-2">
                            <Field
                                label="Blood group"
                                value={patient.blood_group}
                                isEditing={isEditing}
                                inputProps={register("blood_group")}
                                error={errors.blood_group?.message}
                            />

                            <Field
                                label="Genotype"
                                value={patient.genotype}
                                isEditing={isEditing}
                                inputProps={register("genotype")}
                                error={errors.genotype?.message}
                            />
                        </div>

                        <Field
                            label="Occupation"
                            value={patient.occupation}
                            isEditing={isEditing}
                            inputProps={register("occupation")}
                            error={errors.occupation?.message}
                            icon={<BriefcaseMedical className="h-4 w-4" />}
                        />

                        <div className="space-y-2">
                            <Label
                                htmlFor="marital_status"
                                className="text-xs font-medium text-muted-foreground"
                            >
                                Marital status
                            </Label>

                            {isEditing ? (
                                <select
                                    id="marital_status"
                                    className={inputClass}
                                    {...register("marital_status")}
                                >
                                    <option value="">Select status</option>
                                    <option value="single">Single</option>
                                    <option value="married">Married</option>
                                    <option value="divorced">Divorced</option>
                                    <option value="widowed">Widowed</option>
                                    <option value="other">Other</option>
                                </select>
                            ) : (
                                <ReadValue value={patient.marital_status} />
                            )}
                        </div>
                    </Section>

                    {/* Emergency contact */}
                    <Section
                        title="Emergency contact"
                        description="Person to contact in an emergency"
                        icon={<Phone className="h-5 w-5" />}
                    >
                        <Field
                            label="Full name"
                            value={patient.emergency_contact_name}
                            isEditing={isEditing}
                            inputProps={register("emergency_contact_name")}
                            error={errors.emergency_contact_name?.message}
                        />

                        <div className="grid gap-5 sm:grid-cols-2">
                            <Field
                                label="Relationship"
                                value={patient.emergency_contact_relationship}
                                isEditing={isEditing}
                                inputProps={register("emergency_contact_relationship")}
                                error={errors.emergency_contact_relationship?.message}
                            />

                            <Field
                                label="Phone number"
                                value={patient.emergency_contact_phone}
                                isEditing={isEditing}
                                inputProps={register("emergency_contact_phone")}
                                error={errors.emergency_contact_phone?.message}
                            />
                        </div>
                    </Section>

                    {/* Next of kin */}
                    <Section
                        title="Next of kin"
                        description="Registered next-of-kin information"
                        icon={<Users className="h-5 w-5" />}
                    >
                        <Field
                            label="Full name"
                            value={patient.next_of_kin_name}
                            isEditing={isEditing}
                            inputProps={register("next_of_kin_name")}
                            error={errors.next_of_kin_name?.message}
                        />

                        <div className="grid gap-5 sm:grid-cols-2">
                            <Field
                                label="Relationship"
                                value={patient.next_of_kin_relationship}
                                isEditing={isEditing}
                                inputProps={register("next_of_kin_relationship")}
                                error={errors.next_of_kin_relationship?.message}
                            />

                            <Field
                                label="Phone number"
                                value={patient.next_of_kin_phone}
                                isEditing={isEditing}
                                inputProps={register("next_of_kin_phone")}
                                error={errors.next_of_kin_phone?.message}
                            />
                        </div>
                    </Section>

                    {/* HMO */}
                    <Section
                        title="Health insurance"
                        description="Health maintenance organization details"
                        icon={<ShieldCheck className="h-5 w-5" />}
                        className="lg:col-span-2"
                    >
                        <div className="grid gap-5 sm:grid-cols-2">
                            <Field
                                label="HMO provider"
                                value={patient.hmo_provider}
                                isEditing={isEditing}
                                inputProps={register("hmo_provider")}
                                error={errors.hmo_provider?.message}
                            />

                            <Field
                                label="Membership number"
                                value={patient.hmo_number}
                                isEditing={isEditing}
                                inputProps={register("hmo_number")}
                                error={errors.hmo_number?.message}
                            />
                        </div>
                    </Section>
                </div>

                {/* Update feedback */}
                {updatePatient.error && (
                    <div
                        role="alert"
                        className="flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4"
                    >
                        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />

                        <div>
                            <p className="text-sm font-medium text-destructive">
                                Unable to save changes
                            </p>

                            <p className="mt-1 break-words text-sm text-muted-foreground">
                                {updatePatient.error.message}
                            </p>
                        </div>
                    </div>
                )}

                {isEditing && (
                    <div className="sticky bottom-4 z-10 flex flex-col gap-3 rounded-xl border bg-background/95 p-4 shadow-lg backdrop-blur sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-xs text-muted-foreground">
                            {isDirty
                                ? "You have unsaved changes."
                                : "No changes made yet."}
                        </p>

                        <div className="flex justify-end gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={cancelEdit}
                                disabled={updatePatient.isPending}
                            >
                                Cancel
                            </Button>

                            <Button
                                type="submit"
                                disabled={
                                    updatePatient.isPending || !isDirty
                                }
                                className="gap-2"
                            >
                                {updatePatient.isPending ? (
                                    <>
                                        <LoaderCircle className="h-4 w-4 animate-spin" />
                                        Saving changes...
                                    </>
                                ) : (
                                    <>
                                        <Save className="h-4 w-4" />
                                        Save changes
                                    </>
                                )}
                            </Button>
                        </div>
                    </div>
                )}
            </form>
        </div>
    );
}

function Section({
    title,
    description,
    icon,
    className,
    children,
}: {
    title: string;
    description: string;
    icon: React.ReactNode;
    className?: string;
    children: React.ReactNode;
}) {
    return (
        <section className={`${sectionClass} ${className ?? ""}`}>
            <div className="flex items-start gap-3 border-b px-5 py-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    {icon}
                </div>

                <div className="min-w-0 pt-0.5">
                    <h2 className="text-sm font-semibold">{title}</h2>
                    <p className="mt-1 text-xs text-muted-foreground">
                        {description}
                    </p>
                </div>
            </div>

            <div className="space-y-5 p-5">{children}</div>
        </section>
    );
}

function Field({
    label,
    value,
    isEditing,
    inputProps,
    error,
    icon,
}: {
    label: string;
    value: string | null | undefined;
    isEditing: boolean;
    inputProps: ReturnType<ReturnType<typeof useForm>["register"]>;
    error?: string;
    icon?: React.ReactNode;
}) {
    if (!isEditing) {
        return (
            <div className="min-w-0 space-y-2">
                <p className="text-xs font-medium text-muted-foreground">
                    {label}
                </p>

                <div className="flex min-h-5 items-start gap-2">
                    {icon && (
                        <span className="mt-0.5 shrink-0 text-muted-foreground">
                            {icon}
                        </span>
                    )}

                    <p className="break-words text-sm font-medium">
                        {value || (
                            <span className="font-normal text-muted-foreground">
                                Not recorded
                            </span>
                        )}
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-w-0 space-y-2">
            <Label
                htmlFor={inputProps.name}
                className="text-xs font-medium"
            >
                {label}
            </Label>

            <Input
                id={inputProps.name}
                className={inputClass}
                aria-invalid={Boolean(error)}
                {...inputProps}
            />

            {error && (
                <p className="text-xs text-destructive">{error}</p>
            )}
        </div>
    );
}

function ReadValue({
    value,
}: {
    value: string | null | undefined;
}) {
    return (
        <p className="flex min-h-10 items-center text-sm font-medium">
            {value ? (
                formatLabel(value)
            ) : (
                <span className="font-normal text-muted-foreground">
                    Not recorded
                </span>
            )}
        </p>
    );
}