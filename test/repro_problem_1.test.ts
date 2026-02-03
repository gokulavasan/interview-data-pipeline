import { isWithinExtractionWindow } from "../src/scheduler/extraction-scheduler";
import { ExtractionConnection } from "../src/scheduler/types";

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

describe("bug reproduction: timezone handling", () => {
    let originalGetDay: () => number;

    beforeAll(() => {
        originalGetDay = Date.prototype.getDay;
    });

    afterAll(() => {
        Date.prototype.getDay = originalGetDay;
    });

    it("should use UTC day instead of local day", () => {
        // Setup: Real time is Sunday 23:00 UTC.
        // But we simulate a local timezone where it is already Monday (e.g., Japan +9).

        const sunday23pmUtc = new Date("2023-01-01T23:00:00.000Z"); // Jan 1 2023 is Sunday
        jest.useFakeTimers().setSystemTime(sunday23pmUtc);

        // Mock getDay to return 1 (Monday) as if we are in a timezone ahead of UTC
        // This mocks the behavior of "local time" being Monday
        Date.prototype.getDay = jest.fn().mockReturnValue(1);

        // Sanity check: verify our mock is working and simulating the condition
        const now = new Date();
        expect(now.getDay()).toBe(1); // "Local" is Monday
        expect(now.getUTCDay()).toBe(0); // UTC is Sunday

        const connection = createConnection({
            schedule: {
                connectionId: "conn-bug",
                connectionName: "Bug Repro",
                days: ["monday"], // Schedule is for Monday
                startHourUtc: 0,
                endHourUtc: 24, // All day
                enabled: true,
            },
        });

        // The bug: Code uses getDay() (Monday) so it thinks it matches "monday" schedule.
        // Correct behavior: logic should align with UTC (Sunday), so it should NOT match.
        const result = isWithinExtractionWindow(connection);

        // If the bug exists, result will be true (because it matches Monday).
        // We check that it should be false.
        expect(result).toBe(false);

        jest.useRealTimers();
    });
});
