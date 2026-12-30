-- 4g : exercices de force complémentaires, lot 4 (5 fiches), rédaction originale, à relire.
-- Rejouable : un nom déjà présent parmi les exercices communs est ignoré.

with v(name, name_fr, movement, description, steps, cues, common_mistakes, level, unilateral, load_basis, equipment, primary_muscles, secondary_muscles) as (
values
('Plate pinch hold','Pincement de disques','carry',
 'Maintien de disques serrés entre le pouce et les doigts, qui renforce la préhension en pince.',
 ARRAY['Placer deux disques lisses face contre face, faces lisses vers l’extérieur, debout au sol.','Les saisir entre le pouce et les doigts, puis se redresser bras tendus.','Tenir 10 à 30 s, puis reposer les disques sous contrôle.'],
 ARRAY['Pouce actif','Pieds hors de la zone de chute'],
 ARRAY['Passer les doigts dans le trou du disque','Attendre que les disques glissent'],
 'intermediate',false,'total',ARRAY['plate'],ARRAY['forearms'],ARRAY[]::text[]),

('Kettlebell windmill','Moulin au kettlebell','core',
 'Inclinaison du buste sur le côté avec un kettlebell tenu bras tendu au-dessus de la tête, qui sollicite les obliques et la stabilité de l’épaule.',
 ARRAY['Debout, kettlebell bras tendu au-dessus de la tête, pieds écartés et légèrement tournés du côté opposé à la charge.','Pousser la hanche du côté de la charge et descendre la main libre le long de la jambe opposée, regard sur le kettlebell.','Remonter par le même trajet.'],
 ARRAY['Bras vertical','Regard sur le kettlebell'],
 ARRAY['Arrondir le dos pour descendre plus bas','Fléchir le bras qui tient la charge'],
 'advanced',true,'total',ARRAY['kettlebell'],ARRAY['obliques'],ARRAY['front_delts','hamstrings']),

('L-sit','Maintien en L (L-sit)','core',
 'Maintien en appui bras tendus, jambes tendues à l’horizontale, qui sollicite les abdominaux, les fléchisseurs de hanche et les triceps.',
 ARRAY['En appui bras tendus sur des barres parallèles, épaules basses.','Monter les jambes tendues jusqu’à l’horizontale.','Tenir 5 à 20 s, puis redescendre lentement.'],
 ARRAY['Épaules basses','Genoux tendus'],
 ARRAY['Laisser les épaules remonter vers les oreilles','Plier les genoux au fil du maintien'],
 'advanced',false,'total',ARRAY['dip_bars'],ARRAY['abs','hip_flexors'],ARRAY['triceps','quadriceps']),

('Dragon flag','Dragon flag','core',
 'Descente du corps gainé en un seul bloc, en appui sur le haut du dos, qui sollicite fortement les abdominaux.',
 ARRAY['Allongé sur un banc, mains agrippées au banc derrière la tête.','Monter le corps en appui sur le haut du dos, hanches et jambes alignées.','Redescendre lentement en gardant le corps droit, sans poser le bassin.'],
 ARRAY['Corps en un seul bloc','Appui sur le haut du dos'],
 ARRAY['Casser les hanches','Prendre appui sur la nuque'],
 'advanced',false,'total',ARRAY['bench'],ARRAY['abs'],ARRAY['lats','hip_flexors']),

('Man maker','Man maker','conditioning',
 'Enchaînement avec deux haltères : pompe, tirage de chaque bras, passage en squat et développé au-dessus de la tête.',
 ARRAY['En planche, mains sur deux haltères stables, faire une pompe puis un tirage de chaque côté.','Ramener les pieds près des mains et monter les haltères aux épaules, dos neutre.','Enchaîner un squat et un développé au-dessus de la tête.','Reposer les haltères sous contrôle et revenir en planche.'],
 ARRAY['Bassin stable pendant les tirages','Charge modérée'],
 ARRAY['Arrondir le dos en relevant les haltères','Bâcler les tirages pour aller plus vite'],
 'advanced',false,'per_hand',ARRAY['dumbbell'],ARRAY['full_body'],ARRAY[]::text[])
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
