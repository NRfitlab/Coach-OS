-- Contrôle de la migration 6b-2. À coller dans SQL Editor. Valeurs attendues calculées à la main.
-- Crée une séance d'essai, compare, puis annule tout : il ne reste aucune donnée.
drop table if exists pg_temp.controle;
create temp table controle (n int, cas text, attendu text, obtenu text, resultat text);

do $$
declare
  v_coach uuid; v_autre uuid; v_ath uuid; v_org uuid; v_id uuid := gen_random_uuid();
  out jsonb := '[]'; r record; n int;
  ex jsonb;
begin
  select id into v_coach from auth.users where email = 'coach.a@demo.test';
  select id into v_autre from auth.users where email = 'coach.b@demo.test';
  select id, organization_id into v_ath, v_org from public.athletes where coach_id = v_coach order by created_at limit 1;
  if v_ath is null or v_autre is null then raise exception 'Comptes démo coach.a / coach.b ou athlète de coach.a introuvables'; end if;
  select jsonb_object_agg(name, id) into ex from public.exercises
    where organization_id is null and name in ('Back squat', 'Dumbbell bench press', 'Pull-up');
  if (select count(*) from jsonb_object_keys(ex)) <> 3 then raise exception 'Exercices de référence introuvables : %', ex; end if;

  begin
    insert into public.assignments (id, organization_id, athlete_id, scheduled_on, status, snapshot) values (v_id, v_org, v_ath, current_date, 'in_progress',
      jsonb_build_object('v', 1, 'blocks', jsonb_build_array(
        jsonb_build_object('id', 'b0', 'kind', 'warmup', 'lines', jsonb_build_array(
          jsonb_build_object('id', 'echauf', 'exerciseId', ex -> 'Back squat', 'loadBasis', 'total', 'unilateral', false, 'prescription', '{"mode":"force","load":{"type":"kg"}}'::jsonb))),
        jsonb_build_object('id', 'b1', 'kind', 'straight', 'lines', jsonb_build_array(
          jsonb_build_object('id', 'barre', 'exerciseId', ex -> 'Back squat', 'loadBasis', 'total', 'unilateral', false, 'prescription', '{"mode":"force","load":{"type":"kg"}}'::jsonb),
          jsonb_build_object('id', 'halteres', 'exerciseId', ex -> 'Dumbbell bench press', 'loadBasis', 'per_hand', 'unilateral', false, 'prescription', '{"mode":"force","load":{"type":"kg"}}'::jsonb),
          jsonb_build_object('id', 'halteres_uni', 'exerciseId', ex -> 'Back squat', 'loadBasis', 'per_hand', 'unilateral', true, 'prescription', '{"mode":"force","load":{"type":"kg"}}'::jsonb),
          jsonb_build_object('id', 'total_uni', 'exerciseId', ex -> 'Back squat', 'loadBasis', 'total', 'unilateral', true, 'prescription', '{"mode":"force","load":{"type":"kg"}}'::jsonb),
          jsonb_build_object('id', 'ancien', 'exerciseId', ex -> 'Dumbbell bench press', 'prescription', '{"mode":"force","load":{"type":"kg"}}'::jsonb),
          jsonb_build_object('id', 'traction', 'exerciseId', ex -> 'Pull-up', 'loadBasis', 'total', 'unilateral', false, 'prescription', '{"mode":"force","load":{"type":"kg"}}'::jsonb),
          jsonb_build_object('id', 'pdc', 'exerciseId', ex -> 'Back squat', 'loadBasis', 'total', 'unilateral', false, 'prescription', '{"mode":"force","load":{"type":"bodyweight"}}'::jsonb),
          jsonb_build_object('id', 'puissance', 'exerciseId', ex -> 'Back squat', 'loadBasis', 'total', 'unilateral', false, 'prescription', '{"mode":"puissance"}'::jsonb),
          jsonb_build_object('id', 'condi', 'exerciseId', ex -> 'Back squat', 'loadBasis', 'total', 'unilateral', false, 'prescription', '{"mode":"conditioning"}'::jsonb))))));
    insert into public.performed_sets (organization_id, assignment_id, snapshot_exercise_id, set_index, load_kg, reps)
    select v_org, v_id, x.* from (values
      ('echauf', 1, 60, 5), ('barre', 1, 100, 5), ('barre', 2, 80, 12), ('barre', 3, 100, 0), ('barre', 4, null, 5),
      ('halteres', 1, 30, 10), ('halteres_uni', 1, 20, 8), ('total_uni', 1, 24, 10), ('ancien', 1, 30, 10),
      ('traction', 1, 10, 5), ('pdc', 1, 10, 5), ('puissance', 1, 40, 3), ('condi', 1, 50, 20)) x(l, i, c, r);

    -- Lecture avec les droits réels de coach.a
    perform set_config('request.jwt.claims', json_build_object('sub', v_coach, 'role', 'authenticated')::text, true);
    perform set_config('role', 'authenticated', true);
    for r in
      select row_number() over () as k, t.cas, t.attendu,
        concat_ws(' / ', case when m.is_working then 'travail' else 'hors travail' end, 'e1RM ' || coalesce(m.e1rm_kg::float8::text, '-') || case when m.e1rm_low_reliability then ' (peu fiable)' else '' end, 'tonnage ' || coalesce(m.tonnage_kg::float8::text, '-')) as obtenu
      from (values
        ('Échauffement 60 × 5', 'echauf', 1, 'hors travail / e1RM - / tonnage -'),
        ('Barre 100 × 5', 'barre', 1, 'travail / e1RM 116.67 / tonnage 500'),
        ('Barre 80 × 12', 'barre', 2, 'travail / e1RM 112 (peu fiable) / tonnage 960'),
        ('Barre 100 × 0 (échec)', 'barre', 3, 'travail / e1RM - / tonnage 0'),
        ('Charge non saisie', 'barre', 4, 'travail / e1RM - / tonnage -'),
        ('2 haltères de 30 × 10', 'halteres', 1, 'travail / e1RM 40 / tonnage 600'),
        ('2 haltères de 20 × 8, unilatéral', 'halteres_uni', 1, 'travail / e1RM 25.33 / tonnage 640'),
        ('Charge totale 24 × 10, unilatéral', 'total_uni', 1, 'travail / e1RM 32 / tonnage 480'),
        ('Séance envoyée avant 6b-1 (30 × 10 par haltère)', 'ancien', 1, 'travail / e1RM 40 / tonnage 600'),
        ('Traction lestée de 10 kg', 'traction', 1, 'travail / e1RM - / tonnage -'),
        ('Prescrit au poids du corps', 'pdc', 1, 'travail / e1RM - / tonnage -'),
        ('Puissance 40 × 3', 'puissance', 1, 'travail / e1RM - / tonnage 120'),
        ('Conditioning 50 × 20', 'condi', 1, 'hors travail / e1RM - / tonnage -')
      ) t(cas, ligne, serie, attendu)
      left join public.performed_set_metrics m on m.assignment_id = v_id and m.line_id = t.ligne and m.set_index = t.serie
    loop
      out := out || jsonb_build_object('cas', r.cas, 'attendu', r.attendu, 'obtenu', r.obtenu);
    end loop;
    select count(*) into n from public.performed_set_metrics where assignment_id = v_id;
    out := out || jsonb_build_object('cas', 'coach.a voit ses 13 séries', 'attendu', '13', 'obtenu', n::text);

    perform set_config('request.jwt.claims', json_build_object('sub', v_autre, 'role', 'authenticated')::text, true);
    select count(*) into n from public.performed_set_metrics where assignment_id = v_id;
    out := out || jsonb_build_object('cas', 'coach.b (autre organisation) ne voit rien', 'attendu', '0', 'obtenu', n::text);

    raise exception 'annulation volontaire' using errcode = 'P0099';
  exception when sqlstate 'P0099' then null; -- toutes les données d'essai sont annulées ici
  end;
  out := out || jsonb_build_object('cas', 'Visiteur sans compte : accès refusé', 'attendu', 'false', 'obtenu', has_table_privilege('anon', 'public.performed_set_metrics', 'select')::text);
  select count(*) into n from public.assignments where id = v_id;
  out := out || jsonb_build_object('cas', 'Aucune donnée d''essai restante', 'attendu', '0', 'obtenu', n::text);

  insert into controle
  select o.ordinality, o.value ->> 'cas', o.value ->> 'attendu', o.value ->> 'obtenu',
    case when o.value ->> 'attendu' = o.value ->> 'obtenu' then 'OK' else 'ECHEC' end
  from jsonb_array_elements(out) with ordinality o;
end $$;

select * from controle order by n;
