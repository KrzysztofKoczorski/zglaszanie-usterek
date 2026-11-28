export const statuses = ['Nowe', 'W realizacji', 'Zakończone'] as const;
export const priorities = ['Niski', 'Normalny', 'Wysoki'] as const;
export const employees = ['Anna Kowalska', 'Piotr Nowak', 'Marek Wiśniewski'] as const;

export type Status = (typeof statuses)[number];
export type Priority = (typeof priorities)[number];
export type IssueDraft = { title: string; description: string; location: string; priority: Priority };
export type Issue = IssueDraft & { id: string; status: Status; assignee: string; createdAt: string };
export type IssuePatch = Partial<Pick<Issue, 'status' | 'assignee'>>;
export type IssueFilter = 'Nierozwiązane' | 'Wszystkie' | Status;

export function filterIssues(issues: Issue[], filter: IssueFilter): Issue[] {
  if (filter === 'Wszystkie') return issues;
  if (filter === 'Nierozwiązane') return issues.filter(issue => issue.status !== 'Zakończone');
  return issues.filter(issue => issue.status === filter);
}

export const seedIssues: Issue[] = [
  { id: 'demo-3', title: 'Nie działa domofon', description: 'Domofon nie otwiera drzwi wejściowych.', location: 'Klatka A, wejście', priority: 'Normalny', status: 'Nowe', assignee: '', createdAt: '2026-11-25T09:00:00Z' },
  { id: 'demo-2', title: 'Awaria oświetlenia', description: 'Nie działa oświetlenie na drugim piętrze.', location: 'Klatka B, 2. piętro', priority: 'Wysoki', status: 'W realizacji', assignee: 'Piotr Nowak', createdAt: '2026-11-24T11:30:00Z' },
  { id: 'demo-1', title: 'Uszkodzona klamka', description: 'Klamka nie wraca do pozycji wyjściowej.', location: 'Drzwi do rowerowni', priority: 'Niski', status: 'Zakończone', assignee: 'Anna Kowalska', createdAt: '2026-11-23T08:15:00Z' },
];
