-- Ejecuta este script completo en el SQL Editor de Supabase
-- Project → SQL Editor → New query → pega todo y haz clic en Run

create table if not exists public.tasks (
  id bigint primary key,
  section text not null check (section in ('mkt', 'areas', 'followup', 'meeting')),
  name text not null check (char_length(trim(name)) > 0),
  area text not null default 'MKT',
  status text not null check (status in ('priority', 'done', 'followup', 'pending', 'meeting')),
  note text not null default '',
  date date null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.set_tasks_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_tasks_updated_at on public.tasks;

create trigger trg_tasks_updated_at
before update on public.tasks
for each row
execute function public.set_tasks_updated_at();
