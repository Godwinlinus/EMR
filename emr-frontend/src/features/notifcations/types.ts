export type NotificationType =
  | "lab_result_ready"
  | "prescription_pending"
  | "admission_alert";

export interface Notification {
  id: number;
  type: NotificationType;
  title: string;
  message: string;
  data: Record<string, number>;
  read: boolean;
  created_at: string;
}

export type NotificationsQuery = {
  unread_only?: boolean;
  page?: number;
  limit?: number;
}