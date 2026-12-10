-- Abyssbound initial social schema (Supabase PostgreSQL)
-- Run in the Supabase SQL Editor after creating a project.
-- Auth identities/password handling remain in Supabase Auth.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique check (char_length(username) between 3 and 20),
  display_name text not null default 'Wanderer',
  avatar_key text not null default 'wanderer_01',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.friend_requests (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references auth.users(id) on delete cascade,
  receiver_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','accepted','declined','cancelled')),
  created_at timestamptz not null default now(),
  unique(sender_id, receiver_id),
  check (sender_id <> receiver_id)
);

create table if not exists public.friendships (
  user_low uuid not null references auth.users(id) on delete cascade,
  user_high uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_low, user_high),
  check (user_low < user_high)
);

create table if not exists public.parties (
  id uuid primary key default gen_random_uuid(),
  leader_id uuid not null references auth.users(id) on delete cascade,
  name text not null default 'Adventuring Party',
  invite_code text not null unique default encode(gen_random_bytes(6), 'hex'),
  created_at timestamptz not null default now()
);

create table if not exists public.party_members (
  party_id uuid not null references public.parties(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (party_id, user_id)
);

create table if not exists public.party_messages (
  id uuid primary key default gen_random_uuid(),
  party_id uuid not null references public.parties(id) on delete cascade,
  sender_id uuid not null references auth.users(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);

create index if not exists party_messages_party_created_idx
  on public.party_messages (party_id, created_at desc);
create index if not exists friend_requests_receiver_status_idx
  on public.friend_requests (receiver_id, status);

-- Automatically add a party creator as its first member.
create or replace function public.add_party_leader_as_member()
returns trigger
language plpgsql
security definer
set search_path = public
as $
begin
  insert into public.party_members (party_id, user_id)
  values (new.id, new.leader_id)
  on conflict do nothing;
  return new;
end;
$;

drop trigger if exists party_leader_membership on public.parties;
create trigger party_leader_membership
after insert on public.parties
for each row execute function public.add_party_leader_as_member();

-- Helper avoids recursive RLS policies on party_members.
create or replace function public.is_party_member(target_party uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.party_members
    where party_id = target_party and user_id = auth.uid()
  );
$$;

alter table public.profiles enable row level security;
alter table public.friend_requests enable row level security;
alter table public.friendships enable row level security;
alter table public.parties enable row level security;
alter table public.party_members enable row level security;
alter table public.party_messages enable row level security;

-- Profiles: authenticated users can view usernames for friend discovery;
-- each player can only edit their own profile.
create policy "Profiles visible to signed-in users"
on public.profiles for select to authenticated using (true);
create policy "Players create own profile"
on public.profiles for insert to authenticated with check (id = auth.uid());
create policy "Players update own profile"
on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

create policy "Users see requests they sent or received"
on public.friend_requests for select to authenticated
using (sender_id = auth.uid() or receiver_id = auth.uid());
create policy "Users send friend requests as themselves"
on public.friend_requests for insert to authenticated
with check (sender_id = auth.uid() and receiver_id <> auth.uid());
create policy "Receiver responds to request"
on public.friend_requests for update to authenticated
using (receiver_id = auth.uid() or sender_id = auth.uid())
with check (receiver_id = auth.uid() or sender_id = auth.uid());

create policy "Friends can view their friendship"
on public.friendships for select to authenticated
using (user_low = auth.uid() or user_high = auth.uid());

create policy "Party members can view their parties"
on public.parties for select to authenticated
using (leader_id = auth.uid() or public.is_party_member(id));
create policy "Signed-in users create parties as leader"
on public.parties for insert to authenticated
with check (leader_id = auth.uid());
create policy "Party leader can update party"
on public.parties for update to authenticated
using (leader_id = auth.uid()) with check (leader_id = auth.uid());
create policy "Party leader can delete party"
on public.parties for delete to authenticated
using (leader_id = auth.uid());

create policy "Members can view party roster"
on public.party_members for select to authenticated
using (user_id = auth.uid() or public.is_party_member(party_id));
-- Membership inserts are intentionally not open to clients. Add members
-- through a trusted invite-code validation function (to be implemented).
create policy "Users can leave themselves"
on public.party_members for delete to authenticated
using (user_id = auth.uid());

create policy "Party members can read chat"
on public.party_messages for select to authenticated
using (public.is_party_member(party_id));
create policy "Party members can send as themselves"
on public.party_messages for insert to authenticated
with check (sender_id = auth.uid() and public.is_party_member(party_id));

-- Enable Realtime for chat and presence-related membership updates.
alter publication supabase_realtime add table public.party_messages;
alter publication supabase_realtime add table public.party_members;

-- IMPORTANT:
-- Friend acceptance -> canonical friendship creation, invite-code validation,
-- account invite-only registration, rate limits, and authoritative co-op game
-- sessions should be implemented with trusted server-side functions before
-- opening the service to other players. Do not rely on client-side checks.
