import { fieldPermissions } from "./permissions/fields";

export const DASHBOARD_STAT_PERMISSIONS = fieldPermissions("dashboard");

export type DashboardStatSection =
  | "payments"
  | "purchases"
  | "online_records"
  | "users";

export const DASHBOARD_STAT_SECTIONS = Object.keys(
  DASHBOARD_STAT_PERMISSIONS,
) as DashboardStatSection[];

export const ATTENTION_KINDS = [
  "rcon_failed",
  "punishment_purchases",
  "webhook_failed",
  "module_broken",
  "theme_broken",
  "module_update",
  "theme_update",
] as const;

export type AttentionKind = (typeof ATTENTION_KINDS)[number];

export interface AttentionSubject {
  id: string;
  name: string;
}

export interface AttentionSignal {
  kind: AttentionKind;
  count: number;
  subject?: AttentionSubject;
}
