-- 4g : exercices de force complémentaires, lot 3 (15 fiches), rédaction originale, à relire.
-- Rejouable : un nom déjà présent parmi les exercices communs est ignoré.

with v(name, name_fr, movement, description, steps, cues, common_mistakes, level, unilateral, load_basis, equipment, primary_muscles, secondary_muscles) as (
values
('Stomach vacuum','Vacuum abdominal','core',
 'Rentrée du ventre maintenue en fin d’expiration, qui apprend à engager le transverse.',
 ARRAY['À quatre pattes, debout ou allongé sur le dos, vider complètement l’air des poumons.','Rentrer le nombril vers la colonne sans bouger le dos.','Tenir 5 à 20 s, relâcher, respirer normalement, puis recommencer.'],
 ARRAY['Dos immobile','Arrêt au moindre vertige'],
 ARRAY['Bomber le torse au lieu de rentrer le ventre','Pratiquer juste après un repas'],
 'beginner',false,'total',ARRAY['bodyweight'],ARRAY['transverse'],ARRAY['abs']),

('Kettlebell snatch','Arraché au kettlebell','olympic',
 'Montée d’un kettlebell de l’élan entre les jambes jusqu’au-dessus de la tête en un seul mouvement, qui développe la puissance et l’endurance.',
 ARRAY['Kettlebell devant soi, une main sur la poignée, lancer l’élan entre les jambes, dos neutre.','Étendre les hanches de façon explosive et guider le kettlebell près du corps.','Passer la main dans la poignée en haut, bras tendu, puis redescendre dans l’élan suivant.'],
 ARRAY['Kettlebell proche du corps','Puissance venant des hanches'],
 ARRAY['Laisser le kettlebell frapper l’avant-bras','Tirer uniquement avec le bras'],
 'advanced',true,'total',ARRAY['kettlebell'],ARRAY['glutes','hamstrings','front_delts'],ARRAY['traps','forearms']),

('Clean pull','Tirage d’épaulé (clean pull)','olympic',
 'Tirage lourd de la barre depuis le sol avec extension complète des hanches, sans réception aux épaules, qui développe la puissance de l’épaulé.',
 ARRAY['Pieds à largeur de hanches, prise d’épaulé, dos neutre, épaules légèrement devant la barre.','Monter la barre près des jambes, puis accélérer après le passage des genoux.','Étendre chevilles, genoux et hanches, hausser les épaules bras tendus, puis redescendre la barre sous contrôle.'],
 ARRAY['Barre près du corps','Bras tendus jusqu’à l’extension complète'],
 ARRAY['Plier les bras trop tôt','Arracher la barre du sol et perdre la position du dos'],
 'intermediate',false,'total',ARRAY['barbell'],ARRAY['glutes','hamstrings','traps'],ARRAY['quadriceps','upper_back']),

('Split jerk','Jeté en fente','olympic',
 'Poussée explosive de la barre au-dessus de la tête avec réception en fente, forme de jeté la plus utilisée en compétition.',
 ARRAY['Barre sur l’avant des épaules, pieds à largeur de hanches, fléchir légèrement les genoux, buste vertical.','Pousser de façon explosive avec les jambes et passer sous la barre, un pied devant et l’autre derrière.','Bloquer les bras, puis ramener le pied avant et ensuite le pied arrière.'],
 ARRAY['Buste vertical pendant l’impulsion','Genou avant au-dessus du pied'],
 ARRAY['Finir le mouvement en poussant avec les bras','Pieds sur une seule ligne, sans largeur'],
 'advanced',false,'total',ARRAY['barbell','rack'],ARRAY['front_delts','triceps'],ARRAY['quadriceps','glutes']),

('Jump lunge','Fente sautée','jump_plyo',
 'Fentes sautées avec changement de jambe en l’air, qui développent la puissance et l’endurance des jambes.',
 ARRAY['Se placer en fente, buste droit, genou arrière près du sol.','Sauter à la verticale et inverser les jambes en l’air.','Se réceptionner en souplesse en fente, puis enchaîner.'],
 ARRAY['Réception silencieuse','Genou dans l’axe du pied'],
 ARRAY['Genou avant qui rentre à la réception','Se réceptionner jambes raides'],
 'intermediate',true,'total',ARRAY['bodyweight'],ARRAY['quadriceps','glutes'],ARRAY['calves','hamstrings']),

('Plyometric push-up','Pompe pliométrique','jump_plyo',
 'Pompe avec une poussée assez forte pour décoller les mains du sol, qui développe la puissance du haut du corps.',
 ARRAY['Se placer en position de pompe, corps gainé.','Descendre sous contrôle, puis pousser le plus vite possible pour décoller les mains.','Se réceptionner coudes souples, reprendre la position et enchaîner.'],
 ARRAY['Corps gainé','Réception coudes souples'],
 ARRAY['Se réceptionner bras verrouillés','Laisser tomber le bassin'],
 'advanced',false,'total',ARRAY['bodyweight'],ARRAY['chest','triceps'],ARRAY['front_delts']),

('Muscle-up','Muscle-up','vertical_pull',
 'Traction explosive suivie d’un passage au-dessus de la barre et d’une poussée, qui demande force, vitesse et technique.',
 ARRAY['Suspendu à la barre, tronc gainé, épaules actives.','Tirer de façon explosive en amenant la barre vers le bas de la poitrine.','Basculer le buste au-dessus de la barre, puis pousser jusqu’aux bras tendus.','Redescendre sous contrôle.'],
 ARRAY['Traction haute avant la bascule','Barre près du corps'],
 ARRAY['Passer un coude après l’autre','Tenter le mouvement sans maîtriser tractions et dips stricts'],
 'advanced',false,'total',ARRAY['pullup_bar'],ARRAY['lats','triceps'],ARRAY['chest','biceps']),

('Reverse hyperextension','Extension de hanche inversée (reverse hyper)','hinge',
 'Montée des jambes vers l’arrière, buste posé sur une machine, qui renforce les fessiers et les lombaires avec peu de charge sur la colonne.',
 ARRAY['Buste à plat sur la machine, hanches au bord, mains sur les poignées, jambes pendantes.','Monter les jambes jusqu’à l’alignement avec le buste en serrant les fessiers.','Redescendre lentement sans balancer.'],
 ARRAY['Fessiers serrés en haut','Descente contrôlée'],
 ARRAY['Monter les jambes trop haut en cambrant','Utiliser l’élan'],
 'intermediate',false,'total',ARRAY['machine'],ARRAY['glutes','lower_back'],ARRAY['hamstrings']),

('Snatch-grip deadlift','Soulevé de terre prise d’arraché','hinge',
 'Soulevé de terre avec une prise très large, qui augmente l’amplitude et sollicite davantage le haut du dos.',
 ARRAY['Pieds à largeur de hanches, mains très écartées sur la barre, hanches plus basses qu’au soulevé de terre classique.','Verrouiller le dos et les épaules, puis pousser dans le sol en gardant la barre contre les jambes.','Se redresser complètement, puis redescendre sous contrôle.'],
 ARRAY['Dos neutre','Omoplates verrouillées'],
 ARRAY['Arrondir le haut du dos','Prendre la même charge qu’au soulevé de terre classique'],
 'advanced',false,'total',ARRAY['barbell'],ARRAY['upper_back','hamstrings','glutes'],ARRAY['traps','forearms']),

('Pause bench press','Développé couché avec pause','horizontal_push',
 'Développé couché avec un arrêt de 1 à 3 secondes sur la poitrine, qui supprime le rebond et travaille la position basse.',
 ARRAY['Allongé sur le banc, omoplates serrées, pieds ancrés au sol.','Descendre la barre jusqu’à la poitrine et la garder immobile 1 à 3 s sans relâcher le corps.','Pousser jusqu’aux bras tendus.'],
 ARRAY['Tension maintenue pendant l’arrêt','Pieds ancrés au sol'],
 ARRAY['Laisser la barre s’enfoncer dans la poitrine','Raccourcir l’arrêt au fil des répétitions'],
 'intermediate',false,'total',ARRAY['barbell','bench','rack'],ARRAY['chest','triceps'],ARRAY['front_delts']),

('Handstand hold','Équilibre sur les mains au mur','vertical_push',
 'Maintien en équilibre sur les mains avec appui contre un mur, qui renforce les épaules et prépare à la pompe en poirier.',
 ARRAY['Mains au sol à largeur d’épaules, à proximité du mur, monter les pieds contre le mur.','Pousser dans le sol, bras tendus, corps aligné et gainé.','Tenir 10 à 45 s, puis redescendre un pied après l’autre.'],
 ARRAY['Bras tendus','Épaules poussées vers les oreilles'],
 ARRAY['Cambrer fortement le dos','Tenir jusqu’à perdre le contrôle de la descente'],
 'intermediate',false,'total',ARRAY['bodyweight','wall'],ARRAY['front_delts','triceps'],ARRAY['traps','abs']),

('Hang power snatch','Arraché de puissance depuis la suspension','olympic',
 'Arraché de puissance démarré avec la barre à hauteur des genoux ou des cuisses, réception en quart de squat bras tendus.',
 ARRAY['Debout, prise large, descendre la barre juste au-dessus des genoux, dos neutre.','Étendre les hanches de façon explosive en gardant la barre près du corps.','Passer sous la barre et la recevoir bras tendus en quart de squat, puis se redresser.'],
 ARRAY['Barre près du corps','Bras actifs à la réception'],
 ARRAY['Tirer trop tôt avec les bras','Recevoir la barre coudes fléchis'],
 'intermediate',false,'total',ARRAY['barbell'],ARRAY['glutes','traps','front_delts'],ARRAY['hamstrings','quadriceps']),

('Trap bar jump','Saut à la barre hexagonale','jump_plyo',
 'Saut vertical avec une barre hexagonale légère, qui développe la puissance des jambes.',
 ARRAY['Se placer au centre de la barre, saisir les poignées, se redresser avec une charge légère.','Fléchir légèrement les hanches et les genoux, puis sauter le plus haut possible bras tendus.','Se réceptionner en souplesse, se replacer, puis recommencer.'],
 ARRAY['Charge légère, vitesse maximale','Réception souple'],
 ARRAY['Charger trop lourd et perdre la vitesse','Tirer avec les bras pendant le saut'],
 'advanced',false,'total',ARRAY['trap_bar'],ARRAY['quadriceps','glutes'],ARRAY['hamstrings','calves']),

('Alternate-leg bounding','Foulées bondissantes','jump_plyo',
 'Foulées exagérées avec une longue phase de vol, d’une jambe à l’autre, qui développent la puissance horizontale pour la course.',
 ARRAY['Prendre quelques pas d’élan sur une surface souple et plane.','Pousser fort sur un pied en montant le genou opposé, pour couvrir le plus de distance possible.','Se réceptionner sur l’autre pied et enchaîner sur 20 à 30 m.'],
 ARRAY['Genou haut','Bras opposés actifs'],
 ARRAY['Se réceptionner loin devant le corps, jambe tendue','Faire trop de contacts dès la première séance'],
 'advanced',true,'total',ARRAY['bodyweight'],ARRAY['glutes','hamstrings'],ARRAY['calves','quadriceps']),

('Bottoms-up carry','Marche kettlebell inversé','carry',
 'Marche avec un kettlebell tenu à l’envers, base vers le haut, qui sollicite la préhension et la stabilité de l’épaule.',
 ARRAY['Saisir un kettlebell léger, base vers le haut, coude fléchi à 90° devant l’épaule.','Serrer fort la poignée et garder l’avant-bras vertical.','Marcher lentement sur 10 à 20 m, puis changer de bras.'],
 ARRAY['Avant-bras vertical','Pas courts'],
 ARRAY['Choisir une charge trop lourde','Laisser le coude s’éloigner du corps'],
 'advanced',true,'total',ARRAY['kettlebell'],ARRAY['forearms','rotator_cuff'],ARRAY['abs','front_delts'])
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
