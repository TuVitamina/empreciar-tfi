-- Ejecutar como postgres en el editor SQL de Supabase.
-- La instalación empieza con la lista de administradoras vacía.
begin;

create schema if not exists empreciar_admin_private;
revoke all on schema empreciar_admin_private from public, anon, authenticated;

create table if not exists empreciar_admin_private.administradoras (
  user_id uuid primary key references auth.users(id) on delete cascade
);

alter table empreciar_admin_private.administradoras enable row level security;
revoke all on table empreciar_admin_private.administradoras from public, anon, authenticated;

create or replace function public.empreciar_panel_admin(p_offset integer default 0)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $func$
declare
  resultado jsonb;
begin
  if not exists (
    select 1
    from empreciar_admin_private.administradoras
    where user_id = (select auth.uid())
  ) then
    raise exception 'Acceso reservado a administración' using errcode = '42501';
  end if;

  with cuentas as (
    select id, email as correo, created_at as alta, last_sign_in_at as ultimo_ingreso,
      raw_user_meta_data -> 'perfil_empreciar' as perfil,
      raw_user_meta_data -> 'devolucion_empreciar' as devolucion
    from auth.users
    where is_anonymous is not true
  ), datos as (
    select id, correo, alta, ultimo_ingreso, actividades,
      case when jsonb_typeof(perfil -> 'nombre') = 'string'
        then nullif(left(btrim(perfil ->> 'nombre'), 100), '') end as nombre,
      case when jsonb_typeof(perfil -> 'otra_actividad') = 'string'
        then nullif(left(btrim(perfil ->> 'otra_actividad'), 250), '') end as otra_actividad,
      case when devolucion ->> 'calificacion' in ('1', '2', '3', '4', '5')
        then (devolucion ->> 'calificacion')::integer end as calificacion,
      case when jsonb_typeof(devolucion -> 'comentario') = 'string'
        and devolucion ->> 'calificacion' in ('1', '2', '3', '4', '5')
        then nullif(left(btrim(devolucion ->> 'comentario'), 500), '') end as comentario
    from cuentas
    cross join lateral (
      select coalesce(array_agg(distinct actividad order by actividad), array[]::text[]) as actividades
      from (
        select case etiqueta
          when 'Cine, video y animación' then 'Cine, video, animación, producción audiovisual y filmmaker'
          when 'Producción audiovisual y filmmaker' then 'Cine, video, animación, producción audiovisual y filmmaker'
          when 'Audiovisual y cine' then 'Cine, video, animación, producción audiovisual y filmmaker'
          when 'Artes visuales e ilustración' then 'Artes visuales, ilustración y fotografía'
          when 'Fotografía' then 'Artes visuales, ilustración y fotografía'
          when 'Artes visuales (incluye ilustración y fotografía)' then 'Artes visuales, ilustración y fotografía'
          when 'Gastronomía de identidad, proyectos culinarios y pastelería artesanal' then 'Gastronomía, proyectos culinarios y pastelería artesanal'
          when 'Gastronomía' then 'Gastronomía, proyectos culinarios y pastelería artesanal'
          when 'Otra actividad' then 'Otra actividad o proyecto'
          else etiqueta
        end as actividad
        from (
          select left(btrim(elemento.valor #>> '{}'), 250) as etiqueta
          from jsonb_array_elements(
            case when jsonb_typeof(perfil -> 'actividades') = 'array'
              then perfil -> 'actividades' else '[]'::jsonb end
          ) as elemento(valor)
          where jsonb_typeof(elemento.valor) = 'string'
        ) as etiquetas
        where etiqueta <> ''
      ) as normalizadas
    ) as selecciones
  ), sectores as (
    select actividad, count(*) as cantidad
    from datos cross join lateral unnest(actividades) as sector(actividad)
    group by actividad
  ), pagina as (
    select id, correo, alta, ultimo_ingreso, nombre, actividades, otra_actividad, calificacion, comentario
    from datos
    order by ultimo_ingreso desc nulls last, alta desc, id
    limit 25 offset greatest(coalesce(p_offset, 0), 0)
  )
  select jsonb_build_object(
    'cuentas', count(*),
    'ingresaron_7_dias', count(*) filter (where ultimo_ingreso >= now() - interval '7 days'),
    'perfiles', count(*) filter (
      where nombre is not null or cardinality(actividades) > 0 or otra_actividad is not null
    ),
    'devoluciones', count(calificacion),
    'promedio', round(avg(calificacion), 1),
    'sectores', coalesce((select jsonb_agg(to_jsonb(s) order by cantidad desc, actividad) from sectores s), '[]'::jsonb),
    'personas', coalesce((select jsonb_agg(to_jsonb(p) - 'id' order by ultimo_ingreso desc nulls last, alta desc, id) from pagina p), '[]'::jsonb)
  ) into resultado
  from datos;

  return resultado;
end;
$func$;

revoke execute on function public.empreciar_panel_admin(integer) from public, anon, authenticated;
grant execute on function public.empreciar_panel_admin(integer) to authenticated;
notify pgrst, 'reload schema';

commit;

-- Después de verificar el ID de usuaria en Authentication > Users,
-- ejecutar por separado con el UUID de la cuenta Google de Jimena:
-- insert into empreciar_admin_private.administradoras (user_id)
-- values ('UUID_DE_LA_CUENTA_DE_JIMENA') on conflict do nothing;
