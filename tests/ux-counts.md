# Eva finder counts

Read only ux_daily via the Eva visit counts project. Use the Sydney calendar and exclude 26 December 2026 (launch day). Each row holds day, device, event and visits. A visit starts at the first measured event in a tab and resets after 30 minutes without a measured action or at Sydney midnight. Mobile means a starting viewport up to 760 CSS px. The other group includes wide tablets. Storage restrictions, privacy settings, network failure and blocked requests reduce coverage. Counts are best effort.

- Divide list_then_view and list_save by list separately. Saving directly from a card can be a successful exit.
- Divide view_then_save, view_then_contact_open, view_then_contact_click and view_then_status_open by view separately. Ordered events can span different studies. Views include direct arrivals.
- Count save only after browser storage succeeds. Undo and removal do not count. Save includes both card and detail actions.
- contact_open is the direct team panel. contact_options means a phone or email link rendered. contact_click counts launching either link. No delivery or conversation is inferred.
- status_open and status_accepted measure the separate Eva status request. registry_contacts counts outbound links in enquiry panels. None proves team contact.
- Track absolute counts and rates per device. During sparse traffic, inspect task barriers before attributing a change. Missing observations are not evidence of a zero conversion rate.

Run python tests/ux_counts.py offline with Playwright. It intercepts all traffic. Never send test events to production.
