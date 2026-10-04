import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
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

const inputClass = "h-9 w-full rounded-md border bg-transparent px-3 text-sm";

export default function CreatePatientPage() {
    const navigate = useNavigate();
    const createPatient = useCreatePatient();
    const [duplicates, setDuplicates] = useState<DuplicateCandidate[] | null>(null);

    const {
        register,
        handleSubmit,
        getValues,
        formState: { errors },
    } = useForm<CreateInput>();

    const onSubmit = async (data: CreateInput) => {
        try {
            await createPatient.mutateAsync(data);
            navigate("/patients");
        } catch (err) {
            if (err instanceof ApiError && err.isConflict && Array.isArray(err.data)) {
                setDuplicates(err.data as DuplicateCandidate[]);
                return;
            }
            // other errors surfaced via createPatient.error below
        }
    };

    const confirmCreateAnyway = async () => {
        const data = { ...getValues(), force: true };
        setDuplicates(null);
        try {
            await createPatient.mutateAsync(data);
            navigate("/patients");
        } catch {
            // createPatient.error surfaced below
        }
    };

    return (
        <div className="mx-auto max-w-3xl space-y-8">
            <div>
                <h1 className="text-xl font-semibold">Register Patient</h1>
                <p className="text-sm text-muted-foreground">
                    Enter the patient's details below.
                </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
                {/* Demographics */}
                <section className="space-y-4">
                    <h2 className="text-sm font-semibold text-muted-foreground">Demographics</h2>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <div className="space-y-1.5">
                            <Label htmlFor="first_name">First name</Label>
                            <Input id="first_name" {...register("first_name")} />
                            {errors.first_name && (
                                <p className="text-sm text-destructive">{errors.first_name.message}</p>
                            )}
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="middle_name">Middle name</Label>
                            <Input id="middle_name" {...register("middle_name")} />
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="last_name">Last name</Label>
                            <Input id="last_name" {...register("last_name")} />
                            {errors.last_name && (
                                <p className="text-sm text-destructive">{errors.last_name.message}</p>
                            )}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <div className="space-y-1.5">
                            <Label htmlFor="date_of_birth">Date of birth</Label>
                            <Input id="date_of_birth" type="date" {...register("date_of_birth")} />
                            {errors.date_of_birth && (
                                <p className="text-sm text-destructive">{errors.date_of_birth.message}</p>
                            )}
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="gender">Gender</Label>
                            <select id="gender" className={inputClass} {...register("gender")}>
                                <option value="">Select...</option>
                                <option value="male">Male</option>
                                <option value="female">Female</option>
                                <option value="other">Other</option>
                            </select>
                            {errors.gender && (
                                <p className="text-sm text-destructive">{errors.gender.message}</p>
                            )}
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="marital_status">Marital status</Label>
                            <select id="marital_status" className={inputClass} {...register("marital_status")}>
                                <option value="">Select...</option>
                                <option value="single">Single</option>
                                <option value="married">Married</option>
                                <option value="divorced">Divorced</option>
                                <option value="widowed">Widowed</option>
                                <option value="other">Other</option>
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <div className="space-y-1.5">
                            <Label htmlFor="blood_group">Blood group</Label>
                            <Input id="blood_group" {...register("blood_group")} />
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="genotype">Genotype</Label>
                            <Input id="genotype" {...register("genotype")} />
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="occupation">Occupation</Label>
                            <Input id="occupation" {...register("occupation")} />
                        </div>
                    </div>
                </section>

                {/* Contact */}
                <section className="space-y-4">
                    <h2 className="text-sm font-semibold text-muted-foreground">Contact</h2>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="space-y-1.5">
                            <Label htmlFor="phone">Phone</Label>
                            <Input id="phone" {...register("phone")} />
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="email">Email</Label>
                            <Input id="email" type="email" {...register("email")} />
                            {errors.email && (
                                <p className="text-sm text-destructive">{errors.email.message}</p>
                            )}
                        </div>
                    </div>
                    <div className="space-y-1.5">
                        <Label htmlFor="address_line">Address</Label>
                        <Input id="address_line" {...register("address_line")} />
                    </div>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="space-y-1.5">
                            <Label htmlFor="state">State</Label>
                            <Input id="state" {...register("state")} />
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="lga">LGA</Label>
                            <Input id="lga" {...register("lga")} />
                        </div>
                    </div>
                </section>

                {/* Emergency contact */}
                <section className="space-y-4">
                    <h2 className="text-sm font-semibold text-muted-foreground">Emergency Contact</h2>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <div className="space-y-1.5">
                            <Label htmlFor="emergency_contact_name">Name</Label>
                            <Input id="emergency_contact_name" {...register("emergency_contact_name")} />
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="emergency_contact_relationship">Relationship</Label>
                            <Input
                                id="emergency_contact_relationship"
                                {...register("emergency_contact_relationship")}
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="emergency_contact_phone">Phone</Label>
                            <Input id="emergency_contact_phone" {...register("emergency_contact_phone")} />
                        </div>
                    </div>
                </section>

                {/* Next of kin */}
                <section className="space-y-4">
                    <h2 className="text-sm font-semibold text-muted-foreground">Next of Kin</h2>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <div className="space-y-1.5">
                            <Label htmlFor="next_of_kin_name">Name</Label>
                            <Input id="next_of_kin_name" {...register("next_of_kin_name")} />
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="next_of_kin_relationship">Relationship</Label>
                            <Input id="next_of_kin_relationship" {...register("next_of_kin_relationship")} />
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="next_of_kin_phone">Phone</Label>
                            <Input id="next_of_kin_phone" {...register("next_of_kin_phone")} />
                        </div>
                    </div>
                </section>

                {/* HMO */}
                <section className="space-y-4">
                    <h2 className="text-sm font-semibold text-muted-foreground">HMO</h2>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="space-y-1.5">
                            <Label htmlFor="hmo_provider">Provider</Label>
                            <Input id="hmo_provider" {...register("hmo_provider")} />
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="hmo_number">Number</Label>
                            <Input id="hmo_number" {...register("hmo_number")} />
                        </div>
                    </div>
                </section>

                {createPatient.error && !duplicates && (
                    <p className="text-sm text-destructive">{createPatient.error.message}</p>
                )}

                <div className="flex justify-end gap-2">
                    <Button type="button" variant="outline" onClick={() => navigate("/patients")}>
                        Cancel
                    </Button>
                    <Button type="submit" disabled={createPatient.isPending}>
                        {createPatient.isPending ? "Registering..." : "Register Patient"}
                    </Button>
                </div>
            </form>

            {/* Duplicate candidates confirmation */}
            <Dialog open={!!duplicates} onOpenChange={(v) => !v && setDuplicates(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Possible duplicate patient(s) found</DialogTitle>
                        <DialogDescription>
                            The following existing patients closely match what you entered.
                            Confirm this is a new patient, or open an existing record instead.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-2">
                        {duplicates?.map((candidate) => (
                            <div
                                key={candidate.id}
                                className="flex items-center justify-between rounded-md border p-3"
                            >
                                <div>
                                    <p className="text-sm font-medium">
                                        {candidate.first_name} {candidate.last_name}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        {candidate.patient_number} · DOB {candidate.date_of_birth}
                                        {candidate.phone && ` · ${candidate.phone}`}
                                    </p>
                                </div>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => navigate(`/patients/${candidate.id}`)}
                                >
                                    View
                                </Button>
                            </div>
                        ))}
                    </div>

                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDuplicates(null)}>
                            Go back and edit
                        </Button>
                        <Button onClick={confirmCreateAnyway} disabled={createPatient.isPending}>
                            {createPatient.isPending ? "Creating..." : "This is a new patient — create anyway"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}