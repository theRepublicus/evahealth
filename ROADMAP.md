# Eva Health | Australian breast cancer trials

Help people find a relevant study, understand its requirements and check whether a particular hospital is accepting enquiries. Keep search free and ranking independent of sponsorship.

## Growth priority · Chinese-speaking patients and families

[Workstream #5](https://github.com/theRepublicus/evahealth/issues/5) starts in Sydney and Melbourne. Support both people looking for a trial and relatives preparing for an appointment.

1. **First release** — [Simplified Chinese](https://evahealth.com.au/zh/) and [Traditional Chinese](https://evahealth.com.au/zh-hant/), state filters, bilingual appointment questions, interpreter requests and local support links. Rebuild from the same study records as the English directory.
2. **Usability and review** — test with Mandarin and Cantonese speakers, including carers. Verify that users can locate a study, distinguish a listed site from an available place and print their questions. Have bilingual clinicians review the quiz, terminology and initial study summaries before publishing translations. Recheck translations when a registry record changes.
3. **Distribution** — prepare Chinese search pages, WeChat and Xiaohongshu educational posts, and a bilingual clinic handout. Seek feedback from CanCare, CanRevive and CCCIS before wider promotion. No affiliation implied.
4. **Expansion** — pathology explanations, verified clinician languages, shareable bilingual summaries and moderated community support.

Review aggregate search impressions, referring domains, study opens and print use weekly. Keep queries, diagnoses and identifiable information out of analytics.

## First four weeks

### [Week 1 · Reconcile Australian trial locations and recruitment status](https://github.com/theRepublicus/evahealth/issues/1)

Track each study and hospital independently. Separate confirmed openings, overdue reviews, conflicting evidence and missing hospital identities. Review ANZCTR records outside the finder without assuming a listed hospital has places.

### [Week 2 · Save searches and surface trial changes](https://github.com/theRepublicus/evahealth/issues/2)

Give patients a reason to return without exposing medical details. Start with opt-in alerts on this browser. Deliver off-device notifications only after explicit consent, unsubscribe and delivery tests.

### [Week 3 · Publish an Australian breast cancer trial observatory](https://github.com/theRepublicus/evahealth/issues/3)

Build on Eva’s trial access and screening tools. Publish dated trends that researchers and patient organisations can verify.

### [Week 4 · Pilot coordinator onboarding and referral follow-up](https://github.com/theRepublicus/evahealth/issues/4)

Start with one hospital and up to ten studies. Keep clinical data private and notification emails generic.

## Release baseline · 25 December 2026

The [review queue](https://evahealth.com.au/verification.html) covers 306 ClinicalTrials.gov locations across 74 studies and 49 ANZCTR locations across 14 studies. These 355 rows include 34 missing hospital names and one flagged local conflict in the snapshot. They are study–location pairs, not distinct hospitals or a count of open sites.

- Prioritise conflicting reports, then unnamed sites. Record dated evidence for each decision. Check for cross-registration before adding a study.
- The separate ANZCTR review list includes 76 of 441 catalogue records. They carry a recruiting label but are outside the finder. Check registration links, dates and Australian sites before inclusion. A state alone cannot confirm a hospital.
- Coordinator responses are due for review after 14 days and expire after 30. Keep expired, missing and current responses separate. A recent response can say paused or closed. ANZCTR rows are for review only until site identity and permissions are established.

## Saved searches

In [Trials](https://evahealth.com.au/trials.html), choose **Save search** and confirm browser storage. **Saved** compares up to ten searches against refreshed data when the user returns. Mark updates as read or delete the search. A shared browser exposes local answers to other users. Clearing filters preserves the searches. Clearing Eva data removes them.

Before adding email, require separate consent, verify the address, send neutral copy without medical details and test one-click unsubscribe, duplicate prevention and delivery failure. Keep patient details out of GitHub.

## Proposed 90-day measures

| Measure | Target | Definition |
| --- | ---: | --- |
| Coverage audit | 100% | Every in-scope Australian breast cancer registration from both feeds has a dated inclusion, exclusion or duplicate decision |
| Site verification | 80% | Share of named study–hospital pairs with a valid coordinator response under 30 days old |
| Coordinators | 50 | Verified people who have submitted a site review |
| Patients | 1,000 | Consenting registrations, counted once per account |
| Organic reach | 10,000 | Monthly unique visitors from organic search |
| Referring domains | 100 | Distinct external domains linking to Eva |
| Qualified enquiries | 100/month | Unique patient–study enquiries accepted for review |
| Enrolments | 10/month | Voluntarily reported enrolments, counted once per patient and study |

These are planning targets. Browser saves do not count as accounts. Report aggregate outcomes only. Revisit international studies, optional report uploads and concierge support after the Australian pilot.

## Release checks

Build with the README instructions. Run `python3 performance.py` and each script under `tests/` from the built site root with Playwright and Chromium installed. Confirm the verification queue loads both registries and the Saved tab handles repeat visits, partial feeds, acknowledgement and deletion.
