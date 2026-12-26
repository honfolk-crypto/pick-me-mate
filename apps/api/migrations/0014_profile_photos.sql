-- Profile pictures: one small square picture per account, kept apart so looking up a user stays light.
create table user_photos (
  user_id integer primary key references users(id) on delete cascade,
  mime text not null,
  data bytea not null,
  updated_at timestamptz not null default now()
);
