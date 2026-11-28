import { randomUUID } from 'node:crypto';
import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { employees, priorities, statuses, seedIssues, type Issue, type IssueDraft, type IssuePatch, type Priority, type Status } from './issues.ts';

export class InputError extends Error {}

function object(input: unknown): Record<string, unknown> {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new InputError('Nieprawidłowe dane.');
  return input as Record<string, unknown>;
}

function required(value: unknown, label: string, max: number): string {
  if (typeof value !== 'string' || !value.trim() || value.trim().length > max) {
    throw new InputError(`${label}: wymagane od 1 do ${max} znaków.`);
  }
  return value.trim();
}

export function validateDraft(input: unknown): IssueDraft {
  const data = object(input);
  if (!priorities.includes(data.priority as Priority)) throw new InputError('Wybierz prawidłowy priorytet.');
  return {
    title: required(data.title, 'Tytuł', 100),
    description: required(data.description, 'Opis', 1000),
    location: required(data.location, 'Lokalizacja', 120),
    priority: data.priority as Priority,
  };
}

export function validatePatch(input: unknown): IssuePatch {
  const data = object(input);
  const patch: IssuePatch = {};
  if ('status' in data) {
    if (!statuses.includes(data.status as Status)) throw new InputError('Nieprawidłowy status.');
    patch.status = data.status as Status;
  }
  if ('assignee' in data) {
    if (typeof data.assignee !== 'string' || (data.assignee !== '' && !employees.some(name => name === data.assignee))) {
      throw new InputError('Nieprawidłowy pracownik.');
    }
    patch.assignee = data.assignee;
  }
  if (!Object.keys(patch).length) throw new InputError('Nie podano zmian.');
  return patch;
}

// A single Node.js process, one persistent JSON file. Synchronous mutations avoid
// overlapping read-modify-write operations within that process.
export function createStore(file = process.env.ISSUES_FILE || join(process.cwd(), '.data', 'issues.json')) {
  function write(issues: Issue[]) {
    mkdirSync(dirname(file), { recursive: true });
    const temporary = `${file}.tmp`;
    writeFileSync(temporary, JSON.stringify(issues, null, 2), 'utf8');
    renameSync(temporary, file);
  }

  function list(): Issue[] {
    try {
      return JSON.parse(readFileSync(file, 'utf8')) as Issue[];
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
      write(seedIssues);
      return seedIssues.map(issue => ({ ...issue }));
    }
  }

  function add(input: unknown): Issue {
    const draft = validateDraft(input);
    const issue: Issue = { ...draft, id: randomUUID(), status: 'Nowe', assignee: '', createdAt: new Date().toISOString() };
    write([issue, ...list()]);
    return issue;
  }

  function update(id: string, input: unknown): Issue | null {
    const patch = validatePatch(input);
    const issues = list();
    const index = issues.findIndex(issue => issue.id === id);
    if (index === -1) return null;
    const updated = { ...issues[index], ...patch };
    issues[index] = updated;
    write(issues);
    return updated;
  }

  return { list, add, update };
}
