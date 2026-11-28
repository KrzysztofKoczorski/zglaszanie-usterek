import { NextResponse } from 'next/server';
import { createStore, InputError } from '../../../lib/store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
const store = createStore();

function failure(error: unknown) {
  if (error instanceof InputError || error instanceof SyntaxError) {
    return NextResponse.json({ error: error instanceof InputError ? error.message : 'Nieprawidłowy format danych.' }, { status: 400 });
  }
  console.error(error);
  return NextResponse.json({ error: 'Nie udało się zapisać lub odczytać zgłoszeń.' }, { status: 500 });
}

export function GET() {
  try { return NextResponse.json(store.list()); }
  catch (error) { return failure(error); }
}

export async function POST(request: Request) {
  try { return NextResponse.json(store.add(await request.json()), { status: 201 }); }
  catch (error) { return failure(error); }
}

export async function PATCH(request: Request) {
  try {
    const data: unknown = await request.json();
    if (!data || typeof data !== 'object' || !('id' in data) || typeof data.id !== 'string') {
      throw new InputError('Brak identyfikatora zgłoszenia.');
    }
    const issue = store.update(data.id, data);
    return issue ? NextResponse.json(issue) : NextResponse.json({ error: 'Nie znaleziono zgłoszenia.' }, { status: 404 });
  } catch (error) { return failure(error); }
}
