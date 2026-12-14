-- Household, approved devices, recipes and the daily plan.
-- Membership checks are security definer so row level security does not recurse.

create table public.households (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  join_code text not null unique,
  owner_id text not null default auth.uid() references auth."user"(id) on delete cascade,
  diet_boundary text not null default 'lacto-ovo',
  typical_minutes integer not null default 30,
  default_servings integer not null default 1,
  budget_cents integer,
  budget_period text not null default 'month' check (budget_period in ('week', 'month')),
  created_at timestamptz not null default now()
);

create table public.household_members (
  household_id uuid not null references public.households(id) on delete cascade,
  user_id text not null references auth."user"(id) on delete cascade,
  role text not null check (role in ('owner', 'member')),
  created_at timestamptz not null default now(),
  primary key (household_id, user_id)
);

create table public.devices (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  user_id text not null references auth."user"(id) on delete cascade,
  device_key text not null,
  label text not null,
  platform text not null check (platform in ('web', 'apk')),
  status text not null check (status in ('pending', 'approved', 'revoked')),
  created_at timestamptz not null default now(),
  unique (household_id, device_key)
);

create index devices_household_idx on public.devices (household_id);

create table public.taste_items (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  kind text not null check (kind in ('excluded', 'disliked', 'liked')),
  name text not null,
  name_key text not null,
  unique (household_id, kind, name_key)
);

