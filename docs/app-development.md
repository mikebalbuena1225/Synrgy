# SYNRGY React app (Release 1 branch)

The marketing website at the repository root is unchanged. The new portal app uses `index.app.html` so it can coexist during development.

## Local development

1. Install Node.js 20.19+ or 22.12+ and run `npm install`.
2. Copy `.env.example` to `.env.local`. Add the Supabase project URL and publishable key as `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`.
3. Run `npm run dev` and open `http://127.0.0.1:5173/index.app.html`.
4. Run `npm run build` to check types and compile.

## Status and limitations

- Login and sign-out use Supabase Auth, once configured.
- Staff roles are read from `staff_members`; customer membership from `customer_users` in the draft schema.
- No signup is exposed until secure invitations are implemented.
- Routes are UI convenience only; RLS must enforce every database permission.
- CRM/customer modules are explicitly empty placeholders; no CRUD is implemented yet.
- Password recovery request is wired, but the reset-password landing form still needs implementation before end-to-end use.
- No Supabase project, schema migration, or production deployment has been executed from this branch.
- The schema will be revised to organizations/memberships before onboarding real customers.
- Vite uses `VITE_` variables (not the earlier `NEXT_PUBLIC_` names in the generic template).
