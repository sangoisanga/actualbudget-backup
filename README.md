# Actual Budget Backup

Docker image for backing up [Actual Budget](https://actualbudget.org) data to rclone remotes.

## Fork Notice

This repository is a fork of [rodriguestiago0/actualbudget-backup](https://github.com/rodriguestiago0/actualbudget-backup).

The upstream project was based on backup workflow patterns from [ttionya/vaultwarden-backup](https://github.com/ttionya/vaultwarden-backup). This fork keeps those upstream MIT license notices and adds local modifications for this repository.

> **Important:** We assume you already read the `actualbudget` [documentation](https://actualbudget.org/docs/), and have an instance up and running.

## Getting started guide

The fastest way to get started is with the [getting started guide](docs/getting-started.md), which contains the required config to get running as quickly as possible. This README contains the full details of all the extras you might need to run as well.

## Usage

### Configure Rclone (⚠️ MUST READ ⚠️)

> **For backup, you need to configure Rclone first, otherwise the backup tool will not work.**

We upload the backup files to the storage system by [Rclone](https://rclone.org/).

Visit [Rclone's documentation](https://rclone.org/docs/) for more storage system tutorials. Different systems get tokens differently.

#### Configure and Check

You can get the token by the following command.

```shell
docker run --rm -it \
  --mount type=volume,source=actualbudget-rclone-data,target=/config/ \
  sangoisanga/actualbudget-backup:latest \
  rclone config
```

**We recommend setting the remote name to `ActualBudgetBackup`, otherwise you need to specify the environment variable `RCLONE_REMOTE_NAME` as the remote name you set.**

After setting, check the configuration content by the following command.

```shell
docker run --rm -it \
  --mount type=volume,source=actualbudget-rclone-data,target=/config/ \
  sangoisanga/actualbudget-backup:latest \
  rclone config show

# Microsoft Onedrive Example
# [ActualBudgetBackup]
# type = onedrive
# token = {"access_token":"access token","token_type":"token type","refresh_token":"refresh token","expiry":"expiry time"}
# drive_id = driveid
# drive_type = personal
```

### Backup

Start the backup container with default settings. (automatic backup at 12AM every day)

```shell
docker run -d \
  --restart=always \
  --name actualbudget_backup \
  --mount type=volume,source=actualbudget-rclone-data,target=/config/ \
  -e ACTUAL_BUDGET_URL='https://actual.example.com' \
  -e ACTUAL_BUDGET_API_KEY='' \
  -e ACTUAL_BUDGET_SYNC_ID='' \
  sangoisanga/actualbudget-backup:latest
```

## Environment Variables

> **Note:** The backup fails at startup unless you set `ACTUAL_BUDGET_SYNC_ID` and one API key for each sync ID. Also set `ACTUAL_BUDGET_URL`.

See [.env.example](.env.example) for a complete example covering supported settings.

### ACTUAL_BUDGET_URL

URL for the actual budget server, without a trailing `/`

### ACTUAL_BUDGET_API_KEY

API key for the budget in `ACTUAL_BUDGET_SYNC_ID`. An API key works for one budget only. Set `ACTUAL_BUDGET_API_KEY_N` for each `ACTUAL_BUDGET_SYNC_ID_N`.

To create a key, open the budget in Actual and go to `Settings > General > Security > API keys`. Select `Add key`, then copy the key. Actual shows the key only once. See the [Actual API docs](https://actualbudget.org/docs/api/#api-keys).

API keys need `@actual-app/api` 26.2.0 or later. See [CHANGELOG](CHANGELOG.md) to migrate from `ACTUAL_BUDGET_PASSWORD`.

### ACTUAL_BUDGET_SYNC_ID

Actual Sync ID. You can find this by logging into your Actual server in a web browser, go to `settings > show advanced settings` and the sync ID should be in the top block there.

### RCLONE_REMOTE_NAME

The name of the Rclone remote, which needs to be consistent with the remote name in the rclone config.

You can view the current remote name with the following command.

```shell
docker run --rm -it \
  --mount type=volume,source=actualbudget-rclone-data,target=/config/ \
  sangoisanga/actualbudget-backup:latest \
  rclone config show

# [ActualBudgetBackup] <- this
# ...
```

Default: `ActualBudgetBackup`

### RCLONE_REMOTE_DIR

The folder where backup files are stored in the storage system.

Default: `/ActualBudgetBackup/`

### RCLONE_GLOBAL_FLAG

Rclone global flags, see [flags](https://rclone.org/flags/).

**Do not add flags that will change the output, such as `-P`, which will affect the deletion of outdated backup files.**

Default: `''`

### CRON

Schedule to run the backup script, based on [`supercronic`](https://github.com/aptible/supercronic). You can test the rules [here](https://crontab.guru/#0_0_*_*_*).

Default: `0 0 * * *` (run the script at 12AM every day)

### BACKUP_KEEP_DAYS

Only keep backup files from the last few days in the storage system. Set to `0` to keep all backup files.

Default: `0`

### BACKUP_KEEP_FILES

Minimum number of backup files to keep per budget and remote when `BACKUP_KEEP_DAYS` cleanup is enabled. Set to `0` to keep the current age-only cleanup behavior.

For example, `BACKUP_KEEP_DAYS=7` and `BACKUP_KEEP_FILES=3` deletes backups older than 7 days, but always keeps at least the 3 newest backup files for each budget on each remote. This protects history if scheduled backups stop for multiple days.

Default: `0`

### BACKUP_FILE_SUFFIX

Each backup file is suffixed by default with `%Y%m%d`. If you back up your budget multiple times a day, that suffix is not unique any more. This environment variable allows you to append a unique suffix to that date to create a unique backup name.

You can use any character except for `/` since it cannot be used in Linux file names.

This environment variable combines the functionalities of [`BACKUP_FILE_DATE`](#backup_file_date) and [`BACKUP_FILE_DATE_SUFFIX`](#backup_file_date_suffix), and has a higher priority. You can directly use this environment variable to control the suffix of the backup files.

Please use the [date man page](https://man7.org/linux/man-pages/man1/date.1.html) for the format notation.

Default: `%Y%m%d`

### TIMEZONE

Set your timezone name.

Here is timezone list at [wikipedia](https://en.wikipedia.org/wiki/List_of_tz_database_time_zones).

Default: `UTC`

## Notification

### Telegram

Telegram notifications are sent through the generic backup notification flow. Telegram is currently the only notification provider.

Start, success, and failure messages are sent by default when both `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` are configured. Start and success messages are silent by default; failure messages use normal Telegram notifications by default.

Notification delivery is best-effort. If Telegram sending fails, the backup result and exit code are preserved.

| Environment Variable | Default Value | Description |
| --- | --- | --- |
| DISPLAY_NAME | `Actual Budget` | Display name used in notification subjects. |
| TELEGRAM_BOT_TOKEN | | Telegram bot token. |
| TELEGRAM_CHAT_ID | | Target chat, group, or channel ID. |
| TELEGRAM_MESSAGE_THREAD_ID | | Optional topic/thread ID for Telegram forum groups. |
| TELEGRAM_PARSE_MODE | | Optional Telegram parse mode, such as `MarkdownV2` or `HTML`. Plain text is used when unset. |
| TELEGRAM_WHEN_START | `TRUE` | Send a Telegram notification when backup starts. |
| TELEGRAM_WHEN_SUCCESS | `TRUE` | Send a Telegram notification when backup succeeds. |
| TELEGRAM_WHEN_FAILURE | `TRUE` | Send a Telegram notification when backup fails. |

<details>
<summary><strong>※ Other environment variables</strong></summary>

> **You don't need to change these environment variables unless you know what you are doing.**

### BACKUP_FILE_DATE

You should use the [`BACKUP_FILE_SUFFIX`](#backup_file_suffix) environment variable instead.

Edit this environment variable only if you explicitly want to change the time prefix of the backup file (e.g. 20220101). **Incorrect configuration may result in the backup file being overwritten by mistake.**

Same rule as [`BACKUP_FILE_DATE_SUFFIX`](#backup_file_date_suffix).

Default: `%Y%m%d`

### BACKUP_FILE_DATE_SUFFIX

You should use the [`BACKUP_FILE_SUFFIX`](#backup_file_suffix) environment variable instead.

Each backup file is suffixed by default with `%Y%m%d`. If you back up your budget multiple times a day, that suffix is not unique anymore.
This environment variable allows you to append a unique suffix to that date (`%Y%m%d${BACKUP_FILE_DATE_SUFFIX}`) to create a unique backup name.

Note that only numbers, upper and lower case letters, `-`, `_`, `%` are supported.

Please use the [date man page](https://man7.org/linux/man-pages/man1/date.1.html) for the format notation.

Default: `''`

</details>

## Using `.env` file

If you prefer using an env file instead of environment variables, you can map the env file containing the environment variables to the `/.env` file in the container.

```shell
docker run -d \
  --mount type=bind,source=/path/to/env,target=/.env \
  sangoisanga/actualbudget-backup:latest
```

## Docker Secrets

As an alternative to passing sensitive information via environment variables, `_FILE` may be appended to variables loaded by the initialization script. This causes the initialization script to load the values for those variables from files present in the container. In particular, this can be used to load passwords from Docker secrets stored in `/run/secrets/<secret_name>` files.

```shell
docker run -d \
  -e ACTUAL_BUDGET_API_KEY_FILE=/run/secrets/actual-budget-api-key \
  sangoisanga/actualbudget-backup:latest
```

## About Priority

We will use the environment variables first, followed by the contents of the file ending in `_FILE` as defined by the environment variables. Next, we will use the contents of the file ending in `_FILE` as defined in the `.env` file, and finally the values from the `.env` file itself.

## Advanced Process Environment

These variables are not loaded from `/.env` by the backup initializer. They only work when passed as real container environment variables, for example with `docker run -e ...`.

| Environment Variable | Default Value | Description |
| --- | --- | --- |
| NODE_TLS_REJECT_UNAUTHORIZED | Node.js default | Set to `0` only while debugging TLS certificate verification failures in Node.js API calls. |
| ACTUAL_API_VERSION | `latest` | Version of `@actual-app/api` installed at runtime. |
| ACTUAL_API_DOWNLOAD_PATH | `/tmp/actual-download` | Temporary data directory used by the Actual API downloader. |

## Troubleshooting

### Actual API TLS errors

If the backup fails while calling the Actual server API and the logs show a TLS certificate verification error, you can temporarily pass `NODE_TLS_REJECT_UNAUTHORIZED=0` as a real container environment variable to confirm whether the certificate is the issue.

```shell
docker run --rm \
  --mount type=volume,source=actualbudget-rclone-data,target=/config/ \
  -e ACTUAL_BUDGET_URL='https://actual.example.com' \
  -e ACTUAL_BUDGET_API_KEY='' \
  -e ACTUAL_BUDGET_SYNC_ID='' \
  -e NODE_TLS_REJECT_UNAUTHORIZED=0 \
  sangoisanga/actualbudget-backup:latest backup
```

Only use this for troubleshooting. It disables TLS certificate verification for Node.js API calls made by the backup process. Fix the Actual server certificate or trusted CA setup before using the container for normal scheduled backups.

## Advance

- [Multiple remote destinations](docs/multiple-remote-destinations.md)
- [Multiple sync ids](docs/multiple-sync-ids.md)
- [Manually trigger a backup](docs/manually-trigger-a-backup.md)
- [Encrypted files](docs/e2e-encrypted-backups.md)

## License

MIT. See [LICENSE](LICENSE) and [NOTICE](NOTICE).
