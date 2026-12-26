# SYNRGY Intelligence — Product 001: Audit + Building Record
**Status:** Design checkpoint 01 / implementation planning only  
**Date:** 2026-12-26  
**Market:** Residential first; commercial/BMS extensibility preserved  
**Pilot service:** Home Performance Assessment ($599 test hypothesis; not published pricing)

## Product goal
Reduce time and errors in paid residential assessments, retain evidence and assumptions, and deliver an approved, reproducible report. Do not implement scanning, automated simulation, live BMS controls, or external SaaS licensing in v1.

## Existing system audit (live project synrgy-dev)
- Platform branch: `feature/release-1-platform`, React 19, TypeScript, Vite, Supabase JS, React Router.
- Existing frontend routes in `src/main.tsx`: admin command center, CRM/leads, inquiries, customers, properties, requests, appointments, assessments; customer overview, properties, requests, appointments, documents, assessments.
- Supabase public tables (11): staff_members, organizations, organization_members, properties, leads, service_requests, tasks, appointments, assessments, assessment_findings, website_inquiries. All show RLS enabled; staff_members contains one row; remaining business tables show zero rows.
- Existing `assessments` status check: draft/in_progress/review/completed. Desired lifecycle (ready, changes_requested, approved, delivered, closed) requires migration, mapping, and authorization review; do not rename statuses blindly.
- Existing `assessment_findings`: category, severity, observation, recommendation, estimated_annual_savings. Lacks explicit evidence provenance, confidence, and approval linkage.
- Existing role model: staff_members owner/admin/technician; organization_members owner/manager/member; customer role is derived in frontend. Dedicated reviewer permission not yet established.
- Website inquiry Edge Function active (version 2; JWT verification disabled by design for public form). Check abuse controls, input validation, and end-to-end delivery.
- Supabase security advisor flags leaked-password protection disabled. Current policies broadly grant all staff cross-organization access through private.is_staff(); appropriate for a single SYNRGY operator today but incompatible with external contractor tenancy without redesign.
- Public marketing site is on main branch, separate from platform branch. Avoid accidental merges.

## User journeys
1. Admin qualifies lead and creates/links customer, property, request, appointment.
2. Technician receives assigned assessment, records scope/consent, captures evidence and measurements.
3. Technician marks sections complete, explicitly distinguishes not_inspected/not_applicable/inaccessible.
4. Review checks completeness, sources, measurement units, findings, and unsupported savings claims.
5. Authorized reviewer approves immutable report version; customer sees only released version.
6. Customer receives follow-up; assessment history remains available.

## Assessment form specification
| Section | Required | Optional / conditional | Validation |
|---|---|---|---|
| Intake | property, visit date, primary concerns, consent status | occupant schedule, utility release | no visit without required authorization |
| Property | dwelling type, approximate area, area unit, fuel types | year built, floors | area > 0; estimates flagged |
| Utility | availability, fuel/meter scope, source | start/end, quantity, unit, cost | start < end, quantity >= 0, no overlap without explanation |
| Envelope | inspection disposition, observations, access limits | openings, insulation evidence, surface temps | uninspected not equivalent to pass |
| HVAC | inspection disposition, equipment type, observed state | nameplate, thermostat settings, runtime | no inferred capacity from delta-T alone |
| Measurements | value, unit, location, timestamp, method, instrument | calibration, conditions | reject incompatible units; source required |
| Findings | observation, severity, confidence, evidence refs | hypotheses, recommended test, savings | no unreviewed verified claims |
| Report | scope, exclusions, version, reviewer, approval | follow-up | no delivery before approval |

## Proposed additive domain model (design, not migrations)
Reuse `organizations`, `organization_members`, `properties`, `service_requests`, `appointments`, `assessments`, `assessment_findings`. Add after review:
- `spaces` (property_id, parent_id, floor, name, area, units)
- `building_equipment` (property_id, space_id, type, make/model, status, installed_at)
- `assessment_templates` and `assessment_responses` (template_version, key, answer, disposition, timestamps)
- `measurement_instruments`, `measurements` (units, method, source, timestamp, accuracy, calibration)
- `utility_meters`, `utility_intervals` (fuel, units, period, provenance)
- `media_assets` (private bucket key, uploader, property, assessment, evidence references)
- `finding_evidence` (finding_id, source_type/id, confidence, hypothesis vs observation)
- `report_versions` (assessment_id, content hash, reviewer, approved_at, delivered_at, immutable artifact)
- `audit_events` (actor, target, action, time, change summary)
All tables: UUID keys, timestamps, tenant association, scoped RLS, referential constraints and export/retention policy.

## Roles and permissions
Admin: operations and assignments. Technician: assigned jobs only. Reviewer: explicit permission for approval. Homeowner: authorized property and released reports only. Platform support: audited, exceptional access. Never trust client-provided role or user_metadata. Review and test RLS policies for tenant separation and report release.

## Reports
Sections: summary, scope, property, concerns, utility, envelope, HVAC, measurements, evidence-backed findings, prioritized recommendations, limitations, appendices. Draft watermarked. Approval binds exact data/model/template versions and artifact hash; amendments create a new version.

## Service economics and pilot
$599 selling price; illustrative 5 hours × $45 plus $55 other direct costs = $319 contribution / 53.3% margin before overhead. Record actual time, travel, equipment depreciation, acquisition costs, report QA time, customer satisfaction for five pilots. Do not publish until validated.

## Release gates
- Five pilot assessments; no lost drafts; clear missing-data states.
- Cross-tenant/unauthorized access tests, secure private attachments.
- Measurements and units tested; no invented observations.
- Approval/revision immutability and report delivery authorization tested.
- Mobile/keyboard/poor-network testing; no safety-critical field prompts.
- Password recovery tested end-to-end and leaked-password protection reviewed.

## Implementation order (not started)
1. Reconcile existing UI, schema, migrations and auth; fix login/password recovery and security issues.
2. Finalize templates and technician workflows with actual pilot service scope.
3. Add property spaces/equipment, field responses, measurements, evidence and private media.
4. Add review and immutable report delivery.
5. Run pilots, measure unit economics and revise before Capture/Simulate.

## Explicit hold
No database migration, production deployment, software suite code, pricing publication, or live customer data changes authorized by this planning document.
