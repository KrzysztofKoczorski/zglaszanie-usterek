'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { Alert, Button, Chip, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Paper, TextField } from '@mui/material';
import { employees, priorities, statuses, filterIssues, type Issue, type IssueDraft, type IssueFilter, type IssuePatch, type Priority, type Status } from '../lib/issues';

const emptyDraft: IssueDraft = { title: '', description: '', location: '', priority: 'Normalny' };
const filters: IssueFilter[] = ['Nierozwiązane', 'Wszystkie', ...statuses];
const statusColors = { Nowe: 'info', 'W realizacji': 'warning', 'Zakończone': 'success' } as const;
const priorityColors = { Niski: 'default', Normalny: 'info', Wysoki: 'error' } as const;

async function api<T>(method: 'GET' | 'POST' | 'PATCH', data?: unknown): Promise<T> {
  const response = await fetch('/api/issues', {
    method, cache: 'no-store',
    ...(data ? { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) } : {}),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || 'Wystąpił błąd.');
  return result as T;
}

function message(error: unknown) { return error instanceof Error ? error.message : 'Wystąpił błąd.'; }

export default function IssuesView({ role }: { role: 'resident' | 'manager' }) {
  const isManager = role === 'manager';
  const [issues, setIssues] = useState<Issue[]>([]);
  const [filter, setFilter] = useState<IssueFilter>(isManager ? 'Nierozwiązane' : 'Wszystkie');
  const [draft, setDraft] = useState<IssueDraft>(emptyDraft);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [formError, setFormError] = useState('');
  const [success, setSuccess] = useState('');

  async function load() {
    setLoading(true); setLoadFailed(false); setError('');
    try { setIssues(await api<Issue[]>('GET')); }
    catch (error) { setError(message(error)); setLoadFailed(true); }
    finally { setLoading(false); }
  }

  useEffect(() => { void load(); }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || isManager) return;
    setBusy(true); setFormError(''); setSuccess('');
    try {
      const issue = await api<Issue>('POST', draft);
      setIssues(previous => [issue, ...previous]);
      setFilter('Wszystkie'); setOpen(false); setDraft(emptyDraft);
      setSuccess('Zgłoszenie zostało dodane.');
    } catch (error) { setFormError(message(error)); }
    finally { setBusy(false); }
  }

  async function update(id: string, patch: IssuePatch) {
    if (busy || !isManager) return;
    setBusy(true); setError(''); setSuccess('');
    try {
      const issue = await api<Issue>('PATCH', { id, ...patch });
      setIssues(previous => previous.map(item => item.id === id ? issue : item));
      setSuccess('Zgłoszenie zostało zaktualizowane.');
    } catch (error) { setError(message(error)); }
    finally { setBusy(false); }
  }

  const visibleIssues = filterIssues(issues, filter);
  const disabled = loading || busy || loadFailed;

  return (
    <>
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-5 sm:px-8">
          <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-lg font-bold text-white" aria-hidden="true">U</div>
          <div><p className="text-base font-bold">Rejestr usterek</p><p className="text-xs text-slate-500">Wspólnota mieszkaniowa</p></div>
          </div>
          <nav aria-label="Wybór panelu" className="flex flex-wrap gap-2">
            <Link href="/mieszkaniec" aria-current={!isManager ? "page" : undefined} className={`rounded-lg px-4 py-2 text-sm font-medium ${!isManager ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100"}`}>Mieszkaniec</Link>
            <Link href="/zarzadca" aria-current={isManager ? "page" : undefined} className={`rounded-lg px-4 py-2 text-sm font-medium ${isManager ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100"}`}>Zarządca</Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-12">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{isManager ? "Panel zarządcy" : "Panel mieszkańca"}</h1>
            <p className="mt-2 text-sm text-slate-600">{isManager ? "Zarządzaj zgłoszeniami mieszkańców i przydzielaj naprawy." : "Zgłoś usterkę we wspólnocie i sprawdzaj status naprawy."}</p>
          </div>
          {!isManager && <Button variant="contained" disableElevation size="large" disabled={disabled} onClick={() => { setDraft(emptyDraft); setFormError(''); setOpen(true); }}>+ Nowe zgłoszenie</Button>}
        </div>
        {error && <Alert severity="error" className="mb-4" onClose={() => setError('')}>{error}</Alert>}
        {success && <Alert severity="success" className="mb-4" onClose={() => setSuccess('')}>{success}</Alert>}
        <Paper variant="outlined" className="overflow-hidden rounded-xl border-slate-200">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 p-5">
            <TextField select size="small" label="Filtr statusu" value={filter} onChange={event => setFilter(event.target.value as IssueFilter)} className="min-w-52">
              {filters.map(item => <MenuItem key={item} value={item}>{item}</MenuItem>)}
            </TextField>
            <Button variant="outlined" disabled={loading || busy} onClick={() => void load()}>Odśwież</Button>
          </div>
          {loading ? <div className="flex justify-center p-12" role="status" aria-label="Ładowanie zgłoszeń"><CircularProgress /></div>
            : loadFailed ? <p className="p-8 text-center text-slate-600">Nie udało się pobrać zgłoszeń. Użyj przycisku „Odśwież”.</p>
            : visibleIssues.length === 0 ? <p className="p-8 text-center text-slate-600">Brak zgłoszeń dla wybranego statusu.</p>
            : <ul className="divide-y divide-slate-200">
                {visibleIssues.map(issue => (
                  <li key={issue.id} className={`grid gap-5 p-5 ${isManager ? "md:grid-cols-[minmax(0,1fr)_340px] md:items-center" : ""}`}>
                    <div className="min-w-0">
                      <div className="mb-2 flex flex-wrap items-center gap-2">
                        <h2 className="break-words text-base font-semibold">{issue.title}</h2>
                        <Chip size="small" label={issue.status} color={statusColors[issue.status]} variant="outlined" />
                        <Chip size="small" label={`Priorytet: ${issue.priority}`} color={priorityColors[issue.priority]} variant="outlined" />
                      </div>
                      <p className="whitespace-pre-wrap break-words text-sm text-slate-700">{issue.description}</p>
                      <p className="mt-3 break-words text-xs text-slate-500">{issue.location} · {new Date(issue.createdAt).toLocaleDateString('pl-PL')}</p>
                    </div>
                    {isManager && <div className="grid gap-3 sm:grid-cols-2">
                      <TextField select fullWidth size="small" label="Status" value={issue.status} disabled={disabled} onChange={event => void update(issue.id, { status: event.target.value as Status })}>
                        {statuses.map(status => <MenuItem key={status} value={status}>{status}</MenuItem>)}
                      </TextField>
                      <TextField select fullWidth size="small" label="Wykonawca" value={issue.assignee} disabled={disabled} onChange={event => void update(issue.id, { assignee: event.target.value })}>
                        <MenuItem value="">Nieprzypisane</MenuItem>
                        {employees.map(employee => <MenuItem key={employee} value={employee}>{employee}</MenuItem>)}
                      </TextField>
                    </div>}
                  </li>
                ))}
              </ul>}
        </Paper>
        <p className="mt-5 text-xs text-slate-500">{isManager ? "Wersja demonstracyjna MVP · przykładowi wykonawcy" : "Wersja demonstracyjna MVP · wspólna lista zgłoszeń mieszkańców"}</p>
      </main>
      {!isManager && <Dialog open={open} onClose={() => { if (!busy) setOpen(false); }} fullWidth maxWidth="sm">
        <form onSubmit={submit}>
          <DialogTitle>Nowe zgłoszenie</DialogTitle>
          <DialogContent className="flex flex-col gap-4 pt-3">
            <p className="text-sm text-slate-600">Opisz usterkę i wskaż, gdzie występuje.</p>
            {formError && <Alert severity="error">{formError}</Alert>}
            <TextField autoFocus required fullWidth label="Tytuł" value={draft.title} onChange={event => setDraft({ ...draft, title: event.target.value })} slotProps={{ htmlInput: { maxLength: 100 } }} />
            <TextField required fullWidth multiline minRows={3} label="Opis" value={draft.description} onChange={event => setDraft({ ...draft, description: event.target.value })} slotProps={{ htmlInput: { maxLength: 1000 } }} />
            <TextField required fullWidth label="Lokalizacja" placeholder="np. klatka B, 2. piętro" value={draft.location} onChange={event => setDraft({ ...draft, location: event.target.value })} slotProps={{ htmlInput: { maxLength: 120 } }} />
            <TextField select required fullWidth label="Priorytet" value={draft.priority} onChange={event => setDraft({ ...draft, priority: event.target.value as Priority })}>
              {priorities.map(priority => <MenuItem key={priority} value={priority}>{priority}</MenuItem>)}
            </TextField>
          </DialogContent>
          <DialogActions className="px-6 pb-5">
            <Button disabled={busy} onClick={() => setOpen(false)}>Anuluj</Button>
            <Button variant="contained" disableElevation type="submit" disabled={busy}>{busy ? 'Zapisywanie…' : 'Dodaj zgłoszenie'}</Button>
          </DialogActions>
        </form>
      </Dialog>}
    </>
  );
}
