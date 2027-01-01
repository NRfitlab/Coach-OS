-- Contrôle de la migration 6f. À coller dans SQL Editor. Valeurs attendues calculées à la main.
-- Crée un exercice et deux séances d'essai, compare, puis annule tout.
drop table if exists pg_temp.controle;
create temp table controle (n int, cas text, attendu text, obtenu text, resultat text);

do $$
declare
  v_coach uuid; v_autre uuid; v_ath uuid; v_org uuid; v_ex uuid := gen_random_uuid();
  a1 uuid := gen_random_uuid(); a2 uuid := gen_random_uuid();
  out jsonb := '[]'; n int; t text; snap jsonb;
begin
  select id into v_coach from auth.users where email = 'coach.a@demo.test';
  select id into v_autre from auth.users where email = 'coach.b@demo.test';
  select id, organization_id into v_ath, v_org from public.athletes where coach_id = v_coach order by created_at limit 1;
  if v_ath is null or v_autre is null then raise exception 'Comptes démo coach.a / coach.b ou athlète de coach.a introuvables'; end if;

  begin
    insert into public.exercises (id, organization_id, name, primary_muscles, secondary_muscles) values (v_ex, v_org, 'Exercice de contrôle 6f', '{quadriceps}', '{glutes,adductors}');
    snap := jsonb_build_object('v', 1, 'blocks', jsonb_build_array(
      jsonb_build_object('id', 'b0', 'kind', 'warmup', 'lines', jsonb_build_array(
        jsonb_build_object('id', 'echauf', 'exerciseId', v_ex, 'loadBasis', 'total', 'unilateral', false, 'prescription', '{"mode":"force"}'::jsonb))),
      jsonb_build_object('id', 'b1', 'kind', 'straight', 'lines', jsonb_build_array(
        jsonb_build_object('id', 'lourd', 'exerciseId', v_ex, 'loadBasis', 'total', 'unilateral', false, 'prescription', '{"mode":"force"}'::jsonb),
        jsonb_build_object('id', 'saut', 'exerciseId', v_ex, 'loadBasis', 'total', 'unilateral', false, 'prescription', '{"mode":"puissance"}'::jsonb),
        jsonb_build_object('id', 'leger', 'exerciseId', v_ex, 'loadBasis', 'total', 'unilateral', false, 'prescription', '{"mode":"force"}'::jsonb)))));
    insert into public.assignments (id, organization_id, athlete_id, status, snapshot) values
      (a1, v_org, v_ath, 'completed', snap), (a2, v_org, v_ath, 'completed', snap);
    insert into public.performed_sets (organization_id, assignment_id, snapshot_exercise_id, set_index, load_kg, reps, performed_at) values
      (v_org, a1, 'echauf', 1, 200, 5, '2026-12-01 10:00+00'),
      (v_org, a1, 'lourd', 1, 100, 5, '2026-12-01 10:10+00'),
      (v_org, a1, 'lourd', 2, 105, 3, '2026-12-01 10:20+00'),
      (v_org, a1, 'lourd', 3, 110, 0, '2026-12-01 10:25+00'),
      (v_org, a1, 'saut', 1, 40, 3, '2026-12-01 10:26+00'),
      (v_org, a1, 'leger', 1, 90, 12, '2026-12-01 10:30+00'),
      (v_org, a1, 'leger', 2, null, 12, '2026-12-01 10:40+00'),
      (v_org, a2, 'leger', 1, 90, 12, '2026-12-08 10:00+00');

    perform set_config('request.jwt.claims', json_build_object('sub', v_coach, 'role', 'authenticated')::text, true);
    perform set_config('role', 'authenticated', true);

    select concat(working_sets, ' de travail, ', volume_sets, ' comptées') into t from public.exercise_session_metrics where assignment_id = a1;
    out := out || jsonb_build_object('cas', 'Puissance comptée ; échec et échauffement hors volume', 'attendu', '6 de travail, 5 comptées', 'obtenu', t);
    select concat(primary_muscles::text, ' ', secondary_muscles::text) into t from public.exercise_session_metrics where assignment_id = a1;
    out := out || jsonb_build_object('cas', 'Muscles de l''exercice', 'attendu', '{quadriceps} {glutes,adductors}', 'obtenu', t);
    select concat(ref_e1rm_kg::float8, ' / ', tonnage_kg::float8, ' / ', exercise_name) into t from public.exercise_session_metrics where assignment_id = a1;
    out := out || jsonb_build_object('cas', 'Colonnes de 6c et 6d inchangées', 'attendu', '116.67 / 2015 / Exercice de contrôle 6f', 'obtenu', t);

    perform set_config('request.jwt.claims', json_build_object('sub', v_autre, 'role', 'authenticated')::text, true);
    select (select count(*) from public.exercise_session_metrics where athlete_id = v_ath)
         + (select count(*) from public.athlete_exercise_summary where athlete_id = v_ath) into n;
    out := out || jsonb_build_object('cas', 'coach.b (autre organisation) ne voit rien', 'attendu', '0', 'obtenu', n::text);
    raise exception 'annulation volontaire' using errcode = 'P0099';
  exception when sqlstate 'P0099' then null; -- toutes les données d'essai sont annulées ici
  end;
  out := out || jsonb_build_object('cas', 'Visiteur sans compte : accès refusé', 'attendu', 'false', 'obtenu',
    (has_table_privilege('anon', 'public.exercise_session_metrics', 'select') or has_table_privilege('anon', 'public.athlete_exercise_summary', 'select'))::text);
  select (select count(*) from public.assignments where id in (a1, a2)) + (select count(*) from public.exercises where id = v_ex) into n;
  out := out || jsonb_build_object('cas', 'Aucune donnée d''essai restante', 'attendu', '0', 'obtenu', n::text);

  insert into controle
  select o.ordinality, o.value ->> 'cas', o.value ->> 'attendu', o.value ->> 'obtenu',
    case when o.value ->> 'attendu' = o.value ->> 'obtenu' then 'OK' else 'ECHEC' end
  from jsonb_array_elements(out) with ordinality o;
end $$;

select * from controle order by n;
