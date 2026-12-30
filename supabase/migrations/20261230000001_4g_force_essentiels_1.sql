-- 4g : exercices de force indispensables, lot 1 (15 fiches), rédaction originale, à relire.
-- Rejouable : un nom déjà présent parmi les exercices communs est ignoré.

with v(name, name_fr, movement, description, steps, cues, common_mistakes, level, unilateral, load_basis, equipment, primary_muscles, secondary_muscles) as (
values
('Leg extension','Leg extension (extension des genoux à la machine)','squat',
 'Extension des genoux sur une machine, assis, pour isoler les quadriceps.',
 ARRAY['S’asseoir dos plaqué au dossier, genoux alignés avec l’axe de la machine, boudin posé juste au-dessus des chevilles.','Tendre les genoux jusqu’à l’extension complète sans décoller le bassin.','Redescendre lentement jusqu’à environ 90° de flexion.'],
 ARRAY['Bassin plaqué au siège','Descente contrôlée'],
 ARRAY['Donner de l’élan pour lancer la charge','Genoux mal alignés avec l’axe de la machine'],
 'beginner',false,'total',ARRAY['machine'],ARRAY['quadriceps'],ARRAY[]::text[]),

('Forward lunge','Fente avant','lunge',
 'Fente avec un pas en avant puis retour à la position de départ, qui sollicite quadriceps et fessiers et demande de freiner le mouvement.',
 ARRAY['Debout, pieds à largeur de hanches, haltères le long du corps si besoin.','Faire un grand pas en avant et descendre jusqu’à approcher le genou arrière du sol.','Pousser dans le pied avant pour revenir à la position de départ.'],
 ARRAY['Genou avant dans l’axe du pied','Tronc droit'],
 ARRAY['Pas trop court qui décolle le talon avant','Genou avant qui rentre'],
 'beginner',true,'per_hand',ARRAY['bodyweight','dumbbell'],ARRAY['quadriceps','glutes'],ARRAY['hamstrings','adductors']),

('Machine hip abduction','Abduction de hanche à la machine','hinge',
 'Écartement des cuisses contre résistance sur une machine, assis, pour isoler les abducteurs et le moyen fessier.',
 ARRAY['S’asseoir dos plaqué au dossier, coussinets contre l’extérieur des genoux.','Écarter les cuisses le plus loin possible sans décoller le bassin.','Revenir lentement sans laisser les plaques se toucher.'],
 ARRAY['Bassin stable','Retour lent'],
 ARRAY['Balancer le buste pour prendre de l’élan','Relâcher la charge au retour'],
 'beginner',false,'total',ARRAY['machine'],ARRAY['abductors'],ARRAY['glutes']),

('Machine hip adduction','Adduction de hanche à la machine','hinge',
 'Rapprochement des cuisses contre résistance sur une machine, assis, pour isoler les adducteurs.',
 ARRAY['S’asseoir dos plaqué au dossier, coussinets contre l’intérieur des genoux, ouverture réglée sans douleur.','Rapprocher les cuisses jusqu’à ce que les coussinets se touchent.','Revenir lentement jusqu’à sentir un étirement modéré.'],
 ARRAY['Ouverture sans douleur','Retour lent'],
 ARRAY['Régler une ouverture trop grande dès le départ','Donner un à-coup pour lancer la charge'],
 'beginner',false,'total',ARRAY['machine'],ARRAY['adductors'],ARRAY[]::text[]),

('Cable glute kickback','Extension de hanche à la poulie','hinge',
 'Extension de hanche debout à la poulie basse, une jambe à la fois, qui isole les fessiers.',
 ARRAY['Fixer la sangle à la cheville, face à la poulie basse, mains en appui, buste légèrement penché.','Pousser la jambe vers l’arrière en serrant le fessier, sans cambrer.','Revenir lentement sous contrôle.'],
 ARRAY['Abdominaux engagés','Bassin de face'],
 ARRAY['Cambrer le bas du dos pour monter plus haut','Balancer la jambe avec de l’élan'],
 'beginner',true,'total',ARRAY['cable'],ARRAY['glutes'],ARRAY['hamstrings']),

('Dumbbell fly','Écarté couché aux haltères','horizontal_push',
 'Écartement et rapprochement des bras avec deux haltères, allongé sur un banc plat, pour isoler les pectoraux en position étirée.',
 ARRAY['Allongé sur un banc, haltères au-dessus de la poitrine, paumes face à face, coudes légèrement fléchis.','Ouvrir les bras sur les côtés jusqu’à sentir un étirement des pectoraux.','Refermer les bras en arc de cercle en gardant la même flexion des coudes.'],
 ARRAY['Coudes légèrement fléchis et fixes','Omoplates serrées sur le banc'],
 ARRAY['Descendre trop bas et forcer sur l’épaule','Plier les coudes et transformer le geste en développé'],
 'beginner',false,'per_hand',ARRAY['dumbbell','bench'],ARRAY['chest'],ARRAY['front_delts']),

('Machine fly','Pec deck (écarté à la machine)','horizontal_push',
 'Rapprochement des bras devant la poitrine sur une machine à bras mobiles, assis, qui isole les pectoraux avec une trajectoire guidée.',
 ARRAY['Régler le siège pour placer les poignées à hauteur de poitrine, dos plaqué au dossier.','Rapprocher les poignées devant la poitrine, coudes légèrement fléchis.','Revenir lentement jusqu’à un étirement modéré des pectoraux.'],
 ARRAY['Dos plaqué au dossier','Épaules basses'],
 ARRAY['Décoller les épaules vers l’avant','Aller trop loin en arrière avec une charge lourde'],
 'beginner',false,'total',ARRAY['machine'],ARRAY['chest'],ARRAY['front_delts']),

('Machine shoulder press','Développé épaules à la machine','vertical_push',
 'Poussée au-dessus de la tête sur une machine guidée, assis, qui permet de travailler les deltoïdes avec une trajectoire stable.',
 ARRAY['Régler le siège pour placer les poignées à hauteur d’épaules, dos plaqué au dossier.','Pousser les poignées vers le haut sans verrouiller brutalement les coudes.','Redescendre lentement jusqu’à hauteur d’épaules.'],
 ARRAY['Dos plaqué au dossier','Coudes légèrement en avant'],
 ARRAY['Cambrer pour finir la répétition','Hausser les épaules vers les oreilles'],
 'beginner',false,'total',ARRAY['machine'],ARRAY['front_delts','side_delts'],ARRAY['triceps']),

('Front raise','Élévation frontale','shoulder_accessory',
 'Montée des bras devant soi avec des haltères ou un disque, qui isole le deltoïde antérieur.',
 ARRAY['Debout, haltères devant les cuisses, paumes vers le corps, coudes légèrement fléchis.','Monter les bras devant soi jusqu’à hauteur d’épaules.','Redescendre lentement.'],
 ARRAY['Tronc immobile','Montée jusqu’à hauteur d’épaules'],
 ARRAY['Balancer le buste pour lancer la charge','Cambrer le bas du dos'],
 'beginner',false,'per_hand',ARRAY['dumbbell','plate'],ARRAY['front_delts'],ARRAY[]::text[]),

('Upright row','Tirage menton','shoulder_accessory',
 'Tirage de la charge le long du corps jusqu’au haut de la poitrine, qui sollicite les deltoïdes latéraux et les trapèzes.',
 ARRAY['Debout, barre devant les cuisses, mains un peu plus larges que les épaules.','Monter la barre près du corps en guidant avec les coudes, jusqu’au haut de la poitrine.','Redescendre lentement bras tendus.'],
 ARRAY['Prise large','Coudes à hauteur d’épaules au maximum'],
 ARRAY['Prise serrée et coudes au-dessus des épaules','Continuer malgré une douleur à l’avant de l’épaule'],
 'intermediate',false,'total',ARRAY['barbell','cable'],ARRAY['side_delts','traps'],ARRAY['front_delts','biceps']),

('Shrug','Haussement d’épaules (shrug)','shoulder_accessory',
 'Haussement des épaules avec une charge lourde dans les mains, qui isole le haut des trapèzes.',
 ARRAY['Debout, une charge dans chaque main ou une barre devant les cuisses, bras tendus.','Monter les épaules vers les oreilles, bras tendus.','Marquer un court arrêt en haut, puis redescendre lentement.'],
 ARRAY['Mouvement vertical','Bras tendus'],
 ARRAY['Faire rouler les épaules','Plier les coudes pour tirer la charge'],
 'beginner',false,'per_hand',ARRAY['dumbbell','barbell'],ARRAY['traps'],ARRAY['forearms']),

('Dumbbell pullover','Pullover à l’haltère','vertical_pull',
 'Descente d’un haltère derrière la tête, allongé sur un banc, qui sollicite les grands dorsaux et les pectoraux en position étirée.',
 ARRAY['Allongé sur un banc, un haltère tenu à deux mains au-dessus de la poitrine, coudes légèrement fléchis.','Descendre l’haltère derrière la tête jusqu’à sentir un étirement, côtes basses.','Ramener l’haltère au-dessus de la poitrine par le même trajet.'],
 ARRAY['Coudes fixes','Côtes basses'],
 ARRAY['Cambrer le bas du dos en position basse','Descendre plus loin que la mobilité d’épaule ne le permet'],
 'intermediate',false,'total',ARRAY['dumbbell','bench'],ARRAY['lats','chest'],ARRAY['triceps']),

('Band pull-apart','Écartement de bande devant la poitrine','horizontal_pull',
 'Écartement d’une bande élastique tenue bras tendus devant la poitrine, qui renforce l’arrière des épaules et le haut du dos.',
 ARRAY['Debout, bande tenue à hauteur de poitrine, bras tendus, mains à largeur d’épaules.','Écarter les mains sur les côtés en rapprochant les omoplates jusqu’à ce que la bande touche la poitrine.','Revenir lentement en gardant la bande tendue.'],
 ARRAY['Épaules basses','Retour lent'],
 ARRAY['Hausser les épaules','Cambrer pour finir le mouvement'],
 'beginner',false,'total',ARRAY['band'],ARRAY['rear_delts','upper_back'],ARRAY['traps']),

('Concentration curl','Curl concentré','arm_isolation',
 'Flexion du coude avec un haltère, assis, bras calé contre la cuisse, qui isole le biceps et limite l’élan.',
 ARRAY['Assis, jambes écartées, l’arrière du bras calé contre l’intérieur de la cuisse, bras tendu.','Fléchir le coude pour monter l’haltère vers l’épaule.','Redescendre lentement jusqu’au bras presque tendu.'],
 ARRAY['Bras immobile contre la cuisse','Descente contrôlée'],
 ARRAY['Décoller le bras de la cuisse','Redresser le buste pour aider la montée'],
 'beginner',true,'total',ARRAY['dumbbell'],ARRAY['biceps'],ARRAY[]::text[]),

('Triceps kickback','Extension triceps buste penché (kickback)','arm_isolation',
 'Extension du coude vers l’arrière avec un haltère, buste penché, qui isole les triceps en position raccourcie.',
 ARRAY['Buste penché, une main en appui, bras collé au corps, coude fléchi à 90°.','Tendre le coude vers l’arrière jusqu’au bras tendu.','Revenir lentement à 90° sans bouger le bras.'],
 ARRAY['Bras parallèle au sol','Coude fixe'],
 ARRAY['Balancer l’haltère','Laisser tomber le coude'],
 'beginner',true,'total',ARRAY['dumbbell'],ARRAY['triceps'],ARRAY[]::text[])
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
