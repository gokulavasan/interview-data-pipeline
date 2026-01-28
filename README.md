# Data Pipeline Extraction Service

A service that manages scheduled metadata extractions from data platforms (BigQuery, Snowflake, Databricks).

## Setup

```bash
npm install
npm run build
npm test
```

## Project Structure

```
src/
  scheduler/    - Extraction scheduling logic
  graph/        - Node graph traversal for lineage
  cache/        - Token and result caching
test/           - Jest test files
```

## Running Tests

```bash
# Run all tests
npm test

# Watch mode
npm test -- --watch

# Run specific test file
npm test -- extraction-scheduler
```

## Development

This service runs as part of a larger extraction pipeline. Key responsibilities:

1. **Scheduling**: Determine which connections need extraction based on configured schedules
2. **Graph Traversal**: Navigate node lineage graphs to find upstream/downstream dependencies
3. **Caching**: Cache authentication tokens to reduce API calls to identity providers
