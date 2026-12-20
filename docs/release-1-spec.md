# SYNRGY Release 1 — Product Specification

Status: development; not deployed.

## Goal
Deliver a secure, working admin CRM and customer portal connected to one property-centered database. Existing GitHub Pages marketing site remains unchanged.

## Admin navigation
Overview, Leads, Pipeline, Customers, Contacts, Properties, Service Requests, Appointments, Tasks, Documents, Staff, Settings, Audit.

## Customer navigation
Home, My Properties, Request Service, Appointments, Documents, Account & Security.

## Roles
Owner, Admin, Technician, Customer. Authorization must be enforced server-side and through RLS; hiding navigation is not authorization.

## CRM lifecycle
New -> Contacted -> Qualified -> Proposal -> Won/Lost. A won opportunity may generate a service request or project. Every lead has source, owner, status, next-action date, notes, created/updated timestamps. Contact records are distinct from authenticated user identities.

## Account model
An identity (auth user) can be a member of one or more customer organizations. Organizations have properties; membership and property grants determine access. Staff permissions are separate from customer memberships. Unregistered leads can exist without authentication.

## Service tiers
Energy Checkup; Energy Performance Assessment; Advanced Energy Diagnostics; Energy Optimization & Verification.

## Release 1 acceptance tests
- Staff can sign in with MFA and see authorized admin screens.
- Customer can register/invite, verify email, recover password, and view only their organization's properties.
- Staff can create/edit customer, contact, lead, property, and follow-up task.
- Website inquiry reaches CRM without publicly exposing customer records; spam and rate limiting implemented.
- Customer can request service and see request status.
- Staff can schedule an appointment; customer can view it.
- Staff can upload a private document and publish it to a specific customer; another customer cannot retrieve it.
- All privileged actions have audit events.
- Two independent test customer accounts cannot read or modify each other's data via API or storage.
- No service-role secret in frontend bundle or repository.
- Empty states, loading, validation, permission errors and mobile layouts tested.
- Database backup and restore drill completed before production onboarding.

## Development sequence
1. Backend project configuration and secure env variables.
2. Schema revision for organizations, memberships, CRM, RLS and storage.
3. Authentication and staff/customer route guards.
4. Admin CRM screens and server mutations.
5. Customer portal screens and service request flow.
6. File permissions, email, audit and end-to-end tests.
7. Staging QA and production deployment.

## Supabase information needed
- Project URL and publishable/anon key (not passwords or service-role keys in chat).
- Preferred deployment domain and hosting provider.
- First admin email for invitation (provided securely during setup).
- Auth redirect and SMTP settings.
