import { guess } from './infer.js';

interface KeyColumn {
  field: string;
  sources: { name: string; values: unknown[] }[];
}

// These are sample observations, never a decision to use or discard a field.
export function rankKeys(columns: KeyColumn[]) {
  return columns
    .flatMap(({ field, sources }) => {
      const evidence = sources.map(({ name, values }) => {
        const present = values.filter((v) => v !== null && v !== undefined && String(v).trim() !== '');
        const keys = new Set(present.map((v) => String(v).trim()));
        const integer = present.every((v) => /^[+-]?\d+$/.test(String(v).trim()));
        const text = present.every((v) => typeof v === 'string');
        return { name, present: present.length, total: values.length, unique: keys.size, keys, integer, text };
      });
      if (!evidence.every((e) => e.total > 0 && e.present / e.total >= 0.95 && e.unique / e.present >= 0.95)) return [];
      const idLike = /(?:^|_)(?:id|identifier|key|uuid|guid|number|no)$/.test(field);
      const types = sources.map((s) => guess(field, s.values).type);
      const volatile =
        types.some((type) => ['money', 'date', 'datetime'].includes(type)) ||
        (!idLike && /(?:^|_)(?:amount|price|payout|balance|cost|cents|date|day|time|timestamp)(?:_|$)/.test(field));
      const shape = evidence.every((e) => e.integer)
        ? 'integer-shaped'
        : evidence.every((e) => e.text)
          ? 'text-shaped'
          : 'mixed/non-integer shape';
      const reference = evidence[0]!.keys;
      const overlap = Math.min(
        ...evidence
          .slice(1)
          .map((e) => [...reference].filter((key) => e.keys.has(key)).length / Math.max(reference.size, e.keys.size)),
      );
      const unlikely = volatile || shape === 'mixed/non-integer shape';
      return [
        {
          field,
          evidence,
          idLike,
          overlap,
          shape,
          unlikely,
          reason: volatile
            ? 'amount/date/time-like values can change or be coincidentally unique'
            : 'mixed/non-integer values are weak identifier evidence',
        },
      ];
    })
    .sort(
      (a, b) =>
        Number(a.unlikely) - Number(b.unlikely) ||
        Number(b.idLike) - Number(a.idLike) ||
        b.overlap - a.overlap ||
        Number(b.shape === 'integer-shaped') - Number(a.shape === 'integer-shaped') ||
        a.field.localeCompare(b.field),
    );
}
