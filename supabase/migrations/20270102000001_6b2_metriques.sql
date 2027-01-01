-- 6b-2 : métriques par série (e1RM estimé, tonnage). Lecture seule, rejouable, aucune donnée saisie modifiée.

-- Exercices où l'athlète déplace surtout son propre corps : la charge saisie est un lest ou une assistance,
-- pas la charge déplacée. Ni e1RM ni tonnage ; suivi en répétitions.
alter table public.exercises add column if not exists bodyweight boolean not null default false;

update public.exercises set bodyweight = true
where organization_id is null and not bodyweight and name in (
  'Pull-up', 'Chin-up', 'Neutral-grip pull-up', 'Weighted pull-up', 'Assisted pull-up', 'Scapular pull-up', 'Muscle-up',
  'Parallel bar dip', 'Bench dip', 'Weighted dip', 'Assisted dip',
  'Push-up', 'Diamond push-up', 'Incline push-up', 'Pike push-up', 'Plyometric push-up', 'Scapular push-up',
  'Weighted push-up', 'Handstand push-up', 'Inverted row',
  'Nordic hamstring curl', 'Reverse Nordic curl',
  'L-sit', 'Toes to bar', 'Hanging knee raise', 'Hanging leg raise', 'Dragon flag'
);

-- security_invoker : la vue applique les règles d'accès (RLS) de la personne qui la lit.
-- Sans cette option, elle montrerait les séries de toutes les organisations.
create or replace view public.performed_set_metrics with (security_invoker = true) as
with lines as (
  select
    p.id as performed_set_id, p.organization_id, p.assignment_id, a.athlete_id, a.scheduled_on, p.performed_at,
    p.snapshot_exercise_id as line_id, p.set_index, p.load_kg, p.reps, p.rpe,
    case when l.line ->> 'exerciseId' ~ '^[0-9a-fA-F]{8}(-[0-9a-fA-F]{4}){3}-[0-9a-fA-F]{12}$'
      then (l.line ->> 'exerciseId')::uuid end as exercise_id,
    l.line -> 'prescription' ->> 'mode' as mode,
    l.line -> 'prescription' -> 'load' ->> 'type' as load_type,
    l.line ->> 'loadBasis' as snap_basis,
    l.line ->> 'unilateral' as snap_unilateral,
    l.block_kind
  from public.performed_sets p
  join public.assignments a on a.id = p.assignment_id
  cross join lateral (
    select b ->> 'kind' as block_kind, x as line
    from jsonb_path_query(a.snapshot, '$.blocks[*]') b
    cross join lateral jsonb_path_query(b, '$.lines[*]') x
    where x ->> 'id' = p.snapshot_exercise_id
    limit 1
  ) l
), resolved as (
  select
    l.*,
    -- Valeur figée à l'envoi, sinon celle de l'exercice (séances envoyées avant 6b-1).
    coalesce(l.snap_basis, e.load_basis) as load_basis,
    coalesce(l.snap_unilateral = 'true', e.unilateral) as unilateral,
    (l.load_type is not distinct from 'bodyweight' or coalesce(e.bodyweight, false)) as bodyweight,
    (l.mode in ('force', 'puissance') and l.block_kind <> 'warmup') as is_working
  from lines l
  left join public.exercises e on e.id = l.exercise_id
)
select
  performed_set_id, organization_id, assignment_id, athlete_id, scheduled_on, performed_at,
  line_id, set_index, exercise_id, block_kind, mode, load_kg, reps, rpe,
  load_basis, unilateral, bodyweight, is_working,
  -- Epley : charge × (1 + reps / 30). Force seulement : en puissance, la charge est volontairement loin du maximum.
  case when is_working and mode = 'force' and not bodyweight and load_kg > 0 and reps >= 1
    then round(load_kg * (1 + reps / 30.0), 2) end as e1rm_kg,
  case when is_working and mode = 'force' and not bodyweight and load_kg > 0 and reps >= 1
    then 'epley' end as e1rm_method,
  case when is_working and mode = 'force' and not bodyweight and load_kg > 0 and reps >= 1
    then reps > 10 end as e1rm_low_reliability,
  -- Base de saisie ou caractère unilatéral inconnus : pas de tonnage, plutôt qu'une valeur supposée.
  case when is_working and not bodyweight and load_kg > 0
    then load_kg * reps
      * case load_basis when 'per_hand' then 2 when 'total' then 1 end
      * case unilateral when true then 2 when false then 1 end
  end as tonnage_kg
from resolved;

comment on view public.performed_set_metrics is 'Métriques calculées par série. e1rm_kg est une estimation (Epley).';

revoke all on public.performed_set_metrics from public, anon, authenticated;
grant select on public.performed_set_metrics to authenticated;
