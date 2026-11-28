import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createStore, InputError } from '../lib/store.ts';
import { filterIssues } from '../lib/issues.ts';

const draft = { title: ' Awaria komputera ', description: 'Brak obrazu', location: 'Biuro', priority: 'Wysoki' };

test('dodawanie, przypisanie, zmiana statusu i trwałość danych', () => {
  const directory = mkdtempSync(join(tmpdir(), 'issues-'));
  try {
    const file = join(directory, 'issues.json');
    const store = createStore(file);
    const initial = store.list();
    const issue = store.add(draft);
    assert.equal(issue.title, 'Awaria komputera');
    assert.equal(issue.status, 'Nowe');
    assert.equal(store.list().length, initial.length + 1);
    assert.equal(store.update(issue.id, { assignee: 'Anna Kowalska' })?.assignee, 'Anna Kowalska');
    assert.equal(store.update(issue.id, { status: 'W realizacji' })?.status, 'W realizacji');
    assert.equal(store.update(issue.id, { status: 'Zakończone' })?.status, 'Zakończone');
    const restarted = createStore(file).list();
    assert.equal(restarted.find(item => item.id === issue.id)?.assignee, 'Anna Kowalska');
    assert.equal(restarted.find(item => item.id === issue.id)?.status, 'Zakończone');
    assert.equal(filterIssues(restarted, 'Nierozwiązane').some(item => item.id === issue.id), false);
    assert.equal(filterIssues(restarted, 'Zakończone').some(item => item.id === issue.id), true);
    assert.equal(filterIssues(restarted, 'Wszystkie').length, restarted.length);
    assert.equal(store.update('missing', { status: 'Nowe' }), null);
  } finally { rmSync(directory, { recursive: true, force: true }); }
});

test('odrzucanie niepoprawnych danych i zachowanie istniejących zgłoszeń', () => {
  const directory = mkdtempSync(join(tmpdir(), 'issues-'));
  try {
    const store = createStore(join(directory, 'issues.json'));
    const initial = store.list();
    assert.throws(() => store.add({ ...draft, title: ' ' }), InputError);
    assert.throws(() => store.add({ ...draft, priority: 'Nieznany' }), InputError);
    assert.throws(() => store.update(initial[0].id, { status: 'Nieznany' }), InputError);
    assert.throws(() => store.update(initial[0].id, { assignee: 'Nieznany' }), InputError);
    assert.throws(() => store.update(initial[0].id, {}), InputError);
    assert.deepEqual(store.list(), initial);
  } finally { rmSync(directory, { recursive: true, force: true }); }
});
