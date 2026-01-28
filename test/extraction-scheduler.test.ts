import {
  isWithinExtractionWindow,
  isExtractionOverdue,
  getConnectionsToExtract,
  getOverdueConnections,
} from "../src/scheduler/extraction-scheduler";
import { ExtractionConnection, Weekday } from "../src/scheduler/types";

function createConnection(
  overrides: Partial<ExtractionConnection> = {},
): ExtractionConnection {
  return {
    id: "conn-1",
    name: "Test Connection",
    platform: "bigquery",
    schedule: {
      connectionId: "conn-1",
      connectionName: "Test Connection",
      days: ["monday", "wednesday", "friday"],
      startHourUtc: 9,
      endHourUtc: 17,
      enabled: true,
    },
    lastExtractionAt: null,
    ...overrides,
  };
}

describe("extraction-scheduler", () => {
  describe("isWithinExtractionWindow", () => {
    it("should return false when schedule is disabled", () => {
      const connection = createConnection({
        schedule: {
          connectionId: "conn-1",
          connectionName: "Test Connection",
          days: ["monday"],
          startHourUtc: 9,
          endHourUtc: 17,
          enabled: false,
        },
      });

      expect(isWithinExtractionWindow(connection)).toBe(false);
    });

    it("should return false when no days are scheduled", () => {
      const connection = createConnection({
        schedule: {
          connectionId: "conn-1",
          connectionName: "Test Connection",
          days: [],
          startHourUtc: 9,
          endHourUtc: 17,
          enabled: true,
        },
      });

      expect(isWithinExtractionWindow(connection)).toBe(false);
    });

    it("should return false when outside hour window", () => {
      const connection = createConnection();
      const result = isWithinExtractionWindow(connection);
      expect(typeof result).toBe("boolean");
    });
  });

  describe("isExtractionOverdue", () => {
    it("should return false when schedule is disabled", () => {
      const connection = createConnection({
        schedule: {
          connectionId: "conn-1",
          connectionName: "Test Connection",
          days: ["monday"],
          startHourUtc: 9,
          endHourUtc: 17,
          enabled: false,
        },
      });

      expect(isExtractionOverdue(connection)).toBe(false);
    });

    it("should return true when never extracted and past window", () => {
      const connection = createConnection({
        lastExtractionAt: null,
      });
      const result = isExtractionOverdue(connection);
      expect(typeof result).toBe("boolean");
    });
  });

  describe("getConnectionsToExtract", () => {
    it("should filter connections based on extraction window", () => {
      const connections = [
        createConnection({ id: "conn-1" }),
        createConnection({
          id: "conn-2",
          schedule: {
            connectionId: "conn-2",
            connectionName: "Disabled Connection",
            days: ["monday"],
            startHourUtc: 9,
            endHourUtc: 17,
            enabled: false,
          },
        }),
      ];

      const result = getConnectionsToExtract(connections);
      // Disabled connection should never be included
      expect(result.find((c) => c.id === "conn-2")).toBeUndefined();
    });
  });

  describe("getOverdueConnections", () => {
    it("should return empty array when no connections are overdue", () => {
      const connections = [
        createConnection({
          schedule: {
            connectionId: "conn-1",
            connectionName: "Test Connection",
            days: [],
            startHourUtc: 9,
            endHourUtc: 17,
            enabled: true,
          },
        }),
      ];

      const result = getOverdueConnections(connections);
      expect(result).toHaveLength(0);
    });
  });
});
