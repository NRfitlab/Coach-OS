-- Type de séance « Hyrox », et prochain bloc de l'athlète (affiché dans le rapport). Rejouable, aucune donnée modifiée.
alter table public.workouts drop constraint if exists workouts_quality_check;
alter table public.workouts add constraint workouts_quality_check
  check (quality is null or quality in
    ('strength','power','running','conditioning','hyrox','mobility','recovery','other'));

-- Droits inchangés : mêmes règles que le reste de la fiche (lecture selon l'accès, écriture par l'admin ou le coach responsable).
alter table public.athletes
  add column if not exists next_block_theme text,
  add column if not exists next_block_period text;
alter table public.athletes drop constraint if exists athletes_next_block_check;
alter table public.athletes add constraint athletes_next_block_check
  check (char_length(next_block_theme) <= 80 and char_length(next_block_period) <= 40);
