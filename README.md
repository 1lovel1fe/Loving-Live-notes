# Loving Live notes

Offline-first outliner (Logseq-achtig). Draait als installeerbare web-app via GitHub Pages en synchroniseert versleuteld via Supabase.

## Supabase eenmalig instellen (SQL editor)

```sql
create table if not exists public.notes(
  user_id uuid primary key references auth.users(id) on delete cascade,
  data text not null,
  iv text not null,
  rev bigint not null default 0,
  device text,
  updated_at timestamptz default now()
);
alter table public.notes enable row level security;
create policy "eigen notities lezen" on public.notes for select using (auth.uid() = user_id);
create policy "eigen notities toevoegen" on public.notes for insert with check (auth.uid() = user_id);
create policy "eigen notities wijzigen" on public.notes for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
grant usage on schema public to authenticated;
grant select, insert, update on public.notes to authenticated;
alter publication supabase_realtime add table public.notes;
```

Authentication → URL Configuration → Site URL: `https://notes.connecting-energy.nl/`

App: https://notes.connecting-energy.nl/

## Agenda (optioneel)

Afspraken uit een agenda (bijv. Proton Calendar) verschijnen onder de juiste dag.

1. Supabase → **Edge Functions** → **Deploy a new function** → **Via Editor**. Naam: `ical`. Plak de inhoud van `supabase/functions/ical/index.ts` en klik **Deploy**.
2. Zet bij de functie **Verify JWT** uit (de functie controleert zelf of je bent ingelogd).
3. In de app: ⋯ → **Agenda koppelen…** en plak de deellink van je agenda (Proton: Instellingen → Agenda's → Delen met iedereen → Link maken → Volledige weergave).

## Afbeeldingen (eenmalig, SQL editor)

Geplakte afbeeldingen worden verkleind, versleuteld en per stuk opgeslagen:

```sql
create table if not exists public.images(
  id text primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  data text not null,
  iv text not null,
  created_at timestamptz default now()
);
alter table public.images enable row level security;
create policy "eigen afbeeldingen lezen" on public.images for select using (auth.uid() = user_id);
create policy "eigen afbeeldingen toevoegen" on public.images for insert with check (auth.uid() = user_id);
create policy "eigen afbeeldingen wijzigen" on public.images for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "eigen afbeeldingen verwijderen" on public.images for delete using (auth.uid() = user_id);
grant select, insert, update, delete on public.images to authenticated;
```
