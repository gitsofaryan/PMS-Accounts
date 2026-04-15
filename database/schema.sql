-- Create a secure table for storing user profiles related to Supabase Auth
create table public.profiles (
  id uuid references auth.users not null primary key,
  full_name text,
  role text default 'student',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Turn on Row Level Security (RLS)
alter table public.profiles enable row level security;

-- Policies for profiles
create policy "Users can view their own profile." on profiles
  for select using (auth.uid() = id);

create policy "Users can update their own profile." on profiles
  for update using (auth.uid() = id);

-- Function to handle new user signups
create function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data->>'full_name');
  return new;
end;
$$ language plpgsql security definer;

-- Trigger to call handle_new_user when an auth.user is created
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();


-- Create clients table with Finexo-enhanced columns
create table public.clients (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users not null,
  name text not null, -- Legal Name
  trade_name text,
  gst_number text,
  pan text,
  state text,
  status text default 'Active', -- 'Active', 'Cancelled', 'Suspended'
  type text default 'Regular', -- 'Regular', 'Composition'
  registration_date date,
  address text,
  compliance_score numeric(5, 2) default 100.00,
  last_synced_at timestamp with time zone,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.clients enable row level security;

create policy "Users can view their own clients" on clients
  for select using (auth.uid() = user_id);
create policy "Users can insert their own clients" on clients
  for insert with check (auth.uid() = user_id);
create policy "Users can update their own clients" on clients
  for update using (auth.uid() = user_id);
create policy "Users can delete their own clients" on clients
  for delete using (auth.uid() = user_id);


-- Create tasks table with compliance metadata
create table public.tasks (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users not null,
  client_id uuid references public.clients not null,
  title text not null, -- e.g. 'GSTR-1'
  description text,
  period text, -- e.g. 'Dec 2024'
  status text default 'Pending', -- 'Pending', 'In Progress', 'Completed', 'Not Required'
  due_date date,
  meta_data jsonb default '{}', -- Stores ARN, Filing Date, etc.
  category text, -- 'GST', 'Income Tax', 'MCA', 'Other'
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.tasks enable row level security;

create policy "Users can view their own tasks" on tasks
  for select using (auth.uid() = user_id);
create policy "Users can insert their own tasks" on tasks
  for insert with check (auth.uid() = user_id);
create policy "Users can update their own tasks" on tasks
  for update using (auth.uid() = user_id);
create policy "Users can delete their own tasks" on tasks
  for delete using (auth.uid() = user_id);


-- Create time_logs table
create table public.time_logs (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users not null,
  task_id uuid references public.tasks,
  hours_spent numeric(5, 2) not null,
  log_date date default CURRENT_DATE,
  notes text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.time_logs enable row level security;

create policy "Users can view their own time logs" on time_logs
  for select using (auth.uid() = user_id);
create policy "Users can insert their own time logs" on time_logs
  for insert with check (auth.uid() = user_id);
create policy "Users can update their own time logs" on time_logs
  for update using (auth.uid() = user_id);
create policy "Users can delete their own time logs" on time_logs
  for delete using (auth.uid() = user_id);


-- Create documents table (Document Management)
create table public.documents (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users not null,
  client_id uuid references public.clients not null,
  name text not null,
  category text, -- 'Registration', 'Returns', 'Audit', 'Other'
  file_path text, -- Mock path
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.documents enable row level security;

create policy "Users can manage their own documents" on documents
  for all using (auth.uid() = user_id);


-- Create dsc_records table (DSC Management)
create table public.dsc_records (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users not null,
  client_id uuid references public.clients not null,
  person_name text not null,
  expiry_date date not null,
  status text default 'Active', -- 'Active', 'Expired', 'Revoked'
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.dsc_records enable row level security;

create policy "Users can manage their own dsc records" on dsc_records
  for all using (auth.uid() = user_id);
