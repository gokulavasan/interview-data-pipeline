import { ExtractionConnection, WEEKDAYS, Weekday } from "./types";

/**
 * Returns current time in UTC.
 * All scheduling logic should use UTC to ensure consistent behavior
 * regardless of where the server is deployed.
 */
export function getUtcNow(): Date {
  return new Date();
}

/**
 * Determines if an extraction should run based on the current time
 * and the connection's schedule configuration.
 */
export function isWithinExtractionWindow(
  connection: ExtractionConnection,
): boolean {
  const { schedule } = connection;

  if (!schedule.enabled) {
    return false;
  }

  if (schedule.days.length === 0) {
    return false;
  }

  const utcNow = getUtcNow();
  const currentDay = WEEKDAYS[utcNow.getUTCDay()];

  // Check if today is a scheduled day
  if (!schedule.days.includes(currentDay)) {
    return false;
  }

  // Check if current hour is within the extraction window
  const currentHour = utcNow.getUTCHours();
  if (
    currentHour < schedule.startHourUtc ||
    currentHour >= schedule.endHourUtc
  ) {
    return false;
  }

  return true;
}

/**
 * Checks if an extraction is overdue based on schedule and last run time.
 * An extraction is overdue if it should have run today but hasn't.
 */
export function isExtractionOverdue(connection: ExtractionConnection): boolean {
  const { schedule, lastExtractionAt } = connection;

  if (!schedule.enabled || schedule.days.length === 0) {
    return false;
  }

  const utcNow = getUtcNow();
  const currentDay = WEEKDAYS[utcNow.getUTCDay()];

  // If today isn't a scheduled day, not overdue
  if (!schedule.days.includes(currentDay)) {
    return false;
  }

  // If we're before the extraction window, not overdue yet
  const currentHour = utcNow.getUTCHours();
  if (currentHour < schedule.endHourUtc) {
    return false;
  }

  // If never extracted, it's overdue
  if (!lastExtractionAt) {
    return true;
  }

  // Check if last extraction was today (in UTC)
  const lastExtractionDate = lastExtractionAt.toISOString().split("T")[0];
  const todayDate = utcNow.toISOString().split("T")[0];

  return lastExtractionDate !== todayDate;
}

/**
 * Filters connections to find those that should be extracted now.
 */
export function getConnectionsToExtract(
  connections: ExtractionConnection[],
): ExtractionConnection[] {
  return connections.filter(isWithinExtractionWindow);
}

/**
 * Filters connections to find those that are overdue.
 */
export function getOverdueConnections(
  connections: ExtractionConnection[],
): ExtractionConnection[] {
  return connections.filter(isExtractionOverdue);
}
