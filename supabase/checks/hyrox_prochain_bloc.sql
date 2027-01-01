-- Contrôle de la migration « hyrox et prochain bloc ». À coller dans SQL Editor. Toutes les données d'essai sont annulées.
drop table if exists pg_temp.controle;
create temp table controle (n int, cas text, attendu text, obtenu text, resultat text);

do $$
declare
  v_coach uuid; v_autre uuid; v_org uuid; a uuid := gen_random_uuid(); out jsonb := '[]'; n int; t text;
begin
  select id into v_coach from auth.users where email = 'coach.a@demo.test';
  select id into v_autre from auth.users where email = 'coach.b@demo.test';
  select organization_id into v_org from public.athletes where coach_id = v_coach limit 1;
  if v_org is null or v_autre is null then raise exception 'Comptes démo coach.a / coach.b introuvables'; end if;
  begin
    insert into public.athletes (id, organization_id, coach_id, full_name) values (a, v_org, v_coach, 'Contrôle prochain bloc');
    perform set_config('request.jwt.claims', json_build_object('sub', v_coach, 'role', 'authenticated')::text, true);
    perform set_config('role', 'authenticated', true);

    begin insert into public.workouts (organization_id, athlete_id, title, quality, created_by) values (v_org, a, 'Essai', 'hyrox', v_coach); t := 'acceptée'; exception when check_violation then t := 'refusée'; end;
    out := out || jsonb_build_object('cas', 'Séance de type Hyrox', 'attendu', 'acceptée', 'obtenu', t);
    begin insert into public.workouts (organization_id, athlete_id, title, quality, created_by) values (v_org, a, 'Essai', 'inconnu', v_coach); t := 'acceptée'; exception when check_violation then t := 'refusée'; end;
    out := out || jsonb_build_object('cas', 'Type de séance inconnu', 'attendu', 'refusée', 'obtenu', t);
    update public.athletes set next_block_theme = 'Force', next_block_period = 'Janvier 2027' where id = a;
    select concat(next_block_theme, ' · ', next_block_period) into t from public.athletes where id = a;
    out := out || jsonb_build_object('cas', 'Prochain bloc enregistré par le coach', 'attendu', 'Force · Janvier 2027', 'obtenu', t);

    perform set_config('request.jwt.claims', json_build_object('sub', v_autre, 'role', 'authenticated')::text, true);
    update public.athletes set next_block_theme = 'Intrus' where id = a;
    get diagnostics n = row_count;
    out := out || jsonb_build_object('cas', 'coach.b (autre organisation) : aucune ligne modifiée', 'attendu', '0', 'obtenu', n::text);
    raise exception 'annulation volontaire' using errcode = 'P0099';
  exception when sqlstate 'P0099' then null;
  end;
  select count(*) into n from public.athletes where id = a;
  out := out || jsonb_build_object('cas', 'Aucune donnée d''essai restante', 'attendu', '0', 'obtenu', n::text);
  insert into controle
  select o.ordinality, o.value ->> 'cas', o.value ->> 'attendu', o.value ->> 'obtenu',
    case when o.value ->> 'attendu' = o.value ->> 'obtenu' then 'OK' else 'ECHEC' end
  from jsonb_array_elements(out) with ordinality o;
end $$;

select * from controle order by n;
