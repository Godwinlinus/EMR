import type { RecordOption } from "@/components/share/RecordNavigation";
import { Activity, FileText, ClipboardList, Clock } from "lucide-react";

export const labOrderReviewOptions: RecordOption[] = [
  { label: "Overview", value: "overview", icon: Activity },
  { label: "History", value: "history", icon: FileText },
  { label: "Orders", value: "orders", icon: ClipboardList },
  { label: "Timeline", value: "timeline", icon: Clock },
];
