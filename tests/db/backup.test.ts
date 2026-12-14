import { backupText, parseBackup, restoreFromText } from '../../src/db/backup';
import { openDb, seedDefaults } from '../../src/db/db';
import { data, entry } from '../budget/fixture';

const sample = () => data('2026-12-17', [entry({ id: 'chai', amount: 4000, date: '2026-12-16', categoryId: 'coffee', note: 'Chai' })]);

test('export → parse round-trips the data', () => {
  const d = sample();
  const res = parseBackup(backupText(d, 1700000000000));
  expect(res.ok).toBe(true);
  if (res.ok) expect(res.data).toEqual(d);
});

test('Review Focus 5: foreign, broken or invalid files are rejected with a reason', () => {
  expect(parseBackup('{"app":"other"}')).toMatchObject({ ok: false });
  expect(parseBackup('not json')).toMatchObject({ ok: false });
  const bad = JSON.parse(backupText(sample(), 1));
  bad.entries[0].amount = 12.5;
  const r = parseBackup(JSON.stringify(bad));
  expect(r.ok).toBe(false);
  if (!r.ok) expect(r.reason).toMatch(/amount/i);
  const badDate = JSON.parse(backupText(sample(), 1));
  badDate.entries[0].date = '17/12/2026';
  expect(parseBackup(JSON.stringify(badDate)).ok).toBe(false);
});

test('Review Focus 5: a failed restore leaves existing data untouched; a good one replaces it', async () => {
  const db = await openDb('backup-test');
  await seedDefaults(db);
  await db.putEntry(entry({ id: 'keep', amount: 100, date: '2026-12-01' }));
  const before = await db.all();
  const fail = await restoreFromText(db, '{"app":"tally","version":1,"entries":[{"id":1}]}');
  expect(fail.ok).toBe(false);
  expect(await db.all()).toEqual(before);
  const ok = await restoreFromText(db, backupText(sample(), 1));
  expect(ok.ok).toBe(true);
  expect((await db.all()).entries.find((e) => e.id === 'chai')).toBeTruthy();
  expect((await db.all()).entries.find((e) => e.id === 'keep')).toBeUndefined();
});
