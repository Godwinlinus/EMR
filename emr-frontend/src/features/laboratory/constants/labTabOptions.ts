import type { RecordOption } from "@/components/share/RecordNavigation";
import { Activity, FileText } from "lucide-react";

export const labOrderReviewOptions: RecordOption[] = [
  { label: "Overview", value: "overview", icon: Activity },
  { label: "Lab history", value: "lab history", icon: FileText },
];