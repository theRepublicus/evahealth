# Chinese study review

Run python cn_content.py from the repo root after each registry refresh. Compare the actual English text, including eligibility and conditional ages. Translate the three patient fields in source order for both scripts, preserving qualifiers, alternatives and negatives. Update each source hash only after retranslation. Missing or changed records fall back without stale Chinese copy. Approval is specific to the exact translation, script and source. Run python build.py, python check.py and python performance.py, then run tests/chinese.py from public using Playwright.

## Private full text

Install the ANZCTR reader dependencies, opencc-python-reimplemented, ctranslate2 and sentencepiece. Use the extracted Argos English-Chinese 1.9 package from https://argos-net.com/v1/translate-en_zh-1_9.argosmodel and the corresponding breast.xls and coded.xls ANZCTR exports. Keep the following output outside the repository. Use a fresh directory per source version.

    python scripts/cn_drafts.py /private/exports /private/translate-en_zh-1_9 /private/drafts
    python scripts/cn_quality.py /private/translate-en_zh-1_9 /private/drafts
    python scripts/cn_review.py /private/drafts /private/Eva-Chinese-Clinical-Review.html

A bilingual oncology clinician should compare each brief with the full English record, then check both full translations against each English passage, including unflagged text. Check section boundaries, drugs, units, numbers, exclusions, exceptions, timing, AND/OR and omissions. Record unresolved issues under Changes requested. Export progress before closing. Resume with the same version only. Retain prior exports privately and reconcile unchanged edits by study ID and source version. Full translations stay private even when a brief passes.

## Sign-off

Use a reviewer handle, no patient data. Ready for sign-off applies to both scripts of one brief. A maintainer verifies the clinician's identity and scoped approval of the exact text on a review PR before running the following on its branch. The workbook cannot authenticate reviewers.

    python scripts/cn_signoff.py /private/progress.json STUDY_ID --reviewer HANDLE --attestation PR_NUMBER

Compare the staged change with the attested text and current English. Require independent maintainer confirmation before merge. Never automate approval or commit exports, raw drafts or notes.
