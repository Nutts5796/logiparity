import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdtemp, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { resolve, join } from 'node:path';
import { expect, it } from 'vitest';
import { parse } from 'yaml';
const execute = promisify(execFile),
  cli = resolve('packages/cli/dist/main.js');
it('prints spaced comments and useful key ordering through the compiled CLI', async () => {
  const { stdout } = await execute(process.execPath, [
    cli,
    'suggest',
    '--source',
    `reference=${resolve('examples/generic/reference.csv')}`,
    '--source',
    `candidate=${resolve('examples/generic/candidate.csv')}`,
  ]);
  const comments = stdout.split('\n').filter((line) => /^\s*#/.test(line));
  expect(comments.every((line) => /^\s*# /.test(line))).toBe(true);
  const keys = comments.filter((line) => /(?:Candidate|Unlikely) key/.test(line));
  expect(keys[0]).toContain('Candidate key "id"');
  expect(keys.slice(1).every((line) => line.includes('Unlikely key'))).toBe(true);
  expect(parse(stdout).entities[0].key).toBe('TODO_REVIEW_KEY');
});
it('writes uncertain cause summaries with unchanged blocking findings through the compiled CLI', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'logiparity-next-fixes-'));
  try {
    await writeFile(join(dir, 'a.csv'), 'id,status\n1,Delivered\n2,Delivered\n3,Delivered\n');
    await writeFile(join(dir, 'b.csv'), 'id,status\n1,In transit\n2,In transit\n3,In transit\n');
    const source = (file: string) => ({ type: 'csv', file, fields: { id: 'id', status: 'status' } });
    await writeFile(
      join(dir, 'parity.yaml'),
      JSON.stringify({
        version: 1,
        entities: [
          {
            name: 'record',
            key: 'id',
            sources: { a: source('a.csv'), b: source('b.csv') },
            compare: { status: { type: 'enum' } },
          },
        ],
        report: { outputs: ['console', 'json', 'html', 'markdown', 'junit'], dir: './report' },
      }),
    );
    const result = await execute(process.execPath, [cli, 'check', '--config', join(dir, 'parity.yaml')]).then(
      (r) => ({ ...r, code: 0 }),
      (e: { stdout: string; code: number }) => e,
    );
    expect(result.code).toBe(1);
    expect(result.stdout).toContain('Either a different vocabulary or a stale snapshot');
    const json = JSON.parse(await readFile(join(dir, 'report/report.json'), 'utf8'));
    expect(json.findings).toHaveLength(3);
    expect(json.groups[0]).toMatchObject({
      causeAlternatives: ['vocabulary', 'stale_value'],
      findingIndexes: [0, 1, 2],
    });
    for (const file of ['report.html', 'report.md', 'junit.xml'])
      expect(await readFile(join(dir, 'report', file), 'utf8')).toContain(
        'Either a different vocabulary or a stale snapshot',
      );
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
