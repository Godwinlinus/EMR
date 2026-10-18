import { useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import {
    ArrowLeft,
    UserRound,
    MapPin,
    ShieldAlert,
    UsersRound,
    CreditCard,
    HeartPulse,
    AlertCircle,
    CheckCircle2,
    LoaderCircle,
    ClipboardList,
} from "lucide-react";

import type { CreateInput } from "../schemas/schema";
import type { DuplicateCandidate } from "../types";
import { useCreatePatient } from "../hooks/mutations";
import { ApiError } from "@/lib/api/errors";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
    DialogDescription,
} from "@/components/ui/dialog";

const selectClass =
    "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

function FormField({
    id,
    label,
    error,
    hint,
    children,
}: {
    id: string;
    label: string;
    error?: string;
    hint?: string;
    children: ReactNode;
}) {
    return (
        <div className="min-w-0 space-y-2">
            <Label
                htmlFor={id}
                className="text-sm font-medium text-foreground"
            >
                {label}
            </Label>

            {children}

            {error ? (
                <p className="flex items-start gap-1.5 text-xs text-destructive">
                    <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
                    <span>{error}</span>
                </p>
            ) : hint ? (
                <p className="text-xs text-muted-foreground">{hint}</p>
            ) : null}
        </div>
    );
}

function FormSection({
    icon: Icon,
    title,
    description,
    children,
}: {
    icon: typeof UserRound;
    title: string;
    description: string;
    children: ReactNode;
}) {
    return (
        <section className="overflow-hidden rounded-xl border bg-card shadow-sm">
            <div className="flex items-start gap-3 border-b bg-muted/20 px-5 py-4 sm:px-6">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg border bg-background text-primary shadow-sm">
                    <Icon className="size-5" />
                </div>

                <div className="min-w-0 pt-0.5">
                    <h2 className="font-semibold tracking-tight">{title}</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                        {description}
                    </p>
                </div>
            </div>

            <div className="space-y-5 p-5 sm:p-6">{children}</div>
        </section>
    );
}

