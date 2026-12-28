create table if not exists client_portals (
  client_user_id text primary key,
  email text not null unique,
  owner_user_id text not null,
  retainer_id text not null,
  updated_at timestamptz not null default now()
);

create index if not exists client_portals_owner_idx on client_portals (owner_user_id);