create table public.recipes (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  title text not null,
  meal_type text not null check (meal_type in ('breakfast', 'lunch', 'dinner', 'snack')),
  servings integer not null default 1,
  prep_minutes integer,
  cook_minutes integer,
  total_minutes integer,
  steps jsonb not null default '[]'::jsonb,
  equipment jsonb not null default '[]'::jsonb,
  plate_tags jsonb not null default '[]'::jsonb,
  adaptation_note text,
  status text not null default 'to-try' check (status in ('draft', 'to-try', 'staple', 'archived')),
  rating integer check (rating is null or (rating >= 1 and rating <= 5)),
  favorite boolean not null default false,
  source_kind text not null default 'manual' check (source_kind in ('paste', 'url', 'manual')),
  source_url text,
  source_snapshot text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index recipes_household_idx on public.recipes (household_id);

create table public.ingredient_lines (
  id uuid primary key default gen_random_uuid(),
  recipe_id uuid not null references public.recipes(id) on delete cascade,
  household_id uuid not null references public.households(id) on delete cascade,
  position integer not null,
  quantity numeric,
  unit text not null check (unit in ('g', 'kg', 'ml', 'l', 'unit', 'tbsp', 'tsp', 'cup', 'to-taste')),
  name text not null,
  name_key text not null,
  optional boolean not null default false,
  profile_match text not null default 'unknown' check (profile_match in ('compatible', 'adapt', 'unknown')),
  unit_needs_review boolean not null default false,
  note text
);

create index ingredient_lines_recipe_idx on public.ingredient_lines (recipe_id);
create index ingredient_lines_name_idx on public.ingredient_lines (household_id, name_key);

create table public.adjustments (
  id uuid primary key default gen_random_uuid(),
  recipe_id uuid not null references public.recipes(id) on delete cascade,
  household_id uuid not null references public.households(id) on delete cascade,
  summary text not null,
  applied boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.meal_plan_entries (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  plan_date date not null,
  slot text not null check (slot in ('breakfast', 'lunch', 'dinner', 'snack')),
  recipe_id uuid not null references public.recipes(id) on delete cascade,
  servings integer not null default 1,
  outcome text not null default 'planned' check (outcome in ('planned', 'cooked', 'skipped')),
  unique (household_id, plan_date, slot)
);

create or replace function public.is_household_member(hid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.household_members m
    where m.household_id = hid
      and m.user_id = (select auth.uid())
  );
$$;

create or replace function public.is_household_owner(hid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.household_members m
    where m.household_id = hid
      and m.user_id = (select auth.uid())
      and m.role = 'owner'
  );
$$;

alter table public.households enable row level security;
alter table public.household_members enable row level security;
alter table public.devices enable row level security;
alter table public.taste_items enable row level security;
alter table public.recipes enable row level security;
alter table public.ingredient_lines enable row level security;
alter table public.adjustments enable row level security;
alter table public.meal_plan_entries enable row level security;

create policy households_select on public.households for select to authenticated
  using (public.is_household_member(id));
create policy households_update on public.households for update to authenticated
  using (public.is_household_owner(id))
  with check (public.is_household_owner(id));

create policy members_select on public.household_members for select to authenticated
  using (public.is_household_member(household_id));

create policy devices_select on public.devices for select to authenticated
  using (public.is_household_member(household_id));
create policy devices_update on public.devices for update to authenticated
  using (public.is_household_owner(household_id))
  with check (public.is_household_owner(household_id));

create policy taste_select on public.taste_items for select to authenticated
  using (public.is_household_member(household_id));
create policy taste_insert on public.taste_items for insert to authenticated
  with check (public.is_household_member(household_id));
create policy taste_delete on public.taste_items for delete to authenticated
  using (public.is_household_member(household_id));

create policy recipes_select on public.recipes for select to authenticated
  using (public.is_household_member(household_id));
create policy recipes_insert on public.recipes for insert to authenticated
  with check (public.is_household_member(household_id));
create policy recipes_update on public.recipes for update to authenticated
  using (public.is_household_member(household_id))
  with check (public.is_household_member(household_id));
create policy recipes_delete on public.recipes for delete to authenticated
  using (public.is_household_member(household_id));

create policy ingredients_select on public.ingredient_lines for select to authenticated
  using (public.is_household_member(household_id));
create policy ingredients_insert on public.ingredient_lines for insert to authenticated
  with check (public.is_household_member(household_id));
create policy ingredients_update on public.ingredient_lines for update to authenticated
  using (public.is_household_member(household_id))
  with check (public.is_household_member(household_id));
create policy ingredients_delete on public.ingredient_lines for delete to authenticated
  using (public.is_household_member(household_id));

create policy adjustments_select on public.adjustments for select to authenticated
  using (public.is_household_member(household_id));
create policy adjustments_insert on public.adjustments for insert to authenticated
  with check (public.is_household_member(household_id));
create policy adjustments_update on public.adjustments for update to authenticated
  using (public.is_household_member(household_id))
  with check (public.is_household_member(household_id));
create policy adjustments_delete on public.adjustments for delete to authenticated
  using (public.is_household_member(household_id));

create policy plan_select on public.meal_plan_entries for select to authenticated
  using (public.is_household_member(household_id));
create policy plan_insert on public.meal_plan_entries for insert to authenticated
  with check (public.is_household_member(household_id));
create policy plan_update on public.meal_plan_entries for update to authenticated
  using (public.is_household_member(household_id))
  with check (public.is_household_member(household_id));
create policy plan_delete on public.meal_plan_entries for delete to authenticated
  using (public.is_household_member(household_id));

grant select, update on public.households to authenticated;
grant select on public.household_members to authenticated;
grant select, update on public.devices to authenticated;
grant select, insert, delete on public.taste_items to authenticated;
grant select, insert, update, delete on public.recipes to authenticated;
grant select, insert, update, delete on public.ingredient_lines to authenticated;
grant select, insert, update, delete on public.adjustments to authenticated;
grant select, insert, update, delete on public.meal_plan_entries to authenticated;
grant usage, select on all sequences in schema public to authenticated;

revoke all on function public.is_household_member(uuid) from public;
revoke all on function public.is_household_owner(uuid) from public;
grant execute on function public.is_household_member(uuid) to authenticated;
grant execute on function public.is_household_owner(uuid) to authenticated;

create or replace function public.create_household(
  household_name text,
  device_key text,
  device_label text,
  device_platform text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid text := (select auth.uid());
  hid uuid;
  code text;
  existing uuid;
begin
  if uid is null then
    raise exception 'not_authenticated';
  end if;
  select household_id into existing from public.household_members where user_id = uid limit 1;
  if existing is not null then
    return public.register_device(device_key, device_label, device_platform);
  end if;

  for i in 1..5 loop
    code := upper(substr(md5(random()::text || clock_timestamp()::text || i::text), 1, 8));
    begin
      insert into public.households (name, join_code, owner_id)
      values (coalesce(nullif(trim(household_name), ''), 'Casa'), code, uid)
      returning id into hid;
      exit;
    exception when unique_violation then
      hid := null;
    end;
  end loop;

  if hid is null then
    raise exception 'could_not_create_household';
  end if;

  insert into public.household_members (household_id, user_id, role) values (hid, uid, 'owner');
  insert into public.devices (household_id, user_id, device_key, label, platform, status)
  values (hid, uid, device_key, device_label, device_platform, 'approved');

  insert into public.taste_items (household_id, kind, name, name_key) values
    (hid, 'excluded', 'Carne', 'carne'),
    (hid, 'excluded', 'Pollo', 'pollo'),
    (hid, 'excluded', 'Cerdo', 'cerdo'),
    (hid, 'excluded', 'Pescado', 'pescado'),
    (hid, 'excluded', 'Atún', 'atun');

  return jsonb_build_object('household_id', hid, 'role', 'owner', 'status', 'approved', 'join_code', code);
end;
$$;

create or replace function public.join_household(
  code text,
  device_key text,
  device_label text,
  device_platform text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid text := (select auth.uid());
  hid uuid;
  existing uuid;
begin
  if uid is null then
    raise exception 'not_authenticated';
  end if;
  select household_id into existing from public.household_members where user_id = uid limit 1;
  if existing is not null then
    return public.register_device(device_key, device_label, device_platform);
  end if;

  select id into hid from public.households where join_code = upper(trim(code));
  if hid is null then
    raise exception 'invalid_join_code';
  end if;

  insert into public.household_members (household_id, user_id, role) values (hid, uid, 'member');
  insert into public.devices (household_id, user_id, device_key, label, platform, status)
  values (hid, uid, device_key, device_label, device_platform, 'pending');

  return jsonb_build_object('household_id', hid, 'role', 'member', 'status', 'pending');
end;
$$;

create or replace function public.register_device(
  device_key text,
  device_label text,
  device_platform text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid text := (select auth.uid());
  hid uuid;
  member_role text;
  current_status text;
  next_status text;
begin
  if uid is null then
    raise exception 'not_authenticated';
  end if;

  select m.household_id, m.role into hid, member_role
  from public.household_members m
  where m.user_id = uid
  limit 1;

  if hid is null then
    return jsonb_build_object('household_id', null);
  end if;

  select d.status into current_status
  from public.devices d
  where d.household_id = hid and d.device_key = device_key;

  if current_status is not null then
    return jsonb_build_object(
      'household_id', hid,
      'role', member_role,
      'status', current_status
    );
  end if;

  next_status := case when member_role = 'owner' then 'approved' else 'pending' end;
  insert into public.devices (household_id, user_id, device_key, label, platform, status)
  values (hid, uid, device_key, device_label, device_platform, next_status);

  return jsonb_build_object(
    'household_id', hid,
    'role', member_role,
    'status', next_status
  );
end;
$$;

revoke all on function public.create_household(text, text, text, text) from public;
revoke all on function public.join_household(text, text, text, text) from public;
revoke all on function public.register_device(text, text, text) from public;
grant execute on function public.create_household(text, text, text, text) to authenticated;
grant execute on function public.join_household(text, text, text, text) to authenticated;
grant execute on function public.register_device(text, text, text) to authenticated;
