-- Abyssbound online schema. Run in Supabase SQL Editor.
create extension if not exists pgcrypto;
create table if not exists public.profiles(
 id uuid primary key references auth.users(id) on delete cascade,
 username text not null unique check(username ~ '^[A-Za-z0-9_]{3,16}$'),
 display_name text not null,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table if not exists public.friend_requests(
 id uuid primary key default gen_random_uuid(),
 sender_id uuid not null references auth.users(id) on delete cascade,
 receiver_id uuid not null references auth.users(id) on delete cascade,
 status text not null default 'pending' check(status in('pending','accepted','declined')),
 created_at timestamptz not null default now(),
 unique(sender_id,receiver_id), check(sender_id<>receiver_id)
);
create table if not exists public.friendships(
 user_low uuid not null references auth.users(id) on delete cascade,
 user_high uuid not null references auth.users(id) on delete cascade,
 created_at timestamptz not null default now(),
 primary key(user_low,user_high), check(user_low<user_high)
);
create table if not exists public.parties(
 id uuid primary key default gen_random_uuid(),
 leader_id uuid not null references auth.users(id) on delete cascade,
 invite_code text not null unique default upper(substr(encode(gen_random_bytes(6),'hex'),1,8)),
 created_at timestamptz not null default now()
);
create table if not exists public.party_members(
 party_id uuid not null references public.parties(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 joined_at timestamptz not null default now(),
 primary key(party_id,user_id), unique(user_id)
);
create table if not exists public.party_messages(
 id bigint generated always as identity primary key,
 party_id uuid not null references public.parties(id) on delete cascade,
 sender_id uuid not null references auth.users(id) on delete cascade,
 body text not null check(length(body) between 1 and 1000),
 created_at timestamptz not null default now()
);
create index if not exists party_messages_history on public.party_messages(party_id,created_at);
create or replace function public.on_auth_user_created() returns trigger language plpgsql security definer set search_path=public as $$
declare uname text;
begin
 uname:=coalesce(new.raw_user_meta_data->>'username','Wanderer_'||substr(new.id::text,1,5));
 insert into public.profiles(id,username,display_name) values(new.id,uname,uname)
 on conflict(id) do nothing;
 return new;
end $$;
drop trigger if exists abyssbound_auth_profile on auth.users;
create trigger abyssbound_auth_profile after insert on auth.users for each row execute procedure public.on_auth_user_created();
create or replace function public.are_friends(a uuid,b uuid) returns boolean language sql stable security definer set search_path=public as $$
 select exists(select 1 from public.friendships where user_low=least(a,b) and user_high=greatest(a,b))
$$;
create or replace function public.send_friend_request(target_username text) returns void language plpgsql security definer set search_path=public as $$
declare target uuid;
begin
 select id into target from public.profiles where lower(username)=lower(target_username);
 if target is null then raise exception 'Player not found'; end if;
 if target=auth.uid() then raise exception 'You cannot add yourself'; end if;
 if public.are_friends(auth.uid(),target) then raise exception 'You are already friends'; end if;
 insert into public.friend_requests(sender_id,receiver_id,status)
 values(auth.uid(),target,'pending')
 on conflict(sender_id,receiver_id) do update set status='pending',created_at=now();
end $$;
create or replace function public.my_incoming_requests() returns table(request_id uuid,username text) language sql security definer set search_path=public as $$
 select r.id,p.username from public.friend_requests r join public.profiles p on p.id=r.sender_id
 where r.receiver_id=auth.uid() and r.status='pending' order by r.created_at
$$;
create or replace function public.respond_friend_request(request_id uuid,accept boolean) returns void language plpgsql security definer set search_path=public as $$
declare r public.friend_requests;
begin
 select * into r from public.friend_requests where id=request_id and receiver_id=auth.uid() and status='pending' for update;
 if not found then raise exception 'Request not found'; end if;
 update public.friend_requests set status=case when accept then 'accepted' else 'declined' end where id=request_id;
 if accept then insert into public.friendships(user_low,user_high) values(least(r.sender_id,r.receiver_id),greatest(r.sender_id,r.receiver_id)) on conflict do nothing; end if;
end $$;
create or replace function public.my_friends() returns table(id uuid,username text) language sql security definer set search_path=public as $$
 select p.id,p.username from public.friendships f join public.profiles p on p.id=case when f.user_low=auth.uid() then f.user_high else f.user_low end
 where f.user_low=auth.uid() or f.user_high=auth.uid() order by p.username
$$;
create or replace function public.create_party() returns public.parties language plpgsql security definer set search_path=public as $$
declare p public.parties;
begin
 if exists(select 1 from public.party_members where user_id=auth.uid()) then raise exception 'Leave your current party first'; end if;
 insert into public.parties(leader_id) values(auth.uid()) returning * into p;
 insert into public.party_members(party_id,user_id) values(p.id,auth.uid());
 return p;
end $$;
create or replace function public.join_party(code text) returns public.parties language plpgsql security definer set search_path=public as $$
declare p public.parties; n integer;
begin
 if exists(select 1 from public.party_members where user_id=auth.uid()) then raise exception 'You are already in a party'; end if;
 select * into p from public.parties where invite_code=upper(code);
 if not found then raise exception 'Invalid invite code'; end if;
 select count(*) into n from public.party_members where party_id=p.id;
 if n>=4 then raise exception 'Party is full (maximum 4 players)'; end if;
 insert into public.party_members(party_id,user_id) values(p.id,auth.uid());
 return p;
end $$;
create or replace function public.my_party() returns public.parties language plpgsql security definer set search_path=public as $$
declare p public.parties;
begin
 select pa.* into p from public.parties pa join public.party_members pm on pm.party_id=pa.id where pm.user_id=auth.uid() limit 1;
 return p;
end $$;
create or replace function public.is_party_member(target_party uuid) returns boolean language sql stable security definer set search_path=public as $$
 select exists(select 1 from public.party_members where party_id=target_party and user_id=auth.uid())
$$;
alter table public.profiles enable row level security;
alter table public.friend_requests enable row level security;
alter table public.friendships enable row level security;
alter table public.parties enable row level security;
alter table public.party_members enable row level security;
alter table public.party_messages enable row level security;
drop policy if exists "Authenticated users can find public player names" on public.profiles;
drop policy if exists "Users update their own profile" on public.profiles;
drop policy if exists "Users create their own profile" on public.profiles;
drop policy if exists "Users read their sent or received requests" on public.friend_requests;
drop policy if exists "Users read their friendships" on public.friendships;
drop policy if exists "Party members see their party" on public.parties;
drop policy if exists "Members see their roster" on public.party_members;
drop policy if exists "Members read party chat" on public.party_messages;
drop policy if exists "Members send party chat" on public.party_messages;
create policy "Authenticated users can find public player names" on public.profiles for select to authenticated using(true);
create policy "Users update their own profile" on public.profiles for update to authenticated using(id=auth.uid()) with check(id=auth.uid());
create policy "Users create their own profile" on public.profiles for insert to authenticated with check(id=auth.uid());
create policy "Users read their sent or received requests" on public.friend_requests for select to authenticated using(sender_id=auth.uid() or receiver_id=auth.uid());
create policy "Users read their friendships" on public.friendships for select to authenticated using(user_low=auth.uid() or user_high=auth.uid());
create policy "Party members see their party" on public.parties for select to authenticated using(public.is_party_member(id));
create policy "Members see their roster" on public.party_members for select to authenticated using(public.is_party_member(party_id));
create policy "Members read party chat" on public.party_messages for select to authenticated using(public.is_party_member(party_id));
create policy "Members send party chat" on public.party_messages for insert to authenticated with check(sender_id=auth.uid() and public.is_party_member(party_id));
revoke all on function public.is_party_member(uuid) from public, anon;
revoke all on function public.send_friend_request(text) from public, anon;
revoke all on function public.my_incoming_requests() from public, anon;
revoke all on function public.respond_friend_request(uuid,boolean) from public, anon;
revoke all on function public.my_friends() from public, anon;
revoke all on function public.create_party() from public, anon;
revoke all on function public.join_party(text) from public, anon;
revoke all on function public.my_party() from public, anon;
grant execute on function public.is_party_member(uuid) to authenticated;
grant execute on function public.send_friend_request(text) to authenticated;
grant execute on function public.my_incoming_requests() to authenticated;
grant execute on function public.respond_friend_request(uuid,boolean) to authenticated;
grant execute on function public.my_friends() to authenticated;
grant execute on function public.create_party() to authenticated;
grant execute on function public.join_party(text) to authenticated;
grant execute on function public.my_party() to authenticated;
grant select on public.profiles,public.friend_requests,public.friendships,public.parties,public.party_members,public.party_messages to authenticated;
grant insert, update on public.profiles to authenticated;
grant insert on public.party_messages to authenticated;
