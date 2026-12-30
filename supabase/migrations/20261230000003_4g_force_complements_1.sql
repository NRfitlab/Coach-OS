-- 4g : exercices de force complémentaires, lot 1 (15 fiches), rédaction originale, à relire.
-- Rejouable : un nom déjà présent parmi les exercices communs est ignoré.

with v(name, name_fr, movement, description, steps, cues, common_mistakes, level, unilateral, load_basis, equipment, primary_muscles, secondary_muscles) as (
values
('Rack pull','Soulevé de terre partiel (rack pull)','hinge',
 'Soulevé de terre partiel depuis les butées du rack, barre à hauteur des genoux, qui permet de charger lourd le dos et les fessiers sur une amplitude réduite.',
 ARRAY['Régler les butées pour placer la barre juste sous ou juste au-dessus des genoux.','Saisir la barre, dos neutre, épaules au-dessus de la barre, tronc verrouillé.','Pousser les hanches vers l’avant jusqu’à la position debout, puis reposer la barre sous contrôle.'],
 ARRAY['Dos neutre','Barre contre les cuisses'],
 ARRAY['Se pencher en arrière en haut','Laisser rebondir la barre sur les butées'],
 'intermediate',false,'total',ARRAY['barbell','rack'],ARRAY['glutes','lower_back','upper_back'],ARRAY['hamstrings','traps','forearms']),

('Glute-ham raise','Glute-ham raise (GHD)','hinge',
 'Flexion des genoux et extension des hanches sur un banc GHD, qui sollicite fortement les ischio-jambiers et les fessiers.',
 ARRAY['Se placer sur le banc GHD, pieds calés, genoux contre le coussin, buste vertical.','Descendre le buste vers l’avant en gardant les hanches tendues, jusqu’à l’horizontale.','Remonter en fléchissant les genoux et en serrant les fessiers.'],
 ARRAY['Hanches tendues','Descente lente'],
 ARRAY['Casser les hanches pendant la montée','Cambrer le bas du dos'],
 'advanced',false,'total',ARRAY['machine'],ARRAY['hamstrings','glutes'],ARRAY['calves']),

('Single-leg hip thrust','Poussée de hanche à une jambe','hinge',
 'Montée du bassin sur une jambe, haut du dos sur un banc, qui isole les fessiers de chaque côté sans charge lourde.',
 ARRAY['Haut du dos sur un banc, un pied au sol, l’autre jambe levée.','Pousser dans le talon pour monter le bassin jusqu’à l’alignement épaules-hanche-genou.','Marquer un court arrêt en haut, puis redescendre lentement.'],
 ARRAY['Bassin horizontal','Menton légèrement rentré'],
 ARRAY['Laisser tomber la hanche du côté libre','Cambrer en haut du mouvement'],
 'intermediate',true,'total',ARRAY['bodyweight','bench'],ARRAY['glutes'],ARRAY['hamstrings','abs']),

('Suspension leg curl','Leg curl aux sangles','hinge',
 'Flexion des genoux allongé sur le dos, talons dans des sangles de suspension, bassin décollé, qui sollicite les ischio-jambiers sans machine.',
 ARRAY['Allongé sur le dos, talons dans les sangles réglées à mi-mollet, bras au sol.','Monter le bassin jusqu’à l’alignement épaules-hanches-chevilles.','Ramener les talons vers les fesses sans baisser le bassin, puis tendre lentement les jambes.'],
 ARRAY['Bassin haut du début à la fin','Retour lent'],
 ARRAY['Laisser descendre le bassin en fléchissant les genoux','Tirer par à-coups dans les sangles'],
 'intermediate',false,'total',ARRAY['suspension'],ARRAY['hamstrings'],ARRAY['glutes','abs']),

('Banded lateral walk','Marche latérale avec bande','hinge',
 'Pas latéraux avec une bande autour des jambes, genoux légèrement fléchis, qui sollicitent les abducteurs et le moyen fessier.',
 ARRAY['Placer la bande au-dessus des genoux ou autour des chevilles, pieds à largeur de hanches, genoux légèrement fléchis.','Faire un pas sur le côté en gardant la bande tendue.','Rapprocher l’autre pied lentement, enchaîner les pas, puis repartir dans l’autre sens.'],
 ARRAY['Bande toujours tendue','Bassin à hauteur constante'],
 ARRAY['Laisser les genoux rentrer','Balancer le buste d’un côté à l’autre'],
 'beginner',false,'total',ARRAY['band'],ARRAY['abductors','glutes'],ARRAY[]::text[]),

('Reverse Nordic curl','Nordic inversé (quadriceps)','squat',
 'À genoux, le corps s’incline vers l’arrière en restant aligné des genoux aux épaules, qui renforce les quadriceps en position étirée.',
 ARRAY['À genoux sur un tapis, buste vertical, fessiers serrés.','S’incliner vers l’arrière en gardant les genoux, les hanches et les épaules alignés.','Remonter en poussant les tibias dans le sol, sans plier les hanches.'],
 ARRAY['Corps aligné','Amplitude progressive'],
 ARRAY['Casser les hanches','Descendre trop bas dès les premières séances'],
 'intermediate',false,'total',ARRAY['bodyweight'],ARRAY['quadriceps'],ARRAY['hip_flexors','abs']),

('Banded hip flexion march','Montée de genou contre bande','core',
 'Montée alternée des genoux contre une bande passée autour des pieds, qui renforce les fléchisseurs de hanche.',
 ARRAY['Debout, mini-bande autour des deux pieds, une main en appui si besoin.','Monter un genou jusqu’à hauteur de hanche contre la résistance de la bande.','Redescendre lentement, puis changer de jambe.'],
 ARRAY['Buste droit','Pied de la jambe levée fléchi'],
 ARRAY['Se pencher en arrière pour monter le genou','Laisser la bande ramener le pied brusquement'],
 'beginner',true,'total',ARRAY['band'],ARRAY['hip_flexors'],ARRAY['abs']),

('Assisted dip','Dips assistés','horizontal_push',
 'Dips avec une aide (machine à contrepoids ou bande élastique), pour apprendre le mouvement avant les dips au poids du corps.',
 ARRAY['Régler l’assistance et se placer en appui bras tendus, genoux ou pieds sur le support.','Descendre jusqu’à ce que les bras soient à peu près parallèles au sol.','Pousser pour revenir bras tendus.'],
 ARRAY['Épaules basses','Descente contrôlée'],
 ARRAY['Descendre trop bas malgré une gêne à l’épaule','Choisir une aide trop forte qui supprime l’effort'],
 'beginner',false,'total',ARRAY['machine','band'],ARRAY['chest','triceps'],ARRAY['front_delts']),

('Weighted dip','Dips lestés','horizontal_push',
 'Dips avec une charge accrochée à la ceinture, pour augmenter l’intensité sur les pectoraux et les triceps.',
 ARRAY['Fixer la charge à la ceinture, se placer en appui bras tendus sur les barres.','Descendre sous contrôle, buste légèrement penché, jusqu’à ce que les bras soient à peu près parallèles au sol.','Pousser jusqu’aux bras tendus sans balancer la charge.'],
 ARRAY['Épaules basses','Charge stable'],
 ARRAY['Réduire l’amplitude pour ajouter du poids','Laisser la charge se balancer'],
 'advanced',false,'total',ARRAY['dip_bars','plate'],ARRAY['chest','triceps'],ARRAY['front_delts']),

('Bench dip','Dips sur banc','horizontal_push',
 'Flexion et extension des bras, mains posées sur un banc derrière soi, qui sollicite les triceps au poids du corps.',
 ARRAY['Mains au bord du banc, doigts vers l’avant, fesses juste devant le banc, pieds au sol.','Fléchir les coudes vers l’arrière pour descendre jusqu’à environ 90°.','Pousser dans les mains pour revenir bras tendus.'],
 ARRAY['Dos proche du banc','Coudes vers l’arrière'],
 ARRAY['Descendre trop bas et forcer sur l’avant de l’épaule','Éloigner les fesses du banc'],
 'beginner',false,'total',ARRAY['bench'],ARRAY['triceps'],ARRAY['front_delts','chest']),

('Incline push-up','Pompe mains surélevées','horizontal_push',
 'Pompe avec les mains posées sur un support surélevé, qui réduit la charge et permet d’apprendre le mouvement.',
 ARRAY['Mains sur un banc ou un box stable, un peu plus larges que les épaules, corps aligné.','Descendre la poitrine vers le support en gardant le corps gainé.','Pousser jusqu’aux bras tendus.'],
 ARRAY['Corps aligné','Support stable'],
 ARRAY['Laisser tomber le bassin','Écarter les coudes à angle droit du buste'],
 'beginner',false,'total',ARRAY['bodyweight','bench'],ARRAY['chest','triceps'],ARRAY['front_delts','abs']),

('Diamond push-up','Pompe diamant','horizontal_push',
 'Pompe avec les mains rapprochées sous la poitrine, qui sollicite davantage les triceps.',
 ARRAY['Se placer en planche, mains sous la poitrine, pouces et index proches.','Descendre la poitrine vers les mains en gardant les coudes près du corps.','Pousser jusqu’aux bras tendus.'],
 ARRAY['Coudes près du corps','Corps gainé'],
 ARRAY['Laisser les coudes partir sur les côtés','Creuser le bas du dos'],
 'intermediate',false,'total',ARRAY['bodyweight'],ARRAY['triceps','chest'],ARRAY['front_delts','abs']),

('Smith machine bench press','Développé couché à la Smith machine','horizontal_push',
 'Développé couché avec une barre guidée sur rails, qui stabilise la trajectoire et facilite l’entraînement sans pareur.',
 ARRAY['Placer le banc pour que la barre descende sur le bas de la poitrine, régler les butées de sécurité.','Décrocher la barre et la descendre lentement jusqu’à la poitrine.','Pousser jusqu’aux bras tendus, puis raccrocher la barre en fin de série.'],
 ARRAY['Omoplates serrées','Butées réglées avant la série'],
 ARRAY['Banc mal placé, barre au-dessus du cou','Faire rebondir la barre sur la poitrine'],
 'beginner',false,'total',ARRAY['machine'],ARRAY['chest','triceps'],ARRAY['front_delts']),

('Pike push-up','Pompe piquée (pike push-up)','vertical_push',
 'Pompe avec les hanches hautes, corps en V inversé, qui reproduit une poussée verticale et prépare à la pompe en poirier.',
 ARRAY['Mains au sol à largeur d’épaules, hanches hautes, jambes aussi tendues que possible.','Fléchir les coudes pour descendre la tête vers le sol, légèrement devant les mains.','Pousser pour revenir bras tendus, hanches hautes.'],
 ARRAY['Hanches hautes','Tête en avant des mains en bas'],
 ARRAY['Laisser descendre les hanches et finir en pompe classique','Écarter les coudes'],
 'intermediate',false,'total',ARRAY['bodyweight'],ARRAY['front_delts','triceps'],ARRAY['side_delts','abs']),

('Single-arm kettlebell press','Développé à un bras au kettlebell','vertical_push',
 'Développé strict d’un kettlebell au-dessus de la tête, un bras à la fois, qui sollicite les épaules et demande de stabiliser le tronc.',
 ARRAY['Debout, kettlebell en position rack contre l’épaule, poignet droit, tronc gainé.','Pousser le kettlebell au-dessus de la tête jusqu’au bras tendu.','Redescendre sous contrôle jusqu’à la position rack.'],
 ARRAY['Poignet droit','Fessiers et abdominaux serrés'],
 ARRAY['Se pencher du côté opposé','S’aider d’une impulsion des jambes'],
 'intermediate',true,'total',ARRAY['kettlebell'],ARRAY['front_delts','triceps'],ARRAY['side_delts','obliques'])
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
