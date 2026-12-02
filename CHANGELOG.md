# Changelog

## Unreleased

### Breaking

- The backup logs in with budget-scoped API keys. `ACTUAL_BUDGET_PASSWORD` is removed with no fallback.
- The backup fails at startup when the number of API keys and sync IDs is different.

### Security

- API keys and E2E passwords go to the downloader as environment variables. Before, the server password and E2E passwords were command-line arguments, which any process in the container could read with `ps`.

### Migration

1. Open each budget in Actual and go to `Settings > General > Security > API keys`. Create one key per budget.
2. Set `ACTUAL_BUDGET_API_KEY` for `ACTUAL_BUDGET_SYNC_ID`, and `ACTUAL_BUDGET_API_KEY_N` for each `ACTUAL_BUDGET_SYNC_ID_N`.
3. Remove `ACTUAL_BUDGET_PASSWORD`.
4. If you set `ACTUAL_API_VERSION`, use 26.2.0 or later.
