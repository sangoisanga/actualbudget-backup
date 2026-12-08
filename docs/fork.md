# Fork settings

This fork, [sangoisanga/actualbudget-backup](https://github.com/sangoisanga/actualbudget-backup), adds these settings to [rodriguestiago0/actualbudget-backup](https://github.com/rodriguestiago0/actualbudget-backup). Its image is `ghcr.io/sangoisanga/actualbudget-backup` on the GitHub Container Registry.

## `ACTUAL_BUDGET_SESSION_TOKEN_N`

A session token for `ACTUAL_BUDGET_SYNC_ID_N`. It is used in place of the password for that budget only. An API key works here: open the budget in Actual, go to Settings → General → Security → API keys, and create one. A key works for one budget only, so set one per budget.

A budget with no numbered token uses `ACTUAL_BUDGET_SESSION_TOKEN`, then `ACTUAL_BUDGET_PASSWORD`. The backup does not start when a budget has neither a token nor a password.

```yaml
environment:
  ACTUAL_BUDGET_URL: 'https://actual.example.com'
  ACTUAL_BUDGET_SYNC_ID: 'first-sync-id'
  ACTUAL_BUDGET_SESSION_TOKEN: 'api-key-of-the-first-budget'
  ACTUAL_BUDGET_SYNC_ID_1: 'second-sync-id'
  ACTUAL_BUDGET_SESSION_TOKEN_1: 'api-key-of-the-second-budget'
```

The `_FILE` form works too, for example `ACTUAL_BUDGET_SESSION_TOKEN_1_FILE=/run/secrets/second-api-key`.

## `BACKUP_KEEP_FILES`

The number of newest backups of each budget to keep on each destination, even when `BACKUP_KEEP_DAYS` would delete them. Default `0`, no minimum.

With `BACKUP_KEEP_DAYS=7` and `BACKUP_KEEP_FILES=3`, backups older than 7 days are deleted, but the 3 newest of each budget always stay. This keeps history when scheduled backups stop for several days.

If a destination cannot be listed, no backups are deleted from it and a warning is sent.

## Silent Telegram start and success messages

For a `telegram://` URL in `NOTIFICATION_URLS`, start and success messages are sent with `notification=no`, so Telegram delivers them without a sound. Failure and warning messages keep the sound.

To hear every message, set `notification=yes` in the URL, for example `telegram://<bot-token>@telegram?chats=<chat-id>&notification=yes`.

To get start messages at all, set `NOTIFICATION_ON=start,success,failure`.

## Keeping in step with upstream

The fork is a small stack of commits on top of upstream `main`. To take a new upstream release:

```shell
git fetch upstream
git checkout main
git tag "archive/main-$(date +%Y%m%d)" main
OLD_BASE="$(git merge-base main upstream/main)"
git rebase upstream/main
git range-diff "${OLD_BASE}..archive/main-$(date +%Y%m%d)" upstream/main..main
git push origin "archive/main-$(date +%Y%m%d)"
git push --force-with-lease origin main
```

Run the bats tests in Ubuntu before the push, as CI does. If upstream accepts a fork commit, drop it during the rebase.

The release job counts from the highest `v*` tag on this repo, even when `main` no longer contains it after a rebase. Fork commits that the rebase only moved are not released again. Never push upstream's `v*` tags to this repo, because the release job would count from them.