export default function CreatePatientPage() {
    const navigate = useNavigate();
    const createPatient = useCreatePatient();

    const [duplicates, setDuplicates] =
        useState<DuplicateCandidate[] | null>(null);

    const {
        register,
        handleSubmit,
        getValues,
        formState: { errors },
    } = useForm<CreateInput>({
        mode: "onBlur",
    });

    const onSubmit = async (data: CreateInput) => {
        try {
            await createPatient.mutateAsync(data);
            navigate("/patients");
        } catch (err) {
            if (
                err instanceof ApiError &&
                err.isConflict &&
                Array.isArray(err.data)
            ) {
                setDuplicates(err.data as DuplicateCandidate[]);
            }
            // Other errors are displayed below.
        }
    };

    const confirmCreateAnyway = async () => {
        const data = { ...getValues(), force: true };

        setDuplicates(null);

        try {
            await createPatient.mutateAsync(data);
            navigate("/patients");
        } catch {
            // Mutation errors are displayed below.
        }
    };

    const isSubmitting = createPatient.isPending;

    return (
        <div className="mx-auto w-full max-w-5xl space-y-6 pb-28">
            {/* Page heading */}
            <div className="space-y-5">
                <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="-ml-3 gap-2 text-muted-foreground"
                    onClick={() => navigate("/patients")}
                >
                    <ArrowLeft className="size-4" />
                    Back to patients
                </Button>

                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="flex items-start gap-3">
                        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                            <UserRound className="size-6" />
                        </div>

                        <div>
                            <div className="flex flex-wrap items-center gap-2">
                                <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                                    Register patient
                                </h1>
                                <span className="rounded-full border bg-background px-2.5 py-1 text-xs font-medium text-muted-foreground">
                                    New record
                                </span>
                            </div>

                            <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
                                Create a patient record by entering their
                                demographic, contact, and relevant clinical
                                information.
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 rounded-lg border bg-card px-3 py-2 text-xs text-muted-foreground">
                        <ShieldAlert className="size-4 shrink-0 text-primary" />
                        <span>Patient information is confidential</span>
                    </div>
                </div>
            </div>

            {/* Registration progress / context */}
            <div className="flex items-center gap-3 rounded-xl border bg-muted/20 p-4">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <ClipboardList className="size-4" />
                </div>

                <div className="min-w-0">
                    <p className="text-sm font-medium">Patient registration</p>
                    <p className="mt-0.5 text-xs leading-5 text-muted-foreground">
                        Complete the relevant fields. Existing records will be
                        checked for possible duplicates before a new patient
                        is created.
                    </p>
                </div>
            </div>

            <form
                onSubmit={handleSubmit(onSubmit)}
                className="space-y-5"
                noValidate
            >
                {/* Demographics */}
                <FormSection
                    icon={UserRound}
                    title="Demographics"
                    description="The patient's identity and basic personal information."
                >
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        <FormField
                            id="first_name"
                            label="First name"
                            error={errors.first_name?.message}
                        >
                            <Input
                                id="first_name"
                                placeholder="Enter first name"
                                autoComplete="given-name"
                                aria-invalid={!!errors.first_name}
                                {...register("first_name")}
                            />
                        </FormField>

                        <FormField
                            id="middle_name"
                            label="Middle name"
                        >
                            <Input
                                id="middle_name"
                                placeholder="Enter middle name"
                                autoComplete="additional-name"
                                {...register("middle_name")}
                            />
                        </FormField>

                        <FormField
                            id="last_name"
                            label="Last name"
                            error={errors.last_name?.message}
                        >
                            <Input
                                id="last_name"
                                placeholder="Enter last name"
                                autoComplete="family-name"
                                aria-invalid={!!errors.last_name}
                                {...register("last_name")}
                            />
                        </FormField>

                        <FormField
                            id="date_of_birth"
                            label="Date of birth"
                            error={errors.date_of_birth?.message}
                        >
                            <Input
                                id="date_of_birth"
                                type="date"
                                className="h-10"
                                aria-invalid={!!errors.date_of_birth}
                                {...register("date_of_birth")}
                            />
                        </FormField>

                        <FormField
                            id="gender"
                            label="Gender"
                            error={errors.gender?.message}
                        >
                            <select
                                id="gender"
                                className={selectClass}
                                aria-invalid={!!errors.gender}
                                {...register("gender")}
                            >
                                <option value="">Select gender</option>
                                <option value="male">Male</option>
                                <option value="female">Female</option>
                                <option value="other">Other</option>
                            </select>
                        </FormField>

                        <FormField
                            id="marital_status"
                            label="Marital status"
                        >
                            <select
                                id="marital_status"
                                className={selectClass}
                                {...register("marital_status")}
                            >
                                <option value="">Select status</option>
                                <option value="single">Single</option>
                                <option value="married">Married</option>
                                <option value="divorced">Divorced</option>
                                <option value="widowed">Widowed</option>
                                <option value="other">Other</option>
                            </select>
                        </FormField>

                        <FormField
                            id="blood_group"
                            label="Blood group"
                        >
                            <select
                                id="blood_group"
                                className={selectClass}
                                {...register("blood_group")}
                            >
                                <option value="">Select blood group</option>
                                <option value="A+">A+</option>
                                <option value="A-">A-</option>
                                <option value="B+">B+</option>
                                <option value="B-">B-</option>
                                <option value="AB+">AB+</option>
                                <option value="AB-">AB-</option>
                                <option value="O+">O+</option>
                                <option value="O-">O-</option>
                            </select>
                        </FormField>

                        <FormField
                            id="genotype"
                            label="Genotype"
                        >
                            <select
                                id="genotype"
                                className={selectClass}
                                {...register("genotype")}
                            >
                                <option value="">Select genotype</option>
                                <option value="AA">AA</option>
                                <option value="AS">AS</option>
                                <option value="SS">SS</option>
                                <option value="AC">AC</option>
                                <option value="SC">SC</option>
                                <option value="CC">CC</option>
                            </select>
                        </FormField>

                        <FormField
                            id="occupation"
                            label="Occupation"
                        >
                            <Input
                                id="occupation"
                                placeholder="Enter occupation"
                                {...register("occupation")}
                            />
                        </FormField>
                    </div>
                </FormSection>

                {/* Contact details */}
                <FormSection
                    icon={MapPin}
                    title="Contact information"
                    description="How the patient can be contacted and where they live."
                >
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                        <FormField id="phone" label="Phone number">
                            <Input
                                id="phone"
                                type="tel"
                                placeholder="Enter phone number"
                                autoComplete="tel"
                                {...register("phone")}
                            />
                        </FormField>

                        <FormField
                            id="email"
                            label="Email address"
                            error={errors.email?.message}
                        >
                            <Input
                                id="email"
                                type="email"
                                placeholder="patient@example.com"
                                autoComplete="email"
                                aria-invalid={!!errors.email}
                                {...register("email")}
                            />
                        </FormField>
                    </div>

                    <FormField id="address_line" label="Residential address">
                        <Input
                            id="address_line"
                            placeholder="House number, street, area"
                            autoComplete="street-address"
                            {...register("address_line")}
                        />
                    </FormField>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                        <FormField id="state" label="State">
                            <Input
                                id="state"
                                placeholder="Enter state"
                                autoComplete="address-level1"
                                {...register("state")}
                            />
                        </FormField>

                        <FormField id="lga" label="Local government area">
                            <Input
                                id="lga"
                                placeholder="Enter LGA"
                                {...register("lga")}
                            />
                        </FormField>
                    </div>
                </FormSection>

                {/* Emergency contact */}
                <FormSection
                    icon={HeartPulse}
                    title="Emergency contact"
                    description="Someone the hospital can contact in an emergency."
                >
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        <FormField
                            id="emergency_contact_name"
                            label="Contact name"
                        >
                            <Input
                                id="emergency_contact_name"
                                placeholder="Full name"
                                {...register("emergency_contact_name")}
                            />
                        </FormField>

                        <FormField
                            id="emergency_contact_relationship"
                            label="Relationship"
                        >
                            <Input
                                id="emergency_contact_relationship"
                                placeholder="e.g. Spouse, parent"
                                {...register("emergency_contact_relationship")}
                            />
                        </FormField>

                        <FormField
                            id="emergency_contact_phone"
                            label="Phone number"
                        >
                            <Input
                                id="emergency_contact_phone"
                                type="tel"
                                placeholder="Enter phone number"
                                {...register("emergency_contact_phone")}
                            />
                        </FormField>
                    </div>
                </FormSection>

                {/* Next of kin */}
                <FormSection
                    icon={UsersRound}
                    title="Next of kin"
                    description="The patient's designated next of kin."
                >
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        <FormField
                            id="next_of_kin_name"
                            label="Full name"
                        >
                            <Input
                                id="next_of_kin_name"
                                placeholder="Full name"
                                {...register("next_of_kin_name")}
                            />
                        </FormField>

                        <FormField
                            id="next_of_kin_relationship"
                            label="Relationship"
                        >
                            <Input
                                id="next_of_kin_relationship"
                                placeholder="e.g. Parent, sibling"
                                {...register("next_of_kin_relationship")}
                            />
                        </FormField>

                        <FormField
                            id="next_of_kin_phone"
                            label="Phone number"
                        >
                            <Input
                                id="next_of_kin_phone"
                                type="tel"
                                placeholder="Enter phone number"
                                {...register("next_of_kin_phone")}
                            />
                        </FormField>
                    </div>
                </FormSection>

                {/* HMO */}
                <FormSection
                    icon={CreditCard}
                    title="Health insurance"
                    description="Health maintenance organisation (HMO) details, if applicable."
                >
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                        <FormField
                            id="hmo_provider"
                            label="HMO provider"
                        >
                            <Input
                                id="hmo_provider"
                                placeholder="Enter provider name"
                                {...register("hmo_provider")}
                            />
                        </FormField>

                        <FormField
                            id="hmo_number"
                            label="Membership / policy number"
                        >
                            <Input
                                id="hmo_number"
                                placeholder="Enter membership number"
                                {...register("hmo_number")}
                            />
                        </FormField>
                    </div>
                </FormSection>

                {/* Mutation error */}
                {createPatient.error && !duplicates && (
                    <div
                        role="alert"
                        className="flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4"
                    >
                        <AlertCircle className="mt-0.5 size-5 shrink-0 text-destructive" />

                        <div className="min-w-0">
                            <p className="text-sm font-semibold text-destructive">
                                Patient registration failed
                            </p>
                            <p className="mt-1 break-words text-sm text-muted-foreground">
                                {createPatient.error.message}
                            </p>
                        </div>
                    </div>
                )}

                {/* Sticky form actions */}
                <div className="fixed inset-x-0 bottom-0 z-30 border-t bg-background/95 shadow-[0_-4px_20px_rgba(0,0,0,0.04)] backdrop-blur supports-[backdrop-filter]:bg-background/80">
                    <div className="mx-auto flex max-w-5xl flex-col-reverse gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                        <p className="hidden items-center gap-2 text-xs text-muted-foreground md:flex">
                            <ShieldAlert className="size-4" />
                            Verify patient details before registration.
                        </p>

                        <div className="flex justify-end gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                disabled={isSubmitting}
                                onClick={() => navigate("/patients")}
                            >
                                Cancel
                            </Button>

                            <Button
                                type="submit"
                                disabled={isSubmitting}
                                className="min-w-40 gap-2"
                            >
                                {isSubmitting ? (
                                    <>
                                        <LoaderCircle className="size-4 animate-spin" />
                                        Registering...
                                    </>
                                ) : (
                                    <>
                                        <CheckCircle2 className="size-4" />
                                        Register patient
                                    </>
                                )}
                            </Button>
                        </div>
                    </div>
                </div>
            </form>

            {/* Possible duplicate confirmation */}
            <Dialog
                open={!!duplicates}
                onOpenChange={(open) => {
                    if (!open && !isSubmitting) setDuplicates(null);
                }}
            >
                <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-xl">
                    <DialogHeader>
                        <div className="mb-2 flex size-11 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600">
                            <AlertCircle className="size-6" />
                        </div>

                        <DialogTitle className="text-xl">
                            Possible duplicate patients
                        </DialogTitle>

                        <DialogDescription className="leading-6">
                            We found existing patient records that may match
                            the information you entered. Review them before
                            creating another record.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-3 py-2">
                        {duplicates?.map((candidate) => (
                            <div
                                key={candidate.id}
                                className="flex flex-col gap-3 rounded-xl border p-4 transition-colors hover:bg-muted/30 sm:flex-row sm:items-center sm:justify-between"
                            >
                                <div className="flex min-w-0 items-start gap-3">
                                    <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-semibold">
                                        {candidate.first_name?.charAt(0)}
                                        {candidate.last_name?.charAt(0)}
                                    </div>

                                    <div className="min-w-0 space-y-1">
                                        <p className="break-words font-semibold">
                                            {candidate.first_name}{" "}
                                            {candidate.last_name}
                                        </p>

                                        <p className="text-xs text-muted-foreground">
                                            Patient ID: {candidate.patient_number}
                                        </p>

                                        <p className="text-xs text-muted-foreground">
                                            DOB: {candidate.date_of_birth || "Not recorded"}
                                        </p>

                                        {candidate.phone && (
                                            <p className="text-xs text-muted-foreground">
                                                Phone: {candidate.phone}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    className="shrink-0"
                                    disabled={isSubmitting}
                                    onClick={() =>
                                        navigate(`/patients/${candidate.id}`)
                                    }
                                >
                                    View record
                                </Button>
                            </div>
                        ))}

                        {duplicates?.length === 0 && (
                            <p className="rounded-lg border border-dashed p-5 text-center text-sm text-muted-foreground">
                                No matching patient details were returned.
                            </p>
                        )}
                    </div>

                    <DialogFooter className="flex-col-reverse gap-2 sm:flex-row">
                        <Button
                            type="button"
                            variant="outline"
                            disabled={isSubmitting}
                            onClick={() => setDuplicates(null)}
                        >
                            Go back and edit
                        </Button>

                        <Button
                            type="button"
                            disabled={isSubmitting}
                            onClick={confirmCreateAnyway}
                            className="gap-2"
                        >
                            {isSubmitting ? (
                                <>
                                    <LoaderCircle className="size-4 animate-spin" />
                                    Creating...
                                </>
                            ) : (
                                "Create new patient anyway"
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}