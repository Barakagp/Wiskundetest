create table if not exists public.quiz_scores (
  id uuid primary key default gen_random_uuid(),
  nickname text not null
    check (
      nickname = btrim(nickname)
      and char_length(nickname) between 2 and 20
    ),
  score integer not null check (score between 0 and 10),
  test_type text not null default 'havo_vwo'
    check (test_type in ('havo_vwo', 'mavo_havo')),
  created_at timestamptz not null default now()
);

alter table public.quiz_scores
  add column if not exists test_type text not null default 'havo_vwo'
  check (test_type in ('havo_vwo', 'mavo_havo'));

alter table public.quiz_scores enable row level security;

drop policy if exists "Anyone can read quiz scores" on public.quiz_scores;
create policy "Anyone can read quiz scores"
  on public.quiz_scores for select
  to anon
  using (true);

drop policy if exists "Anyone can submit quiz scores" on public.quiz_scores;
create policy "Anyone can submit quiz scores"
  on public.quiz_scores for insert
  to anon
  with check (true);

create index if not exists quiz_scores_type_score_idx
  on public.quiz_scores (test_type, score desc, created_at asc);

grant select, insert on public.quiz_scores to anon;
