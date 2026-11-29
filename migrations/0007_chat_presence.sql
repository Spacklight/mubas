-- Presence / typing indicators for chats
alter table conversation_members
  add column if not exists typing_until timestamptz;
alter table conversation_members
  add column if not exists recording_until timestamptz;
