import { useState } from "react";
import { useUsers } from "../hooks/queries";
import { useHasAccess } from "@/hooks/useHasAccess";
import { PERMISSIONS } from "@/constants/permissions";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

export default function UserListPage() {
    // 1. state: anything the user can change (pagem filter and search)
    const [page, setPage] = useState(1);
    const navigate = useNavigate();

    // 2. data: one query hook, driven by that state
    const { data, isLoading, isError } = useUsers ({page, limit: 20 });

    // 3. Permission flags: one per action button
    const canView = useHasAccess ({ permissions: [PERMISSIONS.USERS_VIEW] });
    const canCreate = useHasAccess ({ permissions: [PERMISSIONS.USERS_CREATE] });

    // 4. Derive display data (never fetch inside JSX )
    const users = data?.data?? [];
    const meta = data?.meta ;
    
    // 5. JSX: always handle four states: loading, error, empty and data;
    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-xl font-semibold">Users</h1>
                {canCreate && (
                    <Button onClick={() => navigate("/users/new")}>
                        Add User    
                    </Button>
                )}
            </div>

            {isLoading && <div>Loading...</div>}
            { isError && <div>Error loading users</div>}
            { !isLoading && !isError && users.length === 0 && <div>No users found</div> }

            { canView && !isLoading && !isError && users.length > 0 && (
                <table className="w-full table-auto border-collapse border border-gray-300">
                    <thead>
                        <tr className="text-left text-xs text-muted-500 uppercase">
                            <th className="p-3">Name</th>
                            <th className="p-3">Username</th>
                            <th className="p-3">Roles</th>
                            <th className="p-3">Status</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {users.map((user) => (
                            <tr key={user.id}>
                                <td className="p-3">{user.full_name}</td>
                                <td className="p-3">{user.username}</td>
                                <td className="p-3">{user.roles?.join(", ") ?? "-"}</td>
                                <td className="p-3">{user.status}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            ) }

        {/* pigeniation: new for this page, since userApi.list is pignated */}
        {meta && (
            <div className="flex items-center justify-end gap-2 ">
                <Button variant="outline" onClick={() => setPage(page-1)} >Previous</Button>
                <span className=""> page {meta.page} of {meta.total_pages}</span>
                <Button variant="outline" onClick={() => setPage(page+1)} >Next</Button>
            </div>
        )}

        </div>
        
    )

}