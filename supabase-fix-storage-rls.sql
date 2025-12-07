-- 修复 Storage Bucket 的 Row Level Security 策略
-- 请在 Supabase SQL Editor 中运行此脚本

-- 为 bean-images bucket 创建公开访问策略

-- 允许所有人读取文件
create policy "Allow public read access"
on storage.objects for select
using (bucket_id = 'bean-images');

-- 允许所有人上传文件
create policy "Allow public upload"
on storage.objects for insert
with check (bucket_id = 'bean-images');

-- 允许所有人更新文件
create policy "Allow public update"
on storage.objects for update
using (bucket_id = 'bean-images');

-- 允许所有人删除文件
create policy "Allow public delete"
on storage.objects for delete
using (bucket_id = 'bean-images');

-- 如果上面的策略创建失败（可能因为策略已存在），可以尝试删除后重新创建：
-- drop policy if exists "Allow public read access" on storage.objects;
-- drop policy if exists "Allow public upload" on storage.objects;
-- drop policy if exists "Allow public update" on storage.objects;
-- drop policy if exists "Allow public delete" on storage.objects;

