-- 0005_b2b_rls_and_storage.sql
-- Enable RLS on all Phase 2 tables and configure private B2B attachments storage

alter table buyers enable row level security;
alter table inquiries enable row level security;
alter table inquiry_notes enable row level security;
alter table inquiry_history enable row level security;
alter table rfqs enable row level security;
alter table quotations enable row level security;
alter table quotation_items enable row level security;
alter table contact_messages enable row level security;
alter table website_content enable row level security;
alter table media_assets enable row level security;
alter table admin_activity_logs enable row level security;
alter table store_settings enable row level security;

-- BUYERS
create policy "Admins manage buyers"
  on buyers for all
  using (is_admin())
  with check (is_admin());

create policy "Authenticated users can view own linked buyer profile"
  on buyers for select
  using (profile_id is not null and profile_id = auth.uid());

-- INQUIRIES (public writes go through rate-limited server route/action using service role)
create policy "Admins manage inquiries"
  on inquiries for all
  using (is_admin())
  with check (is_admin());

create policy "Admins manage inquiry notes"
  on inquiry_notes for all
  using (is_admin())
  with check (is_admin());

create policy "Admins manage inquiry history"
  on inquiry_history for all
  using (is_admin())
  with check (is_admin());

-- RFQS
create policy "Admins manage rfqs"
  on rfqs for all
  using (is_admin())
  with check (is_admin());

create policy "Authenticated users can view own rfqs"
  on rfqs for select
  using (profile_id is not null and profile_id = auth.uid());

-- QUOTATIONS & ITEMS
create policy "Admins manage quotations"
  on quotations for all
  using (is_admin())
  with check (is_admin());

create policy "Buyers can view own quotations"
  on quotations for select
  using (
    exists (
      select 1 from buyers b
      where b.id = buyer_id and b.profile_id = auth.uid()
    )
  );

create policy "Admins manage quotation items"
  on quotation_items for all
  using (is_admin())
  with check (is_admin());

create policy "Buyers can view own quotation items"
  on quotation_items for select
  using (
    exists (
      select 1 from quotations q
      join buyers b on b.id = q.buyer_id
      where q.id = quotation_id and b.profile_id = auth.uid()
    )
  );

-- CONTACT MESSAGES
create policy "Admins manage contact messages"
  on contact_messages for all
  using (is_admin())
  with check (is_admin());

-- WEBSITE CONTENT
create policy "Public can view published website content"
  on website_content for select
  using (is_published = true or is_admin());

create policy "Admins manage website content"
  on website_content for insert
  with check (is_admin());

create policy "Admins update website content"
  on website_content for update
  using (is_admin())
  with check (is_admin());

create policy "Admins delete website content"
  on website_content for delete
  using (is_admin());

-- MEDIA ASSETS
create policy "Public can view media assets"
  on media_assets for select
  using (true);

create policy "Admins manage media assets"
  on media_assets for insert
  with check (is_admin());

create policy "Admins update media assets"
  on media_assets for update
  using (is_admin())
  with check (is_admin());

create policy "Admins delete media assets"
  on media_assets for delete
  using (is_admin());

-- ADMIN ACTIVITY LOGS (append-only for admins)
create policy "Admins can view activity logs"
  on admin_activity_logs for select
  using (is_admin());

create policy "Admins can insert activity logs"
  on admin_activity_logs for insert
  with check (is_admin());

-- STORE SETTINGS
create policy "Public can read general store settings"
  on store_settings for select
  using (key = 'general' or is_admin());

create policy "Admins manage store settings"
  on store_settings for all
  using (is_admin())
  with check (is_admin());

-- PRIVATE STORAGE BUCKET FOR B2B INQUIRY / RFQ ATTACHMENTS
insert into storage.buckets (id, name, public)
values ('b2b-attachments', 'b2b-attachments', false)
on conflict (id) do update set public = false;

create policy "Admins can read b2b attachments"
  on storage.objects for select
  using (bucket_id = 'b2b-attachments' and public.is_admin());

create policy "Admins can upload b2b attachments"
  on storage.objects for insert
  with check (bucket_id = 'b2b-attachments' and public.is_admin());

create policy "Admins can delete b2b attachments"
  on storage.objects for delete
  using (bucket_id = 'b2b-attachments' and public.is_admin());
