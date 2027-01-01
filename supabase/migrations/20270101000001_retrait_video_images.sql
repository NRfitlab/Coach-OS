-- Fiches d'exercices : retrait des liens vidéo et des images RepDB. Le geste vient de l'animation 3D (src/exercise-animations).
-- À appliquer APRÈS le déploiement du site et de la fonction athlete-session : leurs versions précédentes lisent ces colonnes.
-- Les 264 fichiers du bucket exercise-images se suppriment dans le tableau de bord (Storage) : Supabase refuse de les effacer en SQL.

-- Arrêt si une donnée étrangère à YouTube ou à RepDB a été saisie : rien ne serait alors supprimé.
do $$
begin
  if exists (select 1 from public.exercises where video_url is not null and video_url !~* '(youtube\.com|youtu\.be)') then
    raise exception 'video_url contient des liens autres que YouTube : à examiner avant suppression';
  end if;
  if exists (select 1 from public.exercises, unnest(image_paths) p where p not like 'repdb/%') then
    raise exception 'image_paths contient des images autres que RepDB : à examiner avant suppression';
  end if;
  if exists (select 1 from public.exercises where media_credit is not null and media_credit not ilike '%repdb%') then
    raise exception 'media_credit contient des crédits autres que RepDB : à examiner avant suppression';
  end if;
end $$;

drop policy if exists exercise_images_read on storage.objects;

alter table public.exercises
  drop column video_url,
  drop column image_paths,
  drop column media_credit;
