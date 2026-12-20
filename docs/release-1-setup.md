# Release 1 setup checklist

1. Create/select a dedicated Supabase project (staging first).
2. Configure email confirmation and MFA policy for staff.
3. Register localhost and staging auth redirect URLs.
4. Configure transactional SMTP and validate deliverability.
5. Configure app hosting and environment variables via secret manager.
6. Review and replace draft migration with organization-aware schema and tested RLS.
7. Apply migrations in staging only.
8. Invite first owner using a trusted, one-time bootstrap process.
9. Test two customer accounts and one staff account, including direct API access attempts.
10. Promote to production only after backups, logging, and security tests.

Never paste service-role keys, database passwords, or SMTP passwords into a public repository.
