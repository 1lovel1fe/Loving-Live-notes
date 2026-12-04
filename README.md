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

Authentication → URL Configuration → Site URL: `https://1lovel1fe.github.io/Loving-Live-notes/`

App: https://1lovel1fe.github.io/Loving-Live-notes/
