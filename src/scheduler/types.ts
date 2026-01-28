export type Weekday =
  | "sunday"
  | "monday"
  | "tuesday"
  | "wednesday"
  | "thursday"
  | "friday"
  | "saturday";

export const WEEKDAYS: Weekday[] = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
];

export interface ExtractionSchedule {
  connectionId: string;
  connectionName: string;
  days: Weekday[];
  startHourUtc: number;
  endHourUtc: number;
  enabled: boolean;
}

export interface ExtractionConnection {
  id: string;
  name: string;
  platform: "bigquery" | "snowflake" | "databricks";
  schedule: ExtractionSchedule;
  lastExtractionAt: Date | null;
}
