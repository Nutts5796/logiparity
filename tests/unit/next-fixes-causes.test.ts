import { expect, it } from 'vitest';
import {
  compareEntities,
  entitySchema,
  consoleReport,
  markdownReport,
  htmlReport,
  junitReport,
  jsonReport,
  reportExitCode,
} from '@logiparity/core';
import { patternCards } from '../../packages/core/src/html-patterns.js';
import { assertReport, checkedReport } from '../../scripts/validate-report.mjs';
import { evaluate, generateCase } from '../evaluation/causes.js';

it.each(['unanchored', 'reused', 'anchored'] as const)(
  'discloses vocabulary/stale ambiguity for %s changes in every report',
  async (family) => {
    const source = { type: 'csv', file: 'unused', fields: { id: 'id', status: 'status' } };
    const entity = entitySchema.parse({
      name: 'record',
      key: 'id',
      sources: { a: source, b: source },
      compare: { status: { type: 'enum' } },
    });
    const a = Array.from({ length: 12 }, (_, i) => ({
      id: String(i),
      status: family === 'reused' ? (i % 2 ? 'U' : 'D') : 'Delivered',
    }));
    const b = a.map((r, i) => ({
      ...r,
      status:
        family === 'reused'
          ? r.status === 'D'
            ? 'DONE'
            : 'D'
          : family === 'unanchored' || i < 3
            ? 'In transit'
            : r.status,
    }));
    const report = await checkedReport(
      compareEntities([entity], async function* (name) {
        yield* name === 'a' ? a : b;
      }),
    );
    for (const group of report.groups ?? []) {
      expect(group.causeAlternatives).toEqual(['vocabulary', 'stale_value']);
      expect(group.summary).toContain('Either a different vocabulary or a stale snapshot');
      expect(group.summary).not.toContain('Likely');
    }
    expect(report.findings).toHaveLength(family === 'anchored' ? 3 : 12);
    expect(reportExitCode(report)).toBe(1);
    expect(report.groups?.flatMap((g) => g.findingIndexes ?? [])).toHaveLength(report.findings.length);
    for (const text of [
      consoleReport(report, { entities: [entity] }),
      markdownReport(report, { entities: [entity] }),
      htmlReport(report, { entities: [entity] }),
      junitReport(report, new Date(0), { entities: [entity] }),
      jsonReport(report),
    ]) {
      expect(text).toContain('Either a different vocabulary or a stale snapshot');
      expect(text).not.toContain('Stale or lagging values');
      expect(text).not.toContain('Some values lag');
    }
    for (const card of patternCards(report, { entities: [entity] })) {
      expect(card.label).toBe('Uncertain value change');
      expect(card.headline).toBe('Values differ; cause uncertain');
      expect(card.nextStep).toContain('refresh timing');
    }
    expect(() =>
      assertReport({
        ...report,
        groups: report.groups!.map((g) => ({ ...g, causeAlternatives: ['vocabulary', 'vocabulary'] })),
      }),
    ).toThrow(/duplicate items/);
    for (const group of report.groups ?? []) delete group.causeAlternatives;
    expect(consoleReport(report, { entities: [entity] })).toContain(
      'Either a different vocabulary or a stale snapshot',
    );
    expect(htmlReport(report, { entities: [entity] })).toContain('Uncertain value change');
  },
);
it('tracks uncertainty separately without rewarding ambiguous alternatives or changing planted truth', async () => {
  const c = generateCase(7, 96),
    before = structuredClone(c.truth),
    result = await evaluate([c]);
  expect(c.truth).toEqual(before);
  for (const category of ['stale_without_anchor', 'vocabulary_reused_codes', 'stale_status', 'vocabulary']) {
    const row = result.rows.find((r) => r.category === category)!;
    expect(row.uncertain).toBe(row.found);
  }
  expect(result.rows.find((r) => r.category === 'stale_without_anchor')?.correctlyLabelled).toBe(0);
  expect(result.rows.find((r) => r.category === 'stale_without_anchor')?.mislabelled).toBeGreaterThan(0);
  expect(result.rows.find((r) => r.category === 'case_only')?.uncertain).toBe(0);
  expect(
    result.groups
      .filter((g) => g.prediction.startsWith('value_mapping:'))
      .every((g) => g.uncertain && g.alternatives.length === 2),
  ).toBe(true);
});
