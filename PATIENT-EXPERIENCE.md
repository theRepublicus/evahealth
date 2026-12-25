# Can I find someone who understands?

Eva Health homepage review · 25 December 2026 · Australian English site

## Main finding

A visitor could find the Forum link, but the homepage offered very little help deciding whether to enter. The main route asked for a postcode. The next sections emphasised institutions and trials. The explorer organised choices by Tools and Research, with support last among six tools. None of those labels explained whether someone could read quietly or find a conversation about their situation.

## Patient tasks and changes

| Patient need | What got in the way | Change and acceptance check |
| --- | --- | --- |
| I want to hear from someone in my situation | A generic Forum link gave no indication of topics | Connect with others moves focus to a section directly after the hero. Three links open discussions on diagnosis, treatment and metastatic breast cancer. |
| I am not ready to tell my story | No indication of whether visitors could read without posting | Explain that reading requires no sign-in. A signed-out request returned the main post and at least one reply in a sampled thread in each featured space. |
| I would rather talk privately | Support was inside the tool directory | Link to [BCNA’s helpline](https://www.bcna.org.au/helpline/) for current hours and callback options. The [BCNA Online Network](https://www.bcna.org.au/online-network/) is a separate service with its own registration. |
| My appointment is soon | The three checkboxes in the preview did not carry into the printable list | The homepage now opens the working planner in one click. The explorer shows examples without throwaway checkboxes. Test that selecting a question enables print. |
| I want to find a study now | A longer support flow could delay the original task | Keep postcode, national search, All Studies and Guided Quiz available before the support section. Tools and research retain their own [directory](https://evahealth.com.au/explore/). |

## Community availability

Public guest feed snapshot, first response for each topic. These are counts of discussion posts returned, not verified patients. Team posts and replies are not proof of a diverse community.

| Forum topic | Posts | Posts with replies |
| --- | ---: | ---: |
| Newly diagnosed | 3 | 3 |
| Treatment and side effects | 2 | 2 |
| Metastatic breast cancer | 1 | 1 |
| Daily life | 1 | 0 |
| Carers | 1 | 0 |
| Clinical trials | 1 | 0 |
| After treatment | 0 | 0 |

Use topic links without publishing names, excerpts or implied endorsements. Avoid claiming immediate replies. Recheck these destinations if conversations are removed or sign-in requirements change. Prioritise after-treatment and carer support for community development.

## Method and limits

This was a product walkthrough with public guest checks and automated browser tests. No patient interviews or patient outcome measurements were conducted. The tests in tests/support_home.py cover keyboard focus, topic links, page width and the appointment planner at 320, 390, 768 and 1440 pixels. Tests in tests/explorer.py exercise the separate tool and research panels.

Next, invite patients and carers to try three tasks without prompting them where to go. Ask them to find a relevant conversation without joining, find private support and prepare one appointment question. Observe first clicks, time to reach support, unexpected sign-in requests and whether they understand what is public. Ask what felt reassuring or isolating. Avoid collecting diagnoses or post content in analytics.

## Study results decision · 25 December 2026

Keep the patient actions focused on **View study** and **Save**. Do not build a study comparison feature, selection bar, side-by-side view or comparison export. Keep individual study summaries and saved studies available. Run the regression in `tests/compare.py` when changing study cards or list views.
