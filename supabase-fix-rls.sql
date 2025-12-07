-- 修复 Row Level Security 策略
-- 请在 Supabase SQL Editor 中运行此脚本

-- 方案 1：创建公开访问策略（推荐，更安全）
-- 如果表已经启用了 RLS，创建以下策略允许公开访问

-- 允许所有人读取
create policy "Allow public read access" 
on coffee_beans for select 
using (true);

-- 允许所有人插入
create policy "Allow public insert" 
on coffee_beans for insert 
with check (true);

-- 允许所有人更新
create policy "Allow public update" 
on coffee_beans for update 
using (true);

-- 允许所有人删除
create policy "Allow public delete" 
on coffee_beans for delete 
using (true);

-- 如果上面的策略创建失败（可能因为策略已存在），可以尝试删除后重新创建：
-- drop policy if exists "Allow public read access" on coffee_beans;
-- drop policy if exists "Allow public insert" on coffee_beans;
-- drop policy if exists "Allow public update" on coffee_beans;
-- drop policy if exists "Allow public delete" on coffee_beans;

-- 方案 2：如果不想使用 RLS，可以直接禁用（适合个人项目）
-- alter table coffee_beans disable row level security;

