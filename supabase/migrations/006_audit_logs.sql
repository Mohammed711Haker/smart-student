-- ============================================================
-- Migration 006: Audit logs
-- ============================================================

create table audit_logs (
  id uuid primary key default gen_random_uuid(),
  university_id uuid references universities(id) on delete set null,

  actor_clerk_user_id text,
  actor_name text,
  actor_role app_role,

  action text not null,
  entity_type text not null,
  entity_id uuid,

  before_data jsonb,
  after_data jsonb,

  ip_address text,
  created_at timestamptz not null default now()
);

create index idx_audit_logs_university on audit_logs(university_id, created_at desc);
create index idx_audit_logs_entity on audit_logs(entity_type, entity_id);
create index idx_audit_logs_actor on audit_logs(actor_clerk_user_id);

comment on table audit_logs is 'Append-only trail of administrative actions (create/update/delete) across the system. Written exclusively by server actions using the service role.';
