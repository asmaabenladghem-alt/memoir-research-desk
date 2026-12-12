-- Memoir Research Desk: run this entire script in Supabase SQL Editor.
create table if not exists public.workspace_data (
  user_id uuid primary key references auth.users(id) on delete cascade,
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.workspace_data enable row level security;
drop policy if exists "Users can read their own workspace" on public.workspace_data;
create policy "Users can read their own workspace" on public.workspace_data for select to authenticated using (auth.uid() = user_id);
drop policy if exists "Users can create their own workspace" on public.workspace_data;
create policy "Users can create their own workspace" on public.workspace_data for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "Users can update their own workspace" on public.workspace_data;
create policy "Users can update their own workspace" on public.workspace_data for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('research-files', 'research-files', false, 52428800, array['application/pdf','application/vnd.openxmlformats-officedocument.wordprocessingml.document'])
on conflict (id) do update set public = false, file_size_limit = 52428800;

drop policy if exists "Users can view their own research files" on storage.objects;
create policy "Users can view their own research files" on storage.objects for select to authenticated using (bucket_id = 'research-files' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "Users can upload their own research files" on storage.objects;
create policy "Users can upload their own research files" on storage.objects for insert to authenticated with check (bucket_id = 'research-files' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "Users can delete their own research files" on storage.objects;
create policy "Users can delete their own research files" on storage.objects for delete to authenticated using (bucket_id = 'research-files' and (storage.foldername(name))[1] = auth.uid()::text);
