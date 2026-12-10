# Abyssbound

A desktop-first, dark fantasy roguelike with a hand-built 16-bit pixel-art direction inspired by classic handheld-era RPGs.

## Run the game

- Open `index.html` in a desktop browser.
- For the complete repository as a ZIP, use GitHub's **Code → Download ZIP**.
- The main game is a single HTML file. Its CSS and JavaScript are embedded; it does not load local script files or external fonts. It includes a storage fallback for restrictive `blob:` tabs.
- Keyboard controls: WASD / arrows to move, Space to attack, E to descend/interact, Q to drink a potion.

## Accounts and online features

Abyssbound uses Supabase for real accounts and shared social data. The repository does not contain a live backend project or credentials, so online registration cannot work until you connect your own Supabase project.

1. Create a Supabase project.
2. Open **SQL Editor** and run all of `supabase/schema.sql`.
3. In **Project Settings → API**, copy the Project URL and the public anon/publishable key. Never use a service-role or secret key in the browser.
4. Open the game. On the startup screen, paste the URL and public key, then register with an email, password, and unique username.
5. If email confirmation is enabled, confirm the email before logging in.

Once connected, the game supports Supabase Auth registration/login, persistent player usernames, username search, friend requests and acceptance, party creation and invite codes (up to four players), and party chat stored in PostgreSQL. Chat refreshes while its page is open.

Offline mode is available with a chosen local username, but it is a local profile only: it cannot search for friends or use shared party chat. It is not a cloud account.

## Security notes

- Passwords are handled by Supabase Auth; the game never writes raw passwords to its own tables.
- RLS protects profiles, friend requests, friendships, parties, party membership, and messages.
- Social RPC functions are restricted to authenticated users.
- Do not publish a service-role key.

## Current limits

The game is still an alpha. Online identity, friend requests, parties, and persistent party chat are connected through Supabase after setup. This build does **not** synchronize dungeon combat between players yet; a separate authoritative multiplayer game server is required for true co-op missions. No online service can be activated until the project owner supplies their own Supabase URL and public key.
