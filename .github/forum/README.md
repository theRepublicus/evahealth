# Australian forum hosts

This job uses the public Eva forum forms. A push or manual run tests the public routes without writing. Scheduled publishing is gated by EVA_FORUM_ACTIVE and runs for 25 December 2026 through 23 January 2027 Sydney time. Set the variable to false to stop. The date check prevents publishing in future years.

## Set up

On a trusted computer with Chrome, Python 3.10+ and GitHub CLI signed into an account with access to Actions secrets, run from the repository root.

```sh
python -m pip install playwright==1.56.0
python .github/forum/configure.py
```

The helper opens separate registration windows for KateMakesLists, TeaWithMel and JustJules if requested. Save the sign-in keys in a password manager. Use the existing SarahM key and an officially provisioned EvaSupport key. The helper checks the profile match and sends keys via standard input to GitHub CLI. Never paste keys into issues, chat or workflow inputs. Existing secret names are skipped. Rotate an incorrect key in Actions settings.

Pause the original Eva forum hosts task before enabling publishing. Keep the separate nightly email task. Manual runs only test. Check the Actions history for successful publication. Inspect the live thread before any retry after an ambiguous write.

## Coverage

Seven scheduled checks per day, at 11 minutes past even hours from 8 am through 8 pm. The first visible page of unanswered threads gets priority. Up to two clear requests for links per check receive matching resources. Other questions need human attention via the forum and digest. No member text is sent to a model or printed in logs. Three discussion slots each day have one related follow-up from a different labelled host if nobody has replied. The workflow does not grant moderator status or bypass forum restrictions.

## Friday medicines discussions

The five clearly disclosed weekly hosts debut in the noon slot on 25 December, 1 January, 8 January, 15 January and 22 January. Set up each account once in advance using configure.py. EvaSupport can add the prepared follow-up two hours later if unanswered. Missing host keys skip that discussion. No treatment recommendations, first-person testimonials or unverified PBS cost claims are included.
