# Abyssbound

A dark-fantasy, pixel-art roguelike prototype for **desktop browsers**.

## Run it
Open `index.html` in a desktop browser, or enable GitHub Pages for this repository (Settings → Pages → Deploy from a branch → `main` → `/ (root)`). The game is also packaged as a single-file build: its scripts and visual styling are embedded, with no external font or script downloads, so it can run from a `blob:` tab when the browser allows storage for that tab.

## Current prototype
- Top-down dungeon exploration with randomly generated chambers.
- Keyboard movement, melee combat, enemies, drops, health potions, XP, and leveling.
- Character Forge with selectable hairstyles, colors, outfits, accessories, and titles.
- Equipment armory with shard purchases, weapon attack bonuses, and armor damage reduction.
- Boss encounters every five floors, with named bosses, an enraged second phase, retaliation attacks, a dedicated health bar, and rare boss gear/title rewards.\n- Randomized floor-scaled weapon and armor drops with Common, Uncommon, Rare, and Epic tiers; collect drops from the dungeon floor and equip them in Inventory. Deeper floors improve drop odds and stats.\n- Repeatable bounty reward every five creature defeats: 40 XP and 15 shards.
- Inventory, mission, friends, party-chat, and settings screens.
- Local browser autosave using `localStorage`.

## Controls
- Move: WASD or arrow keys
- Attack: Space (or move into an enemy)
- Interact / descend: E
- Use health potion: Q

## Important status
This is the first **local playable prototype**. Local saves stay in the same browser profile on the same computer; they are not cloud accounts. The friends list, cross-device accounts, persistent online chat, party invites, and live co-op are interface placeholders until a backend is configured.

## Online backend plan
The planned backend is Supabase:
1. Supabase Auth for accounts (never store raw passwords in game tables).
2. PostgreSQL tables with Row Level Security for profiles, friend requests, parties, party membership, and chat.
3. Supabase Realtime for online chat and presence.
4. A small authoritative game-session service will be needed for synchronized co-op combat; the static GitHub Pages site alone cannot host live multiplayer sessions.

See `supabase/schema.sql` for the initial database schema. Do not put a Supabase service-role key in browser code. Only the project's public anon/publishable key belongs in the frontend, protected by RLS.

## Desktop-first
The game is designed for a computer with a keyboard. Mobile support is not a project requirement.
