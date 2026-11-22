import type { RecordOption } from "@/components/share/RecordNavigation";
import { Activity, FileText, ClipboardList, Workflow} from "lucide-react";

export const labOrderReviewOptions: RecordOption[] = [
  { label: "Overview", value: "overview", icon: Activity },
  { label: "Lab history", value: "lab history", icon: FileText },
  { label: "Record result", value: "record result", icon: ClipboardList },
  { label: "Update status", value: "update status", icon: Workflow},
];
