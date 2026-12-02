#!/bin/bash

TEST_NAME="backup-zip-file"
TEST_OUTPUT_DIR="${OUTPUT_DIR}/${TEST_NAME}"
BACKUP_FILE="${TEST_OUTPUT_DIR}/backup.budget-one.test.zip"

FAILED_NUM=0

color yellow "Starting test case \"${TEST_NAME}\""

function prepare() {
    mkdir -p "${TEST_OUTPUT_DIR}"
}

function start() {
    docker run --rm \
        --mount "type=bind,source=${TEST_OUTPUT_DIR},target=${REMOTE_DIR}" \
        -e "RCLONE_REMOTE_DIR=${REMOTE_DIR}" \
        -e "ACTUAL_BUDGET_URL=https://actual.example.test" \
        -e "ACTUAL_BUDGET_API_KEY=key-one" \
        -e "ACTUAL_BUDGET_SYNC_ID=budget-one" \
        -e "ACTUAL_BUDGET_E2E_PASSWORD=e2e-password" \
        -e "BACKUP_FILE_SUFFIX=test" \
        "${DOCKER_IMAGE}" \
        backup
}

function test() {
    color blue "Testing..."

    if [[ ! -s "${BACKUP_FILE}" ]]; then
        ((FAILED_NUM++))
        return
    fi

    if ! unzip -p "${BACKUP_FILE}" budget.json | grep -F '"syncId": "budget-one"' >/dev/null; then
        ((FAILED_NUM++))
    fi

    if ! unzip -p "${BACKUP_FILE}" budget.json | grep -F '"sessionToken": "key-one"' >/dev/null; then
        ((FAILED_NUM++))
    fi
}

function test_missing_api_key() {
    local FOUND_MESSAGE_COUNT

    color blue "Testing missing API key..."

    FOUND_MESSAGE_COUNT=$(docker run --rm \
        --mount "type=bind,source=${TEST_OUTPUT_DIR},target=${REMOTE_DIR}" \
        -e "RCLONE_REMOTE_DIR=${REMOTE_DIR}" \
        -e "ACTUAL_BUDGET_SYNC_ID=budget-one" \
        "${DOCKER_IMAGE}" \
        backup 2>&1 | grep -c "Set one ACTUAL_BUDGET_API_KEY_N")

    if [[ "${FOUND_MESSAGE_COUNT}" -ne 1 ]]; then
        ((FAILED_NUM++))
    fi
}

function cleanup() {
    rm -rf "${TEST_OUTPUT_DIR}"

    unset TEST_OUTPUT_DIR
    unset BACKUP_FILE
}

prepare
start
test
test_missing_api_key
cleanup

test_result "${TEST_NAME}" "${FAILED_NUM}"
