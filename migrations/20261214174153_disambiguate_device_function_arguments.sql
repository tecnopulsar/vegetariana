-- Parameter names matched column names, so register_device failed with 42702
-- and the app treated a signed-in member as someone without a household.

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
  where d.household_id = hid
    and d.device_key = register_device.device_key;

  if current_status is not null then
    return jsonb_build_object(
      'household_id', hid,
      'role', member_role,
      'status', current_status
    );
  end if;

  next_status := case when member_role = 'owner' then 'approved' else 'pending' end;
  insert into public.devices (household_id, user_id, device_key, label, platform, status)
  values (hid, uid, register_device.device_key, register_device.device_label, register_device.device_platform, next_status);

  return jsonb_build_object(
    'household_id', hid,
    'role', member_role,
    'status', next_status
  );
end;
$$;
