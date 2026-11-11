import { expect, it } from 'vitest';
import { parse } from 'yaml';
import { resolve } from 'node:path';
import { readSample } from '@logiparity/adapters';
import { suggestDraft } from '../../packages/cli/src/suggest/draft.js';
import { rankKeys } from '../../packages/cli/src/suggest/keys.js';

const column = (field: string, a: unknown[], b: unknown[] = a) => ({
  field,
  sources: [
    { name: 'a', values: a },
    { name: 'b', values: b },
  ],
});
it('ranks identifiers before coincidentally unique money and date columns in the three-row generic example', async () => {
  const samples = await Promise.all(
    ['reference', 'candidate'].map(async (name) => ({
      name,
      sample: await readSample(resolve(`examples/generic/${name}.csv`)),
    })),
  );
  const text = suggestDraft(samples, process.cwd());
  const comments = text.split('\n').filter((line) => /^\s*#/.test(line));
  expect(comments.length).toBeGreaterThan(10);
  expect(comments.every((line) => /^\s*# /.test(line))).toBe(true);
  const keys = comments.filter((line) => /(?:Candidate|Unlikely) key/.test(line));
  expect(keys[0]).toContain('Candidate key "id"');
  expect(keys.find((line) => line.includes('"amount"'))).toContain('Unlikely key');
  expect(keys.find((line) => line.includes('"date"'))).toContain('Unlikely key');
  expect(keys.find((line) => line.includes('"amount"'))).toContain('67% sample value overlap');
  expect(keys[0]).toContain('identifier-like name');
  expect(parse(text).entities[0].key).toBe('TODO_REVIEW_KEY');
  expect(Object.keys(parse(text).entities[0].compare)).toEqual(['amount', 'date', 'id', 'status']);
});
it('ranks matching sample values independently of row order and explains integer/text shapes', () => {
  const columns = [
    column('aaa_id', ['A1', 'A2', 'A3'], ['B1', 'B2', 'B3']),
    column('zzz_id', ['001', '002', '003'], ['003', '001', '002']),
    column('slug', ['alpha', 'beta', 'gamma']),
    column('sequence', [1, 2, 3], ['3', '1', '2']),
  ];
  const ranked = rankKeys(columns);
  expect(ranked.map((c) => c.field)).toEqual(['zzz_id', 'aaa_id', 'sequence', 'slug']);
  expect(ranked[0]).toMatchObject({ overlap: 1, shape: 'integer-shaped' });
  expect(ranked[1]).toMatchObject({ overlap: 0, shape: 'text-shaped' });
  expect(
    rankKeys(
      columns.map((c) => ({ ...c, sources: c.sources.map((s) => ({ ...s, values: [...s.values].reverse() })) })),
    ),
  ).toEqual(ranked);
});
it('keeps low-presence/duplicate columns out of the key list and marks unsupported shapes as unlikely', () => {
  expect(rankKeys([column('id', ['1', '1', '2']), column('missing', ['1', null, '3'])])).toEqual([]);
  expect(rankKeys([column('value', [1.1, 2.2, 3.3])])[0]).toMatchObject({
    unlikely: true,
    shape: 'mixed/non-integer shape',
  });
  const sample = {
    file: 'sample.csv',
    kind: 'csv' as const,
    headers: ['amount'],
    rows: [{ amount: '1.00' }, { amount: '2.00' }, { amount: '3.00' }],
    truncated: false,
  };
  const draft = suggestDraft(
    [
      { name: 'a', sample },
      { name: 'b', sample },
    ],
    '.',
  );
  expect(draft).toContain('no high-presence/high-uniqueness shared key candidate');
  expect(draft).toContain('Unlikely key "amount"');
  expect(parse(draft).entities[0].sources.a.fields.amount).toBe('amount');
});
