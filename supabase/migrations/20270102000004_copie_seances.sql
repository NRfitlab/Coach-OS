-- Copie complète de séances : blocs, exercices, prescriptions. Tout ou rien. Rejouable.
-- security invoker : chaque lecture et chaque écriture passent par les règles d'accès (RLS) de la personne connectée.
-- Une charge en % pointe une valeur de référence datée : la copie prend la plus récente de l'athlète de destination.
create or replace function public.copy_workouts(p_ids uuid[], p_athlete uuid, p_shift int)
returns table (copied int, missing_refs int)
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_org uuid; w public.workouts; b public.workout_blocks; x public.workout_exercises;
  v_w uuid; v_b uuid; v_ref uuid; v_path text[]; v_kind text; v_rx jsonb;
begin
  copied := 0; missing_refs := 0;
  select organization_id into v_org from public.athletes where id = p_athlete;
  if v_org is null then raise exception 'Athlète de destination introuvable ou accès refusé.'; end if;

  for w in select * from public.workouts where id = any (p_ids) order by scheduled_on, created_at loop
    if w.organization_id <> v_org then raise exception 'Copie impossible entre deux organisations.'; end if;
    v_w := gen_random_uuid();
    insert into public.workouts (id, organization_id, athlete_id, title, scheduled_on, quality, planned_minutes, notes, context, created_by, created_at)
    values (v_w, v_org, p_athlete, w.title, w.scheduled_on + p_shift, w.quality, w.planned_minutes, w.notes, w.context, auth.uid(), clock_timestamp());

    for b in select * from public.workout_blocks where workout_id = w.id order by position loop
      v_b := gen_random_uuid();
      insert into public.workout_blocks (id, organization_id, workout_id, position, kind, label, notes, params)
      values (v_b, v_org, v_w, b.position, b.kind, b.label, b.notes, b.params);

      for x in select * from public.workout_exercises where block_id = b.id order by position loop
        v_rx := x.prescription;
        v_path := case
          when v_rx #>> '{load,type}' = 'percent_reference' then '{load,referenceId}'::text[]
          when v_rx #>> '{intensity,unit}' = 'percent_mas' then '{intensity,referenceId}'::text[]
        end;
        if v_path is not null then
          v_kind := case when v_path[1] = 'load' then 'one_rm' else 'mas' end;
          select r.id into v_ref from public.athlete_references r
          where r.athlete_id = p_athlete and r.kind = v_kind
            and (v_kind = 'mas' or r.exercise_id = x.exercise_id)
          order by r.measured_on desc, r.created_at desc limit 1;
          if v_ref is not null then
            v_rx := jsonb_set(v_rx, v_path, to_jsonb(v_ref::text));
          else
            missing_refs := missing_refs + 1; -- le % est conservé ; l'écran signale la référence à créer
          end if;
        end if;
        insert into public.workout_exercises (organization_id, block_id, position, exercise_id, prescription, notes)
        values (v_org, v_b, x.position, x.exercise_id, v_rx, x.notes);
      end loop;
    end loop;
    copied := copied + 1;
  end loop;

  if copied <> cardinality(p_ids) then raise exception 'Copie annulée : une séance est introuvable ou inaccessible.'; end if;
  return next;
end $$;

revoke all on function public.copy_workouts(uuid[], uuid, int) from public, anon;
grant execute on function public.copy_workouts(uuid[], uuid, int) to authenticated;
