# Changelog

Changes this fork adds to upstream. Upstream changes are in its [releases](https://github.com/rodriguestiago0/actualbudget-backup/releases).

## Unreleased

### Added

- `BACKUP_KEEP_FILES` keeps the newest backups of each budget when old backups are deleted.
- Telegram start and success messages arrive without a sound, unless the URL sets `notification`.
- `ACTUAL_BUDGET_SESSION_TOKEN_N` sets a session token, such as an API key, for each budget.
- The backup does not start when a budget has neither a password nor a session token.

### Changed

- The fork is now a patch stack on upstream 4eef27a. The old fork history is in the tag `archive/fork-2026-12-02`.
- Images publish to `ghcr.io/sangoisanga/actualbudget-backup` only. Docker Hub is no longer used.
- The image runs on Node 26, up from Node 24, and on Shoutrrr 0.28.0. This fixes the CVEs a scanner found in the base image.

### Fixed

- The release job finds the last release after a rebase of the fork stack, so it no longer tries to create an existing tag.

### Migration

1. Rename `ACTUAL_BUDGET_API_KEY` to `ACTUAL_BUDGET_SESSION_TOKEN`, and `ACTUAL_BUDGET_API_KEY_N` to `ACTUAL_BUDGET_SESSION_TOKEN_N`.
2. Replace `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` with `NOTIFICATION_URLS=telegram://<token>@telegram?chats=<chat_id>`.
3. Set `NOTIFICATION_ON=start,success,failure` to keep start messages.
4. Remove `ACTUAL_API_VERSION`, `TELEGRAM_WHEN_*`, `TELEGRAM_PARSE_MODE` and `TELEGRAM_MESSAGE_THREAD_ID`.
5. Pull `ghcr.io/sangoisanga/actualbudget-backup` in place of `sangoisanga/actualbudget-backup`.
