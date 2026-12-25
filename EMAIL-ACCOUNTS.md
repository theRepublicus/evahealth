# Eva patient accounts

## Release status

This branch is disabled by default. It adds email verification to the finder, independently of the forum. The production trial directory and quiz remain open to guests. No live email, deployment or cloud database is required for the browser tests.

## Activation checklist

1. Choose a dedicated Supabase staging project in Sydney. Confirm the region, provider terms, retention, costs and data handling before creating a production project. Keep patient data out of staging.
2. Apply the migration in supabase/migrations. Run supabase/tests/account_isolation.sql on a disposable staging database. Confirm two real test identities cannot read or write each other's data, forge an owner, change revisions directly, or read as anonymous. Check advisors. The rollback test uses synthetic auth rows.
3. Enable Supabase email OTP. Require confirmed emails, disable anonymous users and unused providers. Use the six-digit token template in both signup confirmation and magic link settings. Set short expiry, server-side send and verification limits and review abuse protection before launch. The client resend timer is only a UX control. Check replay and expired codes on staging.
4. Verify a sending domain in Resend, publish the provider's DNS records and configure custom SMTP in Supabase Auth using the provider credentials. Keep all privileged keys in the appropriate provider consoles. Use a generic subject such as “Your Eva sign-in code”. Include only the code, expiry and advice to ignore an unrequested message. Do not include study details, tracking pixels or patient information. Check delivery to controlled addresses with approval.
5. Deploy delete-eva-account with the supplied function configuration. Set EVA_ORIGIN to the exact staging origin. It checks the caller with getUser and re-verifies a fresh code for that identity before deletion. Check expired, missing and wrong-account credentials and verify cascading removal. Use a separate production instance and the canonical production origin.
6. Put only the project URL and sb_publishable_ key in account.js on staging. Rebuild with python build_finder.py in a clean checkout. Verify account.js, account.css and next-steps.js are included in the site. Run the existing tests, then repeat with real staging OTP and two devices. Check that unrelated site rebuilds are excluded before merging.
7. Review consent, the site privacy notice, patient support and account recovery, provider access, logs and backup retention with the privacy owner. Verify no health data, tokens or email addresses enter analytics. Review script trust across the entire origin and token handling for sensitive data before production. Obtain approval before enabling uploads.

## What is stored

The finder keeps guest trials and opt-in answers separate. Users select any imports after verification. Saved trials merge by registry identifier. Existing synced answers win on conflicts. New saves sync while signed in. Health answers and postcode require opt-in. Turning answer sync off removes the server copy when the update succeeds. A revision mismatch blocks stale writes and offers a reload. Sync happens on sign-in, page load and changes. There is no live push or automatic offline queue.

The session uses tab-scoped sessionStorage and refreshes on demand. It does not offer a persistent shared-device login. Same-origin scripts can access session tokens. Review an HttpOnly cookie gateway and CSP before expanding to sensitive records. Local searches and follow-ups use separate per-account browser keys and do not sync. Deletion clears those keys on this browser. Device data on other browsers and guest copies must be cleared separately. Sign-out attempts to revoke the session and clears the tab even if offline.

## Test and release boundaries

Run python tests/email_accounts.py from the repo root with Playwright and Chromium. It injects a synthetic config and intercepts all provider requests. The tests exercise the browser contract only. Also run profile.py, shortlist.py, followups.py, section_banner.py and patient_journeys.py in tests, using the generated site root for routes such as /explore/.

Before enabling production, check translated consent and error messages, screen reader announcements, expiry and retry behaviour, offline edits, session restore and device sign-out. Compare the current main branch and rebuild any changed generated files. To disable the entry points, clear both public settings, rebuild and redeploy. Disable new signups at the provider if required and retain an account support and deletion path for existing users.

Forum linking and trial notification subscriptions are separate releases. Require proof of the current forum session and an explicit link action. Never infer identity from a display name. Do not expose email, patient answers or saved studies to public forum profiles. Notifications need independent opt-in and unsubscribe controls.
