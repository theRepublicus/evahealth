# Eva patient journey audit · 25 December 2026

## Scope

Chromium layout checks covered 17 routes at 320, 390 and 1440 CSS pixels, including the homepage, listings, study detail, guided search, saved and recommended routes, tools, screening, care, travel, support, sources, both Chinese homepages and the community shell. These checks covered rendered layouts, including redirects. They did not exercise patient accounts or live community posting.

## Release checks

Nine of ten checks passed. This checklist measures task readiness. It does not estimate patient satisfaction or statistical confidence.

| Check | Result |
| --- | --- |
| Layout | No document overflow in 51 route and width checks |
| Results visibility | First trial starts within 560 px at four test widths. At 390 px it moved from 627 to 465 px, at 1440 px from 662 to 508 px |
| Optional questions | Patients can show and hide the questions, with focus following the action |
| Search | Enter focuses the result. Returning from a study restores the query and title focus |
| Study navigation | Direct mobile jumps reach requirements and site information, with contact visible after the site jump |
| Saved studies | Save and undo reflect state on cards even without a rotating hospital |
| Guided search | Extra explanation opens on demand |
| Tool directory | Tools open first. Back restores the selected tool |
| Appointment preparation | Selecting a question enables print and provides a mobile review shortcut. Removing the last question hides the shortcut |
| Independent patient task completion | Pending observation with patients, including assistive technology users |

Run tests/patient_journeys.py from the repository root with Chromium and Playwright. The interaction checks use widths 320, 390, 768 and 1440. No enquiry is submitted.

## Engagement learning

The initial forum sample had 21 visits, 15 with a conversation opened, six with a study opened and four with both. These are same-tab counts from the forum, not unique patients or an ordered funnel. They cannot establish a sitewide improvement.

The first pass reduced scrolling and made feedback visible. The second pass addressed losing context between the tools directory and appointment preparation. For the next comparison, measure unassisted success finding a site, saving a trial and reviewing questions, plus accidental activations and time to completion. Compare equivalent device groups. Check that optional questions remain discoverable. Treat forum activity as a separate indicator. No patient answers or search strings were added to telemetry.

## Follow-up · 26 December 2026

Checked 18 production routes at 320, 390 and 1440 CSS pixels. All 54 checks returned a page without horizontal document overflow. The check covered rendered content and excluded external services, posting, account updates and enquiries.

The category and Profile headers still occupied more space than Saved trials. The revised design shares a 58 px mobile and 72 px desktop minimum across four English headings, with a separate touch target for switching categories on narrow screens. Translations and zoomed text can expand the heading. Long study titles retain their own flexible layout.

The original first-result measurements above describe the first release. The follow-up also checks all four illustrations and dimensions in patient_journeys.py. Direct patient observation remains outstanding.

## Save feedback · 27 December 2026

The Spanish and both Chinese finders fell back to English after a save, removal or failed storage write. Translate the saved-list shortcut, removal notice, Undo and page-only warning in the existing language packs. Run tests/save_feedback.py at 320, 390, 768 and 1440 px. Require local persistence, removal, restoration, visible translated controls and a warning without a saved-list shortcut on storage failure. Keep English and event logic unchanged. This is a reproducible language fix. Its impact on patient behaviour is unknown.

## Phone-only handoff · 28 December 2026

PUMA and OPTIMA Young reception links showed email instructions and skipped the option event. Label the reception number, retain the availability question and count the rendered option once. The registry click selector also missed both ANZCTR panel formats. Mark only those contact links and keep registry events separate. Run tests/reception.py offline across four languages and widths with dialling and navigation prevented. Check destinations, target size, panel overflow, event order and deduplication. Treat contact option and registry counts across this release as different measurement coverage. No behavioural uplift inferred.

## Return from a direct study link · 29 December 2026

Results restored focus below the viewport when the linked study appeared further down the first page. After history restores scroll, centre the title only if it still has focus and is outside the viewport. Keep visible positions and result order unchanged. Run tests/return_focus.py offline at 320, 390, 768 and 1440 px with touch and keyboard. Check direct entry, list return and reopening separately. A direct view needs no list event. This corrects visibility without establishing a change in patient behaviour.

## Return to a featured study · 30 December 2026

Returning Home from a featured study restored scroll but lost the keyboard position. Restore focus to the same featured link when it is still present, without changing scroll or taking focus from an institution dialog. Run tests/home_return.py at 320, 390, 768 and 1440 pixels using touch and keyboard. Require the same card order, one direct view, no finder list event and Tab moving to the next card. This tests navigation only. The effect on study discovery is unknown.

## Remote-visit shortcut · 31 December 2026

The Spanish label fit on the fully styled homepage. A test that blocked home-sections.css exposed a fallback problem at 320 and 390 px. Allow the existing button to wrap within its container in the initial inline styles. Check tests/remote_button.py with and without the secondary stylesheet, across four languages and widths. Require a readable label, no horizontal scrolling and the same remote or local visit filter. This test does not establish the frequency of stylesheet failures or a change in patient behaviour.

## Site and contact labels · 1 January 2027

The translated study actions had English accessible names, and the separate team button omitted the selected hospital. Reference the visible action and hospital in the accessible name and translate the contact shortcut and registry controls. Run tests/contact_labels.py at four widths in English, Spanish and both Chinese scripts. Check changing hospitals, opening the status form without sending it, the reception number and the registry destination. Keep availability, consent and event logic unchanged. This is an accessibility check. Its effect on contact clicks is unknown.

## Keyboard access to the selected site · 2 January 2027

On wide screens the site appears beside the study guide but follows it in keyboard order. Show the existing translated site shortcut on keyboard focus above 950 px. In Chromium across 12 studies at 1440 px, the median from heading to first contact control fell from 25.5 to 6 keystrokes including Enter. The smaller widths kept one-tap access to the site. Run tests/contact_keyboard.py, tests/contact_labels.py and tests/forum_trials.py. Require unchanged hospital selection, no automatic contact dialog and no layout shift. Revert the wide-screen rule and rebuild if these fail. This measures navigation effort only.
