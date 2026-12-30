-- 4g : exercices de force complémentaires, lot 2 (15 fiches), rédaction originale, à relire.
-- Rejouable : un nom déjà présent parmi les exercices communs est ignoré.

with v(name, name_fr, movement, description, steps, cues, common_mistakes, level, unilateral, load_basis, equipment, primary_muscles, secondary_muscles) as (
values
('Banded row','Rowing à la bande','horizontal_pull',
 'Tirage d’une bande élastique vers le ventre, qui sollicite les dorsaux et le haut du dos sans machine.',
 ARRAY['Fixer la bande à hauteur du ventre ou la passer autour des pieds en position assise, bras tendus.','Tirer les mains vers le bas des côtes en rapprochant les omoplates.','Revenir lentement en gardant la bande tendue.'],
 ARRAY['Buste immobile','Coudes près du corps'],
 ARRAY['Hausser les épaules','Se laisser tirer par la bande au retour'],
 'beginner',false,'total',ARRAY['band'],ARRAY['lats','upper_back'],ARRAY['biceps','rear_delts']),

('Incline dumbbell curl','Curl incliné aux haltères','arm_isolation',
 'Flexion des coudes assis sur un banc incliné, bras en arrière du buste, qui sollicite les biceps en position étirée.',
 ARRAY['Assis sur un banc incliné de 45 à 60°, un haltère dans chaque main, bras pendants.','Fléchir les coudes sans avancer les bras.','Redescendre lentement jusqu’aux bras tendus.'],
 ARRAY['Dos plaqué au banc','Coudes fixes'],
 ARRAY['Avancer les coudes pendant la montée','Raccourcir la phase basse'],
 'intermediate',false,'per_hand',ARRAY['dumbbell','bench'],ARRAY['biceps'],ARRAY['forearms']),

('Reverse curl','Curl prise pronation','arm_isolation',
 'Flexion des coudes avec une barre tenue paumes vers le bas, qui sollicite les avant-bras et le brachio-radial.',
 ARRAY['Debout, barre devant les cuisses, paumes vers le sol, mains à largeur d’épaules.','Fléchir les coudes en gardant les poignets droits.','Redescendre lentement jusqu’aux bras tendus.'],
 ARRAY['Poignets droits','Coudes près du corps'],
 ARRAY['Laisser les poignets se casser vers le bas','Balancer le buste'],
 'beginner',false,'total',ARRAY['barbell'],ARRAY['forearms','biceps'],ARRAY[]::text[]),

('Reverse wrist curl','Extension des poignets avec charge','arm_isolation',
 'Extension des poignets avec une charge, avant-bras en appui, qui isole les extenseurs de l’avant-bras.',
 ARRAY['Assis, avant-bras posés sur les cuisses ou un banc, paumes vers le bas, poignets dans le vide.','Monter le dos des mains vers le haut le plus haut possible.','Redescendre lentement.'],
 ARRAY['Avant-bras immobiles','Charge légère'],
 ARRAY['Décoller les avant-bras du support','Utiliser une charge qui coupe l’amplitude'],
 'beginner',false,'total',ARRAY['barbell','dumbbell'],ARRAY['forearms'],ARRAY[]::text[]),

('Side-lying external rotation','Rotation externe allongé à l’haltère','shoulder_accessory',
 'Rotation externe de l’épaule allongé sur le côté avec un haltère léger, qui renforce la coiffe des rotateurs.',
 ARRAY['Allongé sur le côté, bras du dessus contre le corps, coude fléchi à 90°, avant-bras devant le ventre.','Monter l’avant-bras vers le plafond sans décoller le coude du corps.','Redescendre lentement.'],
 ARRAY['Coude contre le corps','Charge légère'],
 ARRAY['Tourner le buste pour monter la charge','Décoller le coude'],
 'beginner',true,'total',ARRAY['dumbbell'],ARRAY['rotator_cuff'],ARRAY['rear_delts']),

('Serratus punch','Poussée d’omoplate (dentelé antérieur)','shoulder_accessory',
 'Poussée de l’omoplate vers l’avant, bras tendu, qui isole le dentelé antérieur.',
 ARRAY['Allongé sur le dos, un haltère tenu bras tendu au-dessus de l’épaule, ou debout dos à une poulie.','Pousser la main plus loin en décollant l’omoplate, coude toujours tendu.','Revenir lentement en laissant l’omoplate se replacer.'],
 ARRAY['Coude tendu','Mouvement court'],
 ARRAY['Plier le coude et transformer le geste en développé','Hausser l’épaule vers l’oreille'],
 'beginner',true,'total',ARRAY['dumbbell','cable'],ARRAY['serratus'],ARRAY['chest']),

('Weighted neck curl','Flexion du cou lestée','shoulder_accessory',
 'Flexion du cou avec un disque léger posé sur le front, allongé sur un banc, qui renforce l’avant du cou.',
 ARRAY['Allongé sur le dos, tête dans le vide au bout du banc, disque léger sur une serviette posée sur le front, tenu à deux mains.','Rentrer le menton puis l’amener vers la poitrine.','Redescendre lentement jusqu’à l’alignement avec le buste. Arrêter en cas de douleur, de vertige ou de fourmillements.'],
 ARRAY['Charge très légère au départ','Mouvement lent'],
 ARRAY['Descendre la tête loin en arrière','Augmenter la charge trop vite'],
 'intermediate',false,'total',ARRAY['plate','bench'],ARRAY['neck'],ARRAY[]::text[]),

('Weighted neck extension','Extension du cou lestée','shoulder_accessory',
 'Extension du cou avec un disque léger posé derrière la tête, allongé sur le ventre, qui renforce l’arrière du cou.',
 ARRAY['Allongé sur le ventre, tête dans le vide au bout du banc, disque léger sur une serviette derrière la tête, tenu à deux mains.','Descendre lentement le menton vers la poitrine.','Relever la tête jusqu’à l’alignement avec le buste. Arrêter en cas de douleur, de vertige ou de fourmillements.'],
 ARRAY['Charge très légère au départ','Mouvement lent'],
 ARRAY['Relever la tête au-delà de l’alignement','Donner un à-coup pour lancer la charge'],
 'intermediate',false,'total',ARRAY['plate','bench'],ARRAY['neck'],ARRAY['traps']),

('Dumbbell side bend','Inclinaison latérale à l’haltère','core',
 'Inclinaison du buste sur le côté avec un haltère dans une main, qui sollicite les obliques.',
 ARRAY['Debout, un haltère dans une main, l’autre main derrière la tête ou sur la hanche.','S’incliner lentement du côté de l’haltère sans tourner le buste.','Remonter jusqu’à la verticale avec les obliques du côté opposé.'],
 ARRAY['Mouvement dans un seul plan','Bassin immobile'],
 ARRAY['Tenir un haltère de chaque côté, ce qui équilibre la charge','Se pencher vers l’avant'],
 'beginner',true,'total',ARRAY['dumbbell'],ARRAY['obliques'],ARRAY['lower_back']),

('Superman hold','Superman','core',
 'Maintien allongé sur le ventre, bras et jambes décollés du sol, qui renforce les lombaires et les fessiers sans matériel.',
 ARRAY['Allongé sur le ventre, bras tendus devant soi, regard vers le sol.','Décoller les bras, la poitrine et les jambes de quelques centimètres en serrant les fessiers.','Tenir 10 à 30 s en respirant, puis redescendre lentement.'],
 ARRAY['Nuque longue','Fessiers serrés'],
 ARRAY['Relever la tête et casser la nuque','Chercher la hauteur maximale en forçant sur les lombaires'],
 'beginner',false,'total',ARRAY['bodyweight'],ARRAY['lower_back','glutes'],ARRAY['upper_back']),

('Landmine rotation','Rotation à la landmine','core',
 'Rotation du tronc debout avec une barre ancrée à une extrémité, déplacée d’une hanche à l’autre, qui sollicite les obliques.',
 ARRAY['Debout face à l’ancrage, extrémité de la barre tenue à deux mains devant le visage, bras presque tendus.','Descendre la barre en arc de cercle vers une hanche en pivotant sur le pied arrière.','Ramener la barre au centre, puis descendre de l’autre côté.'],
 ARRAY['Bras presque tendus','Hanches et tronc tournent ensemble'],
 ARRAY['Plier les coudes pour ramener la barre','Tordre le bas du dos avec les pieds figés'],
 'intermediate',false,'total',ARRAY['barbell','landmine'],ARRAY['obliques'],ARRAY['abs','front_delts']),

('Renegade row','Rowing en planche (renegade row)','core',
 'Tirage alterné d’haltères en position de planche, qui sollicite le dos et oblige le tronc à résister à la rotation.',
 ARRAY['En planche, mains sur deux haltères stables, pieds plus larges que les hanches.','Tirer un haltère vers la hanche sans tourner le bassin.','Reposer l’haltère sous contrôle, puis changer de côté.'],
 ARRAY['Bassin parallèle au sol','Pieds écartés pour la stabilité'],
 ARRAY['Ouvrir le buste pour monter la charge','Utiliser des haltères ronds qui roulent'],
 'advanced',false,'per_hand',ARRAY['dumbbell'],ARRAY['abs','lats'],ARRAY['obliques','upper_back','biceps']),

('Machine crunch','Crunch à la machine','core',
 'Flexion du tronc contre résistance sur une machine, qui permet de charger les abdominaux de façon progressive.',
 ARRAY['Régler le siège pour aligner l’axe de la machine avec le milieu du tronc, saisir les poignées.','Enrouler le buste en rapprochant les côtes du bassin.','Revenir lentement sans relâcher la charge.'],
 ARRAY['Mouvement mené par les abdominaux','Expiration à la flexion'],
 ARRAY['Tirer avec les bras','Plier seulement les hanches'],
 'beginner',false,'total',ARRAY['machine'],ARRAY['abs'],ARRAY[]::text[]),

('Bicycle crunch','Crunch vélo','core',
 'Allongé sur le dos, le coude se rapproche du genou opposé en alternance, qui sollicite les abdominaux et les obliques.',
 ARRAY['Allongé sur le dos, mains aux tempes, jambes levées, genoux fléchis, omoplates décollées.','Tourner le buste pour rapprocher une épaule du genou opposé pendant que l’autre jambe se tend.','Changer de côté de façon continue et contrôlée.'],
 ARRAY['Bas du dos au sol','Rythme lent'],
 ARRAY['Tirer sur la nuque','Bouger les coudes sans tourner le buste'],
 'beginner',false,'total',ARRAY['bodyweight'],ARRAY['abs','obliques'],ARRAY['hip_flexors']),

('Lying leg raise','Relevé de jambes allongé','core',
 'Montée des jambes tendues, allongé sur le dos, qui sollicite les abdominaux et les fléchisseurs de hanche sans barre de traction.',
 ARRAY['Allongé sur le dos, jambes tendues, mains le long du corps ou sous le bassin.','Monter les jambes jusqu’à la verticale.','Redescendre lentement, en s’arrêtant avant que le bas du dos ne se creuse.'],
 ARRAY['Bas du dos au sol','Descente lente'],
 ARRAY['Creuser le bas du dos','Laisser tomber les jambes'],
 'beginner',false,'total',ARRAY['bodyweight'],ARRAY['abs','hip_flexors'],ARRAY[]::text[])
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
