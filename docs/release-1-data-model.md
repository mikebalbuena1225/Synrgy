# Release 1 — Data model and security boundaries

## Entities
auth.users (identity); profiles (display data); organizations (households/businesses); organization_members (user, organization, role); property_access (optional granular access); properties; contacts (CRM, may not have a login); leads; opportunities; activities; tasks; service_requests; appointments; documents; audit_events; staff_members; staff_invites.

## Critical relationships
- User may belong to multiple organizations.
- Organization may own/manage multiple properties.
- Property retains historical assessments independent of changes in account contact.
- CRM contact is NOT automatically a login identity.
- A report/document is private until explicitly published to authorized recipients.
- Customer user cannot assign own organization role or staff role.

## Database design rules
- UUID primary keys, created_at and updated_at; normalized service tier enum.
- Tenant ownership through organization_id; indexes on tenant + status + dates.
- RLS on every tenant table and private storage objects.
- Trusted server functions for invitations, role changes, account merges and CRM transitions.
- Dedicated access checks for all mutations, not just SELECT.
- Audit sensitive writes and document publication.
- Enforce foreign key tenant consistency, not merely matching UUIDs in UI.
- No direct public INSERT on sensitive tables; anonymous intake through validated, rate-limited endpoint.
- Separate production and staging Supabase projects.

## Migration note
The existing supabase/migrations/0001_foundation.sql is a draft, NOT production ready. It is intentionally not deployed. Replace/reconcile it before applying migrations. Do not assume read-only RLS policies implement CRUD.
