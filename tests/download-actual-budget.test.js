const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {execFileSync, spawnSync} = require('node:child_process');
const test = require('node:test');

const repoRoot = path.resolve(__dirname, '..');
const script = path.join(repoRoot, 'scripts/download-actual-budget.js');
const nodePath = path.join(__dirname, 'fixtures/js-modules');

function makeTempDir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'actualbudget-backup-test-'));
}

function runDownloader(args, env = {}) {
  return spawnSync(process.execPath, [script, ...args], {
    cwd: repoRoot,
    env: {
      ...process.env,
      NODE_PATH: nodePath,
      ...env,
    },
    encoding: 'utf8',
  });
}

function readZipJson(zipPath, entryName) {
  return JSON.parse(execFileSync('unzip', ['-p', zipPath, entryName], {encoding: 'utf8'}));
}

test('creates one zip per sync id with matching e2e passwords', () => {
  const root = makeTempDir();
  const dataDir = path.join(root, 'data');
  const destDir = path.join(root, 'backup');

  const result = runDownloader(
    ['--syncIds=budget-one,budget-two', `--dataDir=${dataDir}`, `--destDir=${destDir}`, '--serverURL=https://actual.example.test', '--now=test'],
    {ACTUAL_API_KEYS: 'key-one,key-two', ACTUAL_E2E_PASSWORDS: 'secret-one,'},
  );

  assert.equal(result.status, 0, result.stderr || result.stdout);

  const first = readZipJson(path.join(destDir, 'backup.budget-one.test.zip'), 'budget.json');
  const second = readZipJson(path.join(destDir, 'backup.budget-two.test.zip'), 'budget.json');

  assert.deepEqual(first, {
    syncId: 'budget-one',
    e2ePassword: 'secret-one',
    serverURL: 'https://actual.example.test',
    sessionToken: 'key-one',
  });
  assert.equal(second.syncId, 'budget-two');
  assert.equal(second.e2ePassword, null);
  assert.equal(second.sessionToken, 'key-two');
  assert.deepEqual(fs.readdirSync(dataDir), []);
});

test('exits non-zero when a sync id has no API key', () => {
  const root = makeTempDir();
  const dataDir = path.join(root, 'data');
  const destDir = path.join(root, 'backup');

  const result = runDownloader(
    ['--syncIds=budget-one,budget-two', `--dataDir=${dataDir}`, `--destDir=${destDir}`, '--serverURL=https://actual.example.test', '--now=test'],
    {ACTUAL_API_KEYS: 'key-one'},
  );

  assert.equal(result.status, 1, result.stderr || result.stdout);
  assert.equal(fs.existsSync(path.join(destDir, 'backup.budget-one.test.zip')), true);
  assert.equal(fs.existsSync(path.join(destDir, 'backup.budget-two.test.zip')), false);
});

test('exits non-zero when any budget download fails', () => {
  const root = makeTempDir();
  const dataDir = path.join(root, 'data');
  const destDir = path.join(root, 'backup');

  const result = runDownloader(
    ['--syncIds=bad-budget,good-budget', `--dataDir=${dataDir}`, `--destDir=${destDir}`, '--serverURL=https://actual.example.test', '--now=test'],
    {ACTUAL_API_KEYS: 'bad-key,good-key', ACTUAL_E2E_PASSWORDS: 'bad-secret,good-secret', ACTUAL_MOCK_FAIL_SYNC_ID: 'bad-budget'},
  );

  assert.equal(result.status, 1, result.stderr || result.stdout);
  assert.equal(fs.existsSync(path.join(destDir, 'backup.bad-budget.test.zip')), false);
  assert.equal(fs.existsSync(path.join(destDir, 'backup.good-budget.test.zip')), true);
});
