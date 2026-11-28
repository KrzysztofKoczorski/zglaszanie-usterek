'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { Glyph, StatusTag, PriorityTag } from './IssueVisuals';
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Paper, Skeleton, TextField } from '@mui/material';
import { employees, priorities, statuses, filterIssues, type Issue, type IssueDraft, type IssueFilter, type IssuePatch, type Priority, type Status } from '../lib/issues';

const emptyDraft: IssueDraft = { title: '', description: '', location: '', priority: 'Normalny' };
const filters: IssueFilter[] = ['Nierozwiązane', 'Wszystkie', ...statuses];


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
    <div className="min-h-screen">
      <header className="border-b border-slate-200/80 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-8">
          <Link href="/mieszkaniec" className="flex items-center gap-3" aria-label="Wspólnota – panel mieszkańca">
            <span className="grid size-11 place-items-center rounded-2xl bg-teal-700 text-white shadow-sm"><Glyph name="building" size={25} /></span>
            <div><p className="text-[17px] font-bold leading-tight tracking-tight">Wspólnota<span className="text-teal-700">.</span></p><p className="mt-1 text-[11px] font-medium text-slate-500">Rejestr usterek</p></div>
          </Link>
          <nav aria-label="Wybór panelu" className="flex w-full gap-1 rounded-xl bg-slate-100 p-1 sm:w-auto">
            <Link href="/mieszkaniec" aria-current={!isManager ? 'page' : undefined} className={`nav-link ${!isManager ? 'nav-active' : ''}`}><Glyph name="home" /> Mieszkaniec</Link>
            <Link href="/zarzadca" aria-current={isManager ? 'page' : undefined} className={`nav-link ${isManager ? 'nav-active' : ''}`}><Glyph name="shield" /> Zarządca</Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-10 pt-6 sm:px-8 sm:pt-9">
        <section className={`hero relative isolate overflow-hidden rounded-3xl px-6 py-8 text-white sm:px-10 sm:py-11 ${isManager ? 'hero-manager' : ''}`}>
          <div className="hero-pattern pointer-events-none absolute inset-0 -z-10" aria-hidden="true" />
          <div className="relative flex flex-wrap items-center justify-between gap-7">
            <div className="max-w-xl">
              <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-medium text-white"><Glyph name={isManager ? 'shield' : 'home'} size={15} /> {isManager ? 'Strefa zarządcy' : 'Strefa mieszkańca'}</p>
              <h1 className="text-3xl font-bold leading-tight tracking-tight sm:text-[40px]">{isManager ? 'Panel zarządcy' : 'Dbajmy o naszą wspólnotę.'}</h1>
              <p className="mt-3 max-w-md text-sm leading-6 text-slate-200 sm:text-base">{isManager ? 'Zarządzaj zgłoszeniami mieszkańców, przydzielaj wykonawców i monitoruj postęp napraw.' : 'Zauważyłeś usterkę? Zgłoś ją w kilka chwil i sprawdzaj, na jakim etapie jest naprawa.'}</p>
            </div>
            {!isManager && <Button variant="contained" size="large" startIcon={<Glyph name="plus" size={20} />} disabled={disabled} className="min-h-12 bg-white px-5 text-teal-800 hover:bg-teal-50 disabled:bg-white/20 disabled:text-white/70" onClick={() => { setDraft(emptyDraft); setFormError(''); setOpen(true); }}>Nowe zgłoszenie</Button>}
            {isManager && <div className="hidden rounded-3xl border border-white/20 bg-white/10 p-6 text-white/90 sm:grid sm:place-items-center" aria-hidden="true"><Glyph name="clipboard" size={58} /></div>}
          </div>
        </section>

        <section className="mt-9" aria-labelledby="issues-heading">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-teal-700">Rejestr wspólnoty</p>
              <h2 id="issues-heading" className="mt-1 text-2xl font-bold tracking-tight text-slate-900">{isManager ? 'Zarządzanie zgłoszeniami' : 'Zgłoszenia mieszkańców'}</h2>
              <p className="mt-1 text-sm leading-6 text-slate-500">{isManager ? 'Zmień status lub przydziel osobę odpowiedzialną.' : 'Sprawdź aktualne informacje o usterkach w budynku.'}</p>
            </div>
            <Button variant="outlined" startIcon={<Glyph name="refresh" />} disabled={loading || busy} onClick={() => void load()}>Odśwież</Button>
          </div>
          {error && <Alert severity="error" className="mb-4" onClose={() => setError('')}>{error}</Alert>}
          {success && <Alert severity="success" className="mb-4" onClose={() => setSuccess('')}>{success}</Alert>}

          <Paper variant="outlined" className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl p-3 sm:p-4">
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filtr statusu">
              {filters.map(item => <button key={item} type="button" aria-pressed={filter === item} onClick={() => setFilter(item)} className={`filter-button ${filter === item ? 'filter-active' : ''}`}>{item}</button>)}
            </div>
            {!loading && !loadFailed && <p className="px-2 text-xs font-medium text-slate-500">{visibleIssues.length} z {issues.length} zgłoszeń</p>}
          </Paper>

          {loading ? <div role="status" aria-label="Ładowanie zgłoszeń" className="grid gap-4 sm:grid-cols-2">{[0, 1, 2].map(item => <Paper key={item} variant="outlined" className="rounded-2xl p-6"><Skeleton width="40%" height={27} /><Skeleton width="85%" height={34} /><Skeleton width="100%" /><Skeleton width="65%" /></Paper>)}</div>
            : loadFailed ? <Paper variant="outlined" className="rounded-2xl p-10 text-center"><p className="font-semibold">Nie udało się pobrać zgłoszeń.</p><Button className="mt-3" onClick={() => void load()}>Spróbuj ponownie</Button></Paper>
            : visibleIssues.length === 0 ? <Paper variant="outlined" className="flex flex-col items-center rounded-2xl border-dashed p-10 text-center sm:p-14"><span className="mb-4 grid size-14 place-items-center rounded-2xl bg-teal-50 text-teal-700"><Glyph name="clipboard" size={28} /></span><h3 className="font-bold text-slate-900">Brak zgłoszeń</h3><p className="mt-2 text-sm text-slate-500">Nie ma zgłoszeń dla wybranego statusu.</p><Button className="mt-4" onClick={() => setFilter('Wszystkie')}>Pokaż wszystkie</Button></Paper>
            : <ul className={`grid gap-4 ${isManager ? '' : 'sm:grid-cols-2'}`}>
                {visibleIssues.map(issue => (
                  <li key={issue.id} className="min-w-0">
                    <Paper component="article" variant="outlined" className={`issue-card h-full overflow-hidden rounded-2xl ${isManager ? 'md:grid md:grid-cols-[minmax(0,1fr)_340px]' : 'flex flex-col'}`}>
                      <div className="flex min-w-0 flex-col p-5 sm:p-6">
                        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                          <StatusTag status={issue.status} />
                          <PriorityTag priority={issue.priority} />
                        </div>
                        <h3 className="break-words text-lg font-bold leading-snug text-slate-900">{issue.title}</h3>
                        <p className="mb-5 mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-slate-600">{issue.description}</p>
                        <div className="mt-auto flex flex-wrap gap-x-5 gap-y-2 border-t border-slate-100 pt-4 text-xs font-medium text-slate-600">
                          <span className="flex min-w-0 items-center gap-1.5"><Glyph name="pin" /><span className="break-words">{issue.location}</span></span>
                          <span className="flex items-center gap-1.5"><Glyph name="calendar" />{new Date(issue.createdAt).toLocaleDateString('pl-PL')}</span>
                        </div>
                      </div>
                      {isManager && <div className="flex flex-col justify-center gap-3 border-t border-slate-200 bg-slate-50/80 p-5 md:border-l md:border-t-0 sm:p-6">
                        <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500"><Glyph name="settings" /> Obsługa zgłoszenia</p>
                        <TextField select fullWidth size="small" label="Status" value={issue.status} disabled={disabled} onChange={event => void update(issue.id, { status: event.target.value as Status })} className="bg-white">
                          {statuses.map(status => <MenuItem key={status} value={status}>{status}</MenuItem>)}
                        </TextField>
                        <TextField select fullWidth size="small" label="Wykonawca" value={issue.assignee} disabled={disabled} onChange={event => void update(issue.id, { assignee: event.target.value })} className="bg-white">
                          <MenuItem value="">Nieprzypisane</MenuItem>
                          {employees.map(employee => <MenuItem key={employee} value={employee}>{employee}</MenuItem>)}
                        </TextField>
                      </div>}
                    </Paper>
                  </li>
                ))}
              </ul>}
        </section>

        <footer className="mt-10 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 py-5 text-xs text-slate-500">
          <span className="flex items-center gap-2"><Glyph name="building" /> Wspólnota · Rejestr usterek</span>
          <span>Wersja demonstracyjna · {isManager ? 'przykładowi wykonawcy' : 'wspólna lista zgłoszeń'}</span>
        </footer>
      </main>

      {!isManager && <Dialog open={open} onClose={() => { if (!busy) setOpen(false); }} fullWidth maxWidth="sm">
        <form onSubmit={submit}>
          <DialogTitle className="flex items-start gap-3 px-6 pb-3 pt-6 sm:px-8">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-teal-50 text-teal-700"><Glyph name="plus" size={24} /></span>
            <span><span className="block text-xl font-bold tracking-tight">Nowe zgłoszenie</span><span className="mt-1 block text-sm font-normal text-slate-500">Pomóż nam zadbać o wspólną przestrzeń.</span></span>
          </DialogTitle>
          <DialogContent className="flex flex-col gap-5 px-6 pb-5 pt-4 sm:px-8">
            {formError && <Alert severity="error">{formError}</Alert>}
            <TextField autoFocus required fullWidth label="Tytuł" placeholder="np. Nie działa winda" value={draft.title} onChange={event => setDraft({ ...draft, title: event.target.value })} slotProps={{ htmlInput: { maxLength: 100 } }} />
            <TextField required fullWidth multiline minRows={3} label="Opis" placeholder="Opisz, na czym polega problem" value={draft.description} onChange={event => setDraft({ ...draft, description: event.target.value })} slotProps={{ htmlInput: { maxLength: 1000 } }} />
            <TextField required fullWidth label="Lokalizacja" placeholder="np. klatka B, 2. piętro" value={draft.location} onChange={event => setDraft({ ...draft, location: event.target.value })} slotProps={{ htmlInput: { maxLength: 120 } }} />
            <TextField select required fullWidth label="Priorytet" value={draft.priority} onChange={event => setDraft({ ...draft, priority: event.target.value as Priority })}>
              {priorities.map(priority => <MenuItem key={priority} value={priority}>{priority}</MenuItem>)}
            </TextField>
          </DialogContent>
          <DialogActions className="gap-2 border-t border-slate-100 px-6 py-5 sm:px-8">
            <Button variant="outlined" disabled={busy} onClick={() => setOpen(false)}>Anuluj</Button>
            <Button variant="contained" type="submit" disabled={busy} startIcon={<Glyph name="plus" />}>{busy ? 'Zapisywanie…' : 'Dodaj zgłoszenie'}</Button>
          </DialogActions>
        </form>
      </Dialog>}
    </div>
  );
}
