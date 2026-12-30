-- 4g : exercices de force indispensables, lot 2 (6 fiches), rédaction originale, à relire.
-- Rejouable : un nom déjà présent parmi les exercices communs est ignoré.

with v(name, name_fr, movement, description, steps, cues, common_mistakes, level, unilateral, load_basis, equipment, primary_muscles, secondary_muscles) as (
values
('Wrist curl','Flexion des poignets avec charge','arm_isolation',
 'Flexion des poignets avec une charge, avant-bras en appui, qui isole les fléchisseurs de l’avant-bras.',
 ARRAY['Assis, avant-bras posés sur les cuisses ou un banc, paumes vers le haut, poignets dans le vide.','Laisser descendre la charge vers les doigts sous contrôle.','Fléchir les poignets pour monter la charge le plus haut possible.'],
 ARRAY['Avant-bras immobiles','Charge légère et contrôlée'],
 ARRAY['Décoller les avant-bras du support','Charge trop lourde qui réduit l’amplitude'],
 'beginner',false,'total',ARRAY['barbell','dumbbell'],ARRAY['forearms'],ARRAY[]::text[]),

('Crunch','Crunch au sol','core',
 'Flexion courte du haut du tronc, allongé sur le dos, qui isole les abdominaux sans matériel.',
 ARRAY['Allongé sur le dos, genoux fléchis, pieds au sol, mains aux tempes ou croisées sur la poitrine.','Enrouler le haut du dos pour décoller les omoplates du sol en expirant.','Redescendre lentement sans relâcher les abdominaux.'],
 ARRAY['Bas du dos au sol','Regard vers le plafond'],
 ARRAY['Tirer sur la nuque avec les mains','Monter avec de l’élan'],
 'beginner',false,'total',ARRAY['bodyweight'],ARRAY['abs'],ARRAY['obliques']),

('Sit-up','Relevé de buste (sit-up)','core',
 'Relevé complet du buste jusqu’à la position assise, qui sollicite les abdominaux et les fléchisseurs de hanche.',
 ARRAY['Allongé sur le dos, genoux fléchis, pieds au sol ou calés, bras croisés sur la poitrine.','Enrouler le tronc puis monter jusqu’à la position assise.','Redescendre vertèbre par vertèbre sous contrôle.'],
 ARRAY['Tronc enroulé dès le départ','Descente contrôlée'],
 ARRAY['Tirer sur la nuque','Se laisser retomber au sol'],
 'beginner',false,'total',ARRAY['bodyweight'],ARRAY['abs'],ARRAY['hip_flexors']),

('Mountain climber','Grimpeur (mountain climber)','core',
 'En position de planche, les genoux montent alternativement vers la poitrine à un rythme soutenu, pour travailler le gainage et le système cardiovasculaire.',
 ARRAY['Se placer en planche bras tendus, mains sous les épaules, corps aligné.','Ramener un genou vers la poitrine sans lever le bassin.','Changer de jambe de façon rythmée en gardant les épaules au-dessus des mains.'],
 ARRAY['Bassin stable','Épaules au-dessus des mains'],
 ARRAY['Lever les fesses','Rebondir sur les pieds en perdant le gainage'],
 'beginner',false,'total',ARRAY['bodyweight'],ARRAY['abs','hip_flexors'],ARRAY['front_delts','quadriceps']),

('Cable woodchop','Rotation du tronc à la poulie (woodchop)','core',
 'Rotation du tronc en tirant une poulie en diagonale devant le corps, qui sollicite les obliques.',
 ARRAY['Debout de profil à la poulie haute, poignée tenue à deux mains, bras presque tendus.','Tirer la poignée en diagonale vers la hanche opposée en tournant le tronc et les hanches.','Revenir lentement en résistant à la rotation.'],
 ARRAY['Bras presque tendus','Rotation menée par le tronc'],
 ARRAY['Tirer uniquement avec les bras','Garder les pieds figés et tordre le bas du dos'],
 'beginner',true,'total',ARRAY['cable','band'],ARRAY['obliques'],ARRAY['abs','front_delts']),

('Turkish get-up','Relevé turc','core',
 'Passage de la position allongée à la position debout avec une charge tenue bras tendu au-dessus de soi, qui sollicite tout le corps et la stabilité de l’épaule.',
 ARRAY['Allongé sur le dos, kettlebell tenu bras tendu au-dessus de l’épaule, genou du même côté fléchi.','Monter sur le coude puis sur la main opposée, lever le bassin et passer la jambe tendue sous le corps en appui sur le genou.','Se redresser en fente puis debout, regard sur la charge jusqu’à la fente.','Refaire les étapes en sens inverse jusqu’au sol.'],
 ARRAY['Bras vertical en permanence','Une étape à la fois'],
 ARRAY['Plier le coude sous la charge','Enchaîner trop vite sans contrôler chaque appui'],
 'advanced',true,'total',ARRAY['kettlebell'],ARRAY['full_body'],ARRAY[]::text[])
)
insert into public.exercises
  (organization_id, movement_id, name, name_fr, description, steps, cues, common_mistakes,
   level, unilateral, load_basis, equipment, primary_muscles, secondary_muscles)
select null, m.id,
       v.name, v.name_fr, v.description, v.steps, v.cues, v.common_mistakes,
       v.level, v.unilateral, v.load_basis, v.equipment, v.primary_muscles, v.secondary_muscles
from v
join public.movements m on m.slug = v.movement
where not exists (
  select 1 from public.exercises e
  where e.organization_id is null and lower(e.name) = lower(v.name)
)
on conflict do nothing;
