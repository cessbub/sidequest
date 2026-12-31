-- The second card Gemini writes for the same answer. Swap uses it. Empty when
-- Gemini didn't write a usable one. Run this once, after 0001_init.sql.
-- People can read their own, and only the server can write it.
alter table public.quests add column spare jsonb;
