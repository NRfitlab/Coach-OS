-- 6b-1 : base de saisie de la charge par exercice.
-- total    : la charge saisie est la charge totale déplacée (barre, machine, un seul haltère ou kettlebell).
-- per_hand : la charge saisie est celle d'un haltère, l'athlète en tient deux (tonnage ×2).
-- Valeur par défaut de l'exercice ; le coach peut la changer ligne par ligne dans le builder.
-- Rejouable.

alter table public.exercises
  add column if not exists load_basis text not null default 'total';

alter table public.exercises drop constraint if exists exercises_load_basis_check;
alter table public.exercises add constraint exercises_load_basis_check
  check (load_basis in ('total', 'per_hand'));

-- Exercices communs habituellement réalisés avec deux charges (liste validée le 29/12/2026).
update public.exercises
set load_basis = 'per_hand'
where organization_id is null
  and name_fr in (
    'Arnold press',
    'Curl haltères',
    'Curl marteau',
    'Développé couché aux haltères',
    'Développé incliné aux haltères',
    'Développé épaules assis aux haltères',
    'Devil press',
    'Élévation latérale',
    'Élévations Y-T-W',
    'Oiseau (élévation arrière)',
    'Squat aux haltères, bras le long du corps',
    'Squat avant aux haltères',
    'Squat avant à deux kettlebells',
    'Marche du fermier',
    'Squat bulgare',
    'Fente arrière',
    'Fente latérale',
    'Fente marchée',
    'Fente révérence',
    'Fente statique (split squat)',
    'Montée sur box'
  );
