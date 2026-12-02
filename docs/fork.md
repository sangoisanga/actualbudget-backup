# Fork settings

This fork, [sangoisanga/actualbudget-backup](https://github.com/sangoisanga/actualbudget-backup), adds these settings to [rodriguestiago0/actualbudget-backup](https://github.com/rodriguestiago0/actualbudget-backup). Its image is `ghcr.io/sangoisanga/actualbudget-backup` on the GitHub Container Registry.

## Keeping in step with upstream

The fork is a small stack of commits on top of upstream `main`. To take a new upstream release:

```shell
git fetch upstream
git checkout main
git tag "archive/main-$(date +%Y%m%d)" main
git rebase upstream/main
git range-diff "upstream/main@{1}..archive/main-$(date +%Y%m%d)" upstream/main..main
git push --force-with-lease origin main
```

Run the bats tests in Ubuntu before the push, as CI does. If upstream accepts a fork commit, drop it during the rebase.
