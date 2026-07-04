-- TripCanvas database schema
-- Run this in the Supabase SQL editor

-- ─── profiles ────────────────────────────────────────────────────────────────
create table if not exists public.profiles (
  id         uuid primary key references auth.users on delete cascade,
  full_name  text,
  avatar_url text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Auto-create profile on sign-up
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (
    new.id,
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ─── trips ───────────────────────────────────────────────────────────────────
create table if not exists public.trips (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  created_by uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.trips enable row level security;

-- ─── trip_members ─────────────────────────────────────────────────────────────
create table if not exists public.trip_members (
  id         uuid primary key default gen_random_uuid(),
  trip_id    uuid not null references public.trips(id) on delete cascade,
  user_id    uuid not null references public.profiles(id) on delete cascade,
  role       text not null default 'editor',
  created_at timestamptz not null default now(),
  unique(trip_id, user_id)
);

alter table public.trip_members enable row level security;

-- ─── widgets ─────────────────────────────────────────────────────────────────
create table if not exists public.widgets (
  id         uuid primary key default gen_random_uuid(),
  trip_id    uuid not null references public.trips(id) on delete cascade,
  type       text not null,
  position_x float not null default 0,
  position_y float not null default 0,
  width      float,
  height     float,
  data       jsonb not null default '{}'::jsonb,
  created_by uuid not null references public.profiles(id) on delete cascade,
  updated_at timestamptz not null default now()
);

alter table public.widgets enable row level security;

-- Auto-update updated_at
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists widgets_set_updated_at on public.widgets;
create trigger widgets_set_updated_at
  before update on public.widgets
  for each row execute procedure public.set_updated_at();

-- ─── trip_invites ─────────────────────────────────────────────────────────────
create table if not exists public.trip_invites (
  id         uuid primary key default gen_random_uuid(),
  trip_id    uuid not null references public.trips(id) on delete cascade,
  token      text not null unique,
  created_by uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz
);

alter table public.trip_invites enable row level security;

-- ─── RLS policies ─────────────────────────────────────────────────────────────

-- profiles: users can read all profiles, update only their own
create policy "profiles: read all"
  on public.profiles for select using (true);

create policy "profiles: update own"
  on public.profiles for update using (auth.uid() = id);

-- trips: members can read, owner can delete
create policy "trips: members can read"
  on public.trips for select using (
    exists (
      select 1 from public.trip_members
      where trip_id = trips.id and user_id = auth.uid()
    )
  );

create policy "trips: authenticated can insert"
  on public.trips for insert with check (auth.uid() = created_by);

create policy "trips: owner can update"
  on public.trips for update using (
    exists (
      select 1 from public.trip_members
      where trip_id = trips.id and user_id = auth.uid() and role = 'owner'
    )
  );

create policy "trips: owner can delete"
  on public.trips for delete using (created_by = auth.uid());

-- Security definer functions break the RLS self-reference cycle on trip_members.
-- Both must be security definer so the inner query runs without RLS applied.
create or replace function public.is_trip_member(p_trip_id uuid)
returns boolean language sql security definer stable as $$
  select exists (
    select 1 from public.trip_members
    where trip_id = p_trip_id and user_id = auth.uid()
  );
$$;

create or replace function public.is_trip_owner(p_trip_id uuid)
returns boolean language sql security definer stable as $$
  select exists (
    select 1 from public.trip_members
    where trip_id = p_trip_id and user_id = auth.uid() and role = 'owner'
  );
$$;

-- trip_members: members can read their own trip's membership
create policy "trip_members: members can read"
  on public.trip_members for select using (
    public.is_trip_member(trip_id)
  );

create policy "trip_members: authenticated can insert self"
  on public.trip_members for insert with check (user_id = auth.uid());

create policy "trip_members: owner can insert others"
  on public.trip_members for insert with check (
    public.is_trip_owner(trip_id)
  );

create policy "trip_members: owner can delete"
  on public.trip_members for delete using (
    public.is_trip_owner(trip_id)
  );

-- widgets: only trip members can read/write
create policy "widgets: members can read"
  on public.widgets for select using (
    exists (
      select 1 from public.trip_members
      where trip_id = widgets.trip_id and user_id = auth.uid()
    )
  );

create policy "widgets: members can insert"
  on public.widgets for insert with check (
    exists (
      select 1 from public.trip_members
      where trip_id = widgets.trip_id and user_id = auth.uid()
    )
    and auth.uid() = created_by
  );

create policy "widgets: members can update"
  on public.widgets for update using (
    exists (
      select 1 from public.trip_members
      where trip_id = widgets.trip_id and user_id = auth.uid()
    )
  );

create policy "widgets: members can delete"
  on public.widgets for delete using (
    exists (
      select 1 from public.trip_members
      where trip_id = widgets.trip_id and user_id = auth.uid()
    )
  );

-- trip_invites: members can read, owner can insert/delete
create policy "trip_invites: members can read"
  on public.trip_invites for select using (
    exists (
      select 1 from public.trip_members
      where trip_id = trip_invites.trip_id and user_id = auth.uid()
    )
  );

create policy "trip_invites: owner can insert"
  on public.trip_invites for insert with check (auth.uid() = created_by);

create policy "trip_invites: owner can delete"
  on public.trip_invites for delete using (auth.uid() = created_by);

-- ─── Helper RPCs ──────────────────────────────────────────────────────────────

-- Inserts trip + owner member atomically (security definer bypasses the
-- RLS chicken-and-egg where the trip has no members when .select() runs)
create or replace function public.create_trip(p_name text)
returns uuid language plpgsql security definer as $$
declare
  v_trip_id uuid;
begin
  insert into public.trips (name, created_by)
  values (p_name, auth.uid())
  returning id into v_trip_id;

  insert into public.trip_members (trip_id, user_id, role)
  values (v_trip_id, auth.uid(), 'owner');

  return v_trip_id;
end;
$$;

-- ─── Realtime ─────────────────────────────────────────────────────────────────
-- Enable realtime on widgets table (run in Supabase dashboard or via CLI)
-- alter publication supabase_realtime add table public.widgets;
