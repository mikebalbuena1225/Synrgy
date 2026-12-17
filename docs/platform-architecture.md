# SYNRGY Platform — Architecture & Delivery Plan

Status: planning foundation; NOT a deployed authentication system.

## Experiences
1. Public marketing website: existing static GitHub Pages site. Never embed service-role keys or private customer data.
2. Admin application: protected staff-only dashboard for leads, customers, properties, assessments, reports and assignments.
3. Customer application: authenticated customer access to their own properties, requests and *published* reports.

## Proposed stack
- React + TypeScript application for portals.
- Supabase Auth + PostgreSQL + private object storage, with Row Level Security (RLS).
- Server-side functions for privileged actions, email notifications, invitations and future billing integrations.
- Separate preview/staging and production environments; deployment requires configured secrets and an authenticated backend.

## Roles and access
- owner: full organization administration.
- admin: operational administration (no automatic access to production secrets).
- technician: assigned assessments and associated properties, subject to policy.
- customer: own profile, own property memberships, own requests and published deliverables.
- No role can be granted by editing client-visible user metadata.
- Account creation and role assignment are controlled by trusted server workflows.

## Core entities
- profiles: user identity and display preferences.
- organization_members: staff membership and role.
- customers: customer business records (may predate portal registration).
- customer_users: verified links between auth users and customer records.
- properties: buildings associated with customers.
- service_requests: lead/customer requests for one of four service tiers.
- assessments: jobs, visit dates, status, technician assignment.
- reports: draft/reviewed/published reports with private storage keys.
- audit_events: actor, action, target, timestamp.

## Four service tiers (canonical)
- Energy Checkup
- Energy Performance Assessment
- Advanced Energy Diagnostics
- Energy Optimization & Verification

## First milestone
1. Establish database and RLS policies, test with two separate customer accounts and a staff account.
2. Create authentication and password reset flows, plus email verification.
3. Build admin shell: customer and property CRUD, service request queue.
4. Build customer shell: account, properties, service requests, published reports.
5. Connect public inquiry form through a secure server endpoint with rate limiting, spam protection and consent.
6. Validate access boundaries, mobile UX, error states and backups before public rollout.

## Important security and operational rules
- GitHub Pages cannot host server-side authentication; use a hosted auth/database provider.
- Never commit Supabase service-role keys or other secrets to GitHub.
- Customer documents stay in private buckets with time-limited signed URLs issued after authorization.
- Public lead intake must not expose customer records or allow anonymous reads.
- Reports must remain inaccessible to customers until explicitly published.
- Support deletion/retention policies and log privileged actions.
- Do not create example accounts with known passwords in production.

## Deployment gates
- Backend project, app host, domain/subdomain and business contact email need to be selected/configured.
- Database migrations, security tests, auth redirect URLs, and SMTP/email delivery must be verified.
- Existing public website remains live during development; portals launch only after security testing.
