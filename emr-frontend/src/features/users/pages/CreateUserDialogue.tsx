import { useState } from "react"
import { useNavigate } from "react-router-dom";
import { useCreateUser } from "../hooks/mutations";
import { useForm } from "react-hook-form";
import type { CreateInput } from "../schemas/schema";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";

export default function CreateUserDialogue() {

    const createUser = useCreateUser();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);

    const {
        register, 
        handleSubmit, 
        formState: { errors },
    } = useForm<CreateInput>();

    const onSubmit = async (data: CreateInput ) => {
        try {
            await createUser.mutateAsync(data);
            navigate("/users");
        }
        finally {
            setLoading(false);
        }
    }
    return (
        <div className="mx-auto max-w-3xl space-y-8">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="">
                    <label htmlFor="username">Username</label>
                    <input {...register("username")} />
                </div>
                <div className="email">
                    <label htmlFor="email">Email</label>
                    <input {...register("email")} />
                    {errors.email && (
                        <p className="text-red-500">{errors.email.message}</p>
                    )}
                </div>
                <div className="password">
                    <label htmlFor="password">Password</label>
                    <input {...register("password")} type="password" />
                </div>
                <div className="full_name">
                    <label htmlFor="full_name">Full Name</label>
                    <input {...register("full_name")} />
                </div>
                <div className="phone">
                    <label htmlFor="phone">Phone</label>    
                <input {...register("phone")} />
                </div>
                <div className="role_ids">
                    <label htmlFor="role_ids">Role IDs</label>  
                    <input {...register("role_ids")} /> 
                </div>
                <DialogFooter>
                    <Button type="submit" disabled={loading}>
                        {loading ? "Creating..." : "Create User"}
                    </Button>
                </DialogFooter>
            </form>
        </div>
    );
}