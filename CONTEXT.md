# System Context

This document provides context for understanding the codebase.

## What This Service Does

This is a **metadata extraction scheduler** for a data observability platform. It:

1. Manages scheduled extractions from cloud data platforms (BigQuery, Snowflake, Databricks)
2. Tracks lineage between data assets (tables, datasets, jobs)
3. Caches authentication tokens for API efficiency

## Key Concepts

### Extraction Scheduling

- Customers configure **extraction schedules** specifying which days and hours to run
- Schedules are defined in **UTC** to ensure consistency across deployments
- The scheduler checks if connections are **within their extraction window** or **overdue**

### Node Graphs

- Data assets are represented as **nodes** (datasets, tables, jobs, tasks)
- Relationships between nodes are **edges** (depends_on, produces, consumes)
- The service traverses these graphs to build **lineage** views

### Caching

- Authentication tokens are cached to avoid repeated OAuth/JWT flows
- Cache entries have TTL (time-to-live) and can be invalidated

## Architecture Notes

- All times should be handled in **UTC**
- The service is deployed across multiple regions
- Graph traversal uses an in-memory stub (no database in this example)
