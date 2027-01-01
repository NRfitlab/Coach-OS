-- Rapport de performance : famille de mouvement de l'exercice, et journal des séances réalisées.
-- Lecture seule, rejouable, aucune donnée modifiée. security_invoker : les droits restent ceux de la personne qui lit.

-- Une ligne par exercice et par séance, séries de travail seulement.
create or replace view public.exercise_session_metrics with (security_invoker = true) as
select
  m.organization_id, m.athlete_id, m.exercise_id, m.assignment_id,
  min(m.performed_at) as performed_at,
  count(*)::int as working_sets,
  coalesce(sum(m.reps), 0)::int as total_reps,
  max(m.reps) as max_reps,
  max(m.load_kg) as max_load_kg,
  bool_or(m.bodyweight) as bodyweight,
  case when min(m.load_basis) = max(m.load_basis) then min(m.load_basis) end as load_basis,
  -- e1RM de séance = meilleur e1RM, avec la série dont il provient (à égalité : la plus courte).
  max(m.e1rm_kg) as e1rm_kg,
  (array_agg(m.load_kg order by m.e1rm_kg desc, m.reps) filter (where m.e1rm_kg is not null))[1] as e1rm_load_kg,
  (array_agg(m.reps order by m.e1rm_kg desc, m.reps) filter (where m.e1rm_kg is not null))[1] as e1rm_reps,
  (array_agg(m.e1rm_low_reliability order by m.e1rm_kg desc, m.reps) filter (where m.e1rm_kg is not null))[1] as e1rm_low_reliability,
  sum(m.tonnage_kg) as tonnage_kg,
  count(m.tonnage_kg)::int as tonnage_sets,
  -- Ajouts 6d : meilleur e1RM des séries de 10 répétitions ou moins, seul utilisable comme référence.
  max(m.e1rm_kg) filter (where not m.e1rm_low_reliability) as ref_e1rm_kg,
  (array_agg(m.load_kg order by m.e1rm_kg desc, m.reps) filter (where not m.e1rm_low_reliability))[1] as ref_load_kg,
  (array_agg(m.reps order by m.e1rm_kg desc, m.reps) filter (where not m.e1rm_low_reliability))[1] as ref_reps,
  e.name as exercise_name, e.name_fr as exercise_name_fr, e.load_basis as exercise_load_basis,
  -- Séries comptées dans le volume par muscle : force et puissance, séries à 0 répétition exclues.
  count(*) filter (where coalesce(m.reps, 1) > 0)::int as volume_sets,
  e.primary_muscles, e.secondary_muscles,
  (select mv.slug from public.movements mv where mv.id = e.movement_id) as movement
from public.performed_set_metrics m
left join public.exercises e on e.id = m.exercise_id
where m.is_working and m.exercise_id is not null
group by m.organization_id, m.athlete_id, m.exercise_id, m.assignment_id, e.id;

-- Une ligne par séance réalisée : au moins une série saisie, ou séance terminée par l'athlète.
create or replace view public.athlete_session_log with (security_invoker = true) as
select
  a.organization_id, a.athlete_id, a.id as assignment_id,
  coalesce(p.first_set, a.completed_at) as performed_at,
  a.snapshot #>> '{workout,quality}' as quality,
  coalesce(w.working_sets, 0)::int as working_sets,
  coalesce(w.rated_sets, 0)::int as rated_sets
from public.assignments a
left join lateral (
  select min(s.performed_at) as first_set from public.performed_sets s where s.assignment_id = a.id
) p on true
left join lateral (
  select
    count(*) filter (where m.is_working) as working_sets,
    count(*) filter (where m.is_working and m.rpe is not null) as rated_sets
  from public.performed_set_metrics m where m.assignment_id = a.id
) w on true
where p.first_set is not null or a.completed_at is not null;

revoke all on public.athlete_session_log from public, anon, authenticated;
grant select on public.athlete_session_log to authenticated;
