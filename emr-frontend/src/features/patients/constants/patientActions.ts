import {
    Pencil,
    X,
} from "lucide-react";

type ActionProps = {
    canArchive: boolean;
    canUpdate: boolean;
    isEditing: boolean;
    isArchived: boolean;
    beginEdit: () => void;
    cancelEdit: () => void;
};

export function getPatientActions({
    canUpdate,
    isEditing,
    isArchived,
    beginEdit,
    cancelEdit,
}: ActionProps) {
    return [
        {
            label: "Edit record",
            icon: Pencil,
            variant: "outline" as const,
            visible: !isEditing && canUpdate && !isArchived,
            onClick: beginEdit,
            disabled: false,
        },
        {
            label: "Cancel",
            icon: X,
            variant: "outline" as const,
            visible: isEditing,
            onClick: cancelEdit,
            disabled: false,
        },
    ];
}