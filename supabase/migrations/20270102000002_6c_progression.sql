-- 6c : progression par exercice. Deux vues en lecture seule, rejouable, aucune donnée modifiée.
-- L'agrégation se fait ici et non dans le navigateur : l'API renvoie au plus 1000 lignes et tronque sans prévenir.
-- security_invoker sur chaque vue : les droits restent ceux de la personne qui lit.

-- Une ligne par exercice et par séance, séries de travail seulement.
create or replace view public.exercise_session_metrics with (security_invoker = true) as
select
  organization_id, athlete_id, exercise_id, assignment_id,
  min(performed_at) as performed_at,
  count(*)::int as working_sets,
  coalesce(sum(reps), 0)::int as total_reps,
  max(reps) as max_reps,
  max(load_kg) as max_load_kg,
  bool_or(bodyweight) as bodyweight,
  case when min(load_basis) = max(load_basis) then min(load_basis) end as load_basis,
  -- e1RM de séance = meilleur e1RM, avec la série dont il provient (à égalité : la plus courte).
  max(e1rm_kg) as e1rm_kg,
  (array_agg(load_kg order by e1rm_kg desc, reps) filter (where e1rm_kg is not null))[1] as e1rm_load_kg,
  (array_agg(reps order by e1rm_kg desc, reps) filter (where e1rm_kg is not null))[1] as e1rm_reps,
  (array_agg(e1rm_low_reliability order by e1rm_kg desc, reps) filter (where e1rm_kg is not null))[1] as e1rm_low_reliability,
  sum(tonnage_kg) as tonnage_kg,
  count(tonnage_kg)::int as tonnage_sets
from public.performed_set_metrics
where is_working and exercise_id is not null
group by organization_id, athlete_id, exercise_id, assignment_id;

-- Une ligne par exercice travaillé par l'athlète.
create or replace view public.athlete_exercise_summary with (security_invoker = true) as
select
  s.organization_id, s.athlete_id, s.exercise_id, e.name, e.name_fr,
  count(*)::int as sessions, max(s.performed_at) as last_performed_at
from public.exercise_session_metrics s
left join public.exercises e on e.id = s.exercise_id
group by s.organization_id, s.athlete_id, s.exercise_id, e.name, e.name_fr;

comment on view public.exercise_session_metrics is 'Bilan par exercice et par séance. e1rm_kg est une estimation (Epley).';

revoke all on public.exercise_session_metrics, public.athlete_exercise_summary from public, anon, authenticated;
grant select on public.exercise_session_metrics, public.athlete_exercise_summary to authenticated;
