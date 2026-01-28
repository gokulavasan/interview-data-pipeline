# Problem 1: Bug Hunt

## [BUG] Extractions running on wrong day for some customers

**Reported by:** Customer Success
**Severity:** Medium
**Affected:** Customers in Asia-Pacific region

### Description

Some customers report that extractions scheduled for Sunday are running on Monday, or scheduled for Saturday are running on Friday. This seems to affect customers whose local timezone is significantly ahead of US timezones.

### Steps to Reproduce

Unknown - we haven't been able to reproduce locally.

### Expected Behavior

Extractions should run on the configured day regardless of server location.

### Relevant Code

- `src/scheduler/extraction-scheduler.ts`

### Your Task

1. Find the bug
2. Write a test that reproduces it
3. Fix the bug
