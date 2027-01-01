-- Contrôle de la copie de séances. À coller dans SQL Editor.
-- Crée deux athlètes et une séance d'essai, compare, puis annule tout.
drop table if exists pg_temp.controle;
create temp table controle (n int, cas text, attendu text, obtenu text, resultat text);

do $$
declare
  v_coach uuid; v_autre uuid; v_org uuid; v_ex uuid; a uuid := gen_random_uuid(); b uuid := gen_random_uuid();
  w uuid := gen_random_uuid(); bl uuid := gen_random_uuid(); r_old uuid := gen_random_uuid(); r_new uuid := gen_random_uuid(); vma uuid := gen_random_uuid();
  out jsonb := '[]'; n int; t text;
begin
  select id into v_coach from auth.users where email = 'coach.a@demo.test';
  select id into v_autre from auth.users where email = 'coach.b@demo.test';
  select organization_id into v_org from public.athletes where coach_id = v_coach limit 1;
  select id into v_ex from public.exercises where organization_id is null and name = 'Back squat';
  if v_org is null or v_autre is null or v_ex is null then raise exception 'Comptes démo ou exercice Back squat introuvables'; end if;

  begin
    insert into public.athletes (id, organization_id, coach_id, full_name) values (a, v_org, v_coach, 'Contrôle A'), (b, v_org, v_coach, 'Contrôle B');
    insert into public.athlete_references (id, organization_id, athlete_id, kind, exercise_id, value, unit, measured_on, method) values
      (r_old, v_org, a, 'one_rm', v_ex, 100, 'kg', '2026-01-01', 'direct_test'), (r_new, v_org, a, 'one_rm', v_ex, 110, 'kg', '2026-06-01', 'direct_test'),
      (vma, v_org, b, 'mas', null, 16, 'km/h', '2026-06-01', 'direct_test');
    insert into public.workouts (id, organization_id, athlete_id, title, scheduled_on, created_by) values (w, v_org, a, 'Séance contrôle', '2026-12-07', v_coach);
    insert into public.workout_blocks (id, organization_id, workout_id, position, kind, params) values
      (bl, v_org, w, 1, 'straight', '{"rounds":3}'), (gen_random_uuid(), v_org, w, 2, 'cooldown', '{}');
    insert into public.workout_exercises (organization_id, block_id, position, exercise_id, prescription) values
      (v_org, bl, 1, v_ex, jsonb_build_object('mode', 'force', 'sets', 3, 'reps', 5, 'load', jsonb_build_object('type', 'percent_reference', 'value', 80, 'referenceId', r_old))),
      (v_org, bl, 2, v_ex, jsonb_build_object('mode', 'course', 'intensity', jsonb_build_object('unit', 'percent_mas', 'value', 90, 'referenceId', gen_random_uuid()))),
      (v_org, bl, 3, v_ex, '{"mode":"force","sets":3,"reps":8,"load":{"type":"kg","value":60}}');

    perform set_config('request.jwt.claims', json_build_object('sub', v_coach, 'role', 'authenticated')::text, true);
    perform set_config('role', 'authenticated', true);

    select concat(copied, ' copiée, ', missing_refs, ' sans référence') into t from public.copy_workouts(array[w], a, 7);
    out := out || jsonb_build_object('cas', 'Même athlète, semaine suivante (pas de VMA)', 'attendu', '1 copiée, 1 sans référence', 'obtenu', t);
    select concat(x.title, ' / ', x.scheduled_on, ' / ', count(distinct k.id), ' blocs / ', count(e.id), ' lignes / ', max(k.params ->> 'rounds'), ' tours') into t
      from public.workouts x join public.workout_blocks k on k.workout_id = x.id left join public.workout_exercises e on e.block_id = k.id
      where x.athlete_id = a and x.id <> w group by x.id;
    out := out || jsonb_build_object('cas', 'Contenu recopié', 'attendu', 'Séance contrôle / 2026-12-14 / 2 blocs / 3 lignes / 3 tours', 'obtenu', t);
    select case when e.prescription #>> '{load,referenceId}' = r_new::text then '80 % de la référence récente' else 'ancienne référence' end into t
      from public.workout_exercises e join public.workout_blocks k on k.id = e.block_id join public.workouts x on x.id = k.workout_id
      where x.athlete_id = a and x.id <> w and e.position = 1;
    out := out || jsonb_build_object('cas', 'Charge en % : dernier 1RM', 'attendu', '80 % de la référence récente', 'obtenu', t);
    select e.prescription #>> '{load,referenceId}' into t from public.workout_exercises e where e.block_id = bl and e.position = 1;
    out := out || jsonb_build_object('cas', 'Séance d''origine intacte', 'attendu', r_old::text, 'obtenu', t);

    select concat(copied, ' copiée, ', missing_refs, ' sans référence') into t from public.copy_workouts(array[w], b, 0);
    out := out || jsonb_build_object('cas', 'Autre athlète (VMA connue, pas de 1RM)', 'attendu', '1 copiée, 1 sans référence', 'obtenu', t);
    select e.prescription #>> '{intensity,referenceId}' into t from public.workout_exercises e join public.workout_blocks k on k.id = e.block_id join public.workouts x on x.id = k.workout_id where x.athlete_id = b and e.position = 2;
    out := out || jsonb_build_object('cas', 'Autre athlète : sa propre VMA', 'attendu', vma::text, 'obtenu', t);

    begin perform public.copy_workouts(array[w, gen_random_uuid()], a, 14); t := 'acceptée'; exception when raise_exception then t := 'refusée'; end;
    select count(*) into n from public.workouts where athlete_id = a and scheduled_on = '2026-12-21';
    out := out || jsonb_build_object('cas', 'Une séance introuvable : rien n''est copié', 'attendu', 'refusée, 0 séance', 'obtenu', t || ', ' || n || ' séance');

    perform set_config('request.jwt.claims', json_build_object('sub', v_autre, 'role', 'authenticated')::text, true);
    begin perform public.copy_workouts(array[w], a, 21); t := 'acceptée'; exception when others then t := 'refusée'; end;
    out := out || jsonb_build_object('cas', 'coach.b (autre organisation)', 'attendu', 'refusée', 'obtenu', t);
    raise exception 'annulation volontaire' using errcode = 'P0099';
  exception when sqlstate 'P0099' then null; -- toutes les données d'essai sont annulées ici
  end;
  out := out || jsonb_build_object('cas', 'Visiteur sans compte : accès refusé', 'attendu', 'false', 'obtenu', has_function_privilege('anon', 'public.copy_workouts(uuid[],uuid,int)', 'execute')::text);
  select count(*) into n from public.athletes where id in (a, b);
  out := out || jsonb_build_object('cas', 'Aucune donnée d''essai restante', 'attendu', '0', 'obtenu', n::text);

  insert into controle
  select o.ordinality, o.value ->> 'cas', o.value ->> 'attendu', o.value ->> 'obtenu',
    case when o.value ->> 'attendu' = o.value ->> 'obtenu' then 'OK' else 'ECHEC' end
  from jsonb_array_elements(out) with ordinality o;
end $$;

select * from controle order by n;
