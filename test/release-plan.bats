#!/usr/bin/env bats

setup() {
    PLAN="$BATS_TEST_DIRNAME/../.github/scripts/release-plan.sh"
    cd "$BATS_TEST_TMPDIR"
    git init -q -b main
    git config user.name test
    git config user.email test@example.com
}

function commit_file() {
    mkdir -p "$(dirname "$1")"
    echo "$2" >> "$1"
    git add "$1"
    git commit -q -m "$3"
}

@test "release-plan finds the last tag after the fork stack is rebased" {
    commit_file Dockerfile base "upstream base"
    commit_file scripts/fork.sh fork "fork feature"
    git tag -a v0.1.0 -m v0.1.0
    git checkout -q -b rebased HEAD~1
    commit_file Dockerfile update "upstream update"
    git cherry-pick main > /dev/null

    result=$("$PLAN" "$BATS_TEST_TMPDIR/notes" 2> /dev/null)

    [[ "$result" == *"latest_tag=v0.1.0"* ]]
    [[ "$result" == *"release=true"* ]]
    [[ "$(cat "$BATS_TEST_TMPDIR/notes")" == "- upstream update" ]]
}
