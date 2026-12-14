# AI 2032 technical and content review

13 December 2026 | Private playtest build

## Decision

Proceed with the five-person opening test. Use the same player file for everyone. The first two decisions are ready for observation. Before the full-game study, review how strongly two incident scenarios reward one response. Keep that review separate from any revision prompted by the opening test.

This review covers all seven scheduled decisions and all three possible interruptions. A single game contains eight turns. No participant feedback is included.

## What changed

| Area | Finding and action |
| --- | --- |
| Opening | The start button ended 736 pixels down a 320-pixel-wide screen. Shorter text and a more compact header brought it to 537 pixels, within a 568-pixel screen. At 375 pixels wide, it moved from 658 to 484 pixels. The title and metadata now use the playable dates, 2027 to 2032. |
| First decision | The question had made testing and waiting sound like the only options. It now also mentions protecting organisations. The evidence panel attributes the historical incident to the company that reported it and separates that report from the fictional case. |
| Open release | Defined model weights, clarified restrictions on copies and distinguished asking allies to agree from securing their agreement. |
| Biology result | Described the limits of the research in plain language and separated the study from the fictional risk judgement. |
| Graduate hiring | Replaced “The Graduate Collapse” with “The Fall in Graduate Hiring”. The invented UK figure is labelled. The evidence distinguishes a US hiring gap from a claim about its cause. The bulletin now distinguishes 15 seconds of captions from roughly 17 seconds with speech. |
| Election | “The Election Recording” leaves authenticity open. The earlier title called it a deepfake before the forecast. The emergency rules option now says it is a proposal. |
| Unexplained test results | The heading and forecast let players consider both intentional behaviour and a testing artefact. |
| Final decision | Clarified the limits of a successful test. If deployment never occurs, the forecast table and copied summary identify the hypothetical outcome. The JSON summary adds an optional hypothetical flag on that row. A delay that later reverses counts as deployment. |
| Cyber and biological incidents | Removed unsupported claims about what would have prevented either event. The forecast questions now match the October 2032 deadline. Preserved all seven recorded lines. |
| Warning | Removed the suggestion that the warning was false. The evidence explains the cost of acting and the risk of waiting. |
| Debrief | The engine uses zero as a placeholder before it starts tracking an event. Showing this as a rise from 0% falsely implied causation. The debrief now identifies the first estimate, keeps comparisons between genuine estimates and separates hypothetical events from actual luck. |
| Accessibility and recovery | Kept signed decisions at full contrast during motion. Replaced the faded appearance of locked choices with a dashed border and shading. Improved forecast table wrapping and contained the chart while it resizes. The wide assumptions table has a labelled, keyboard-focusable scrolling region. A denied copy action now explains how to copy manually. |
| Playtest | Removed world-sharing prompts that could not reproduce a study world. Stop still leaves the choice visible. A later invitation to continue preserves the decision. Restart clears a supplied seed in the general offline version. |

## Checks and limits

| Check | Result |
| --- | --- |
| Build, TypeScript and lint | Passed. The production files total 4.01 MB, below 16 MB. The self-contained player file is 5.07 MB. Vite still flags the 810 kB main script, 243 kB compressed. Measure loading on a real phone before deciding whether to split it. |
| Automated tests | 478 Vitest checks and 6 moderator tests passed. |
| Direct Chrome rehearsal | Two final eight-turn runs of the packaged player file, one light and one dark. Checked page width at 320, 360, 375, 768 and 1280 CSS pixels. No page-level sideways scrolling. The assumptions table scrolls inside its own region at 320 pixels. |
| Accessibility | 45 axe scans at 375 pixels per colour scheme after fixes. No automated violations detected on those paths. The scans included expanded adviser answers, stopping, continuing by invitation, all turns and the expanded debrief. These checks cannot establish conformance or substitute for assistive technology testing. |
| Audio | Chrome decoded all seven embedded recordings. Rehearsed a playback error, caption fallback, pause, resume and skip. The player retained the transcript. No assessment of voice preference or physical phone playback. |
| Reruns | A batch of 1,000 comparisons returned in 270 ms and 245 ms in the two desktop rehearsals. The project target is under three seconds. These are individual observations on one computer. |
| Full browser suite | Playwright discovered 90 tests. The environment denied the preview server permission to listen on port 4173. No Playwright pass is claimed. Direct Chrome checks used a separate local test page and the packaged player. |
| Human evidence | Still open. No physical handset, screen reader, participant timing, comprehension, preference or replay evidence yet. |

## The main design risk

The standard simulation passed. Across 10,000 paired seeds in each of the three profiles, the weighted shares of the highest ending score were 35.4% permissive, 27.5% middle and 37.1% restrictive. Each is below the 40% limit. All seven scheduled scenarios passed their option checks. The balance table was identical before and after the copy changes. No engine, effect, odds, cost or scoring changes were made.

The overall test can miss a strong incentive in a single encounter. A second comparison used 4,000 seeds per profile, with the same seed and a neutral policy for the other decisions. For each interruption it kept only cases where A, B and C could all be played. Counts below pool those runs without reweighting. A win means a higher final score than both other options. Ties are separate.

| Interruption | Matched runs | B outright wins | B tied for best | B win rate |
| --- | ---: | ---: | ---: | ---: |
| Cyber incident | 4,534 | 4,443 | 0 | 98.0% |
| Biological incident | 861 | 836 | 23 | 97.1% |
| Warning | 6,605 | 130 | 0 | 2.0% |

B is an emergency standards or screening response in the first two incidents. The game gives it a strong advantage among the three standard choices. This is a property of the simulation. It does not predict what players will choose or establish that they feel pressured.

Earlier preparation can unlock D. On the subset where B and D were both available, D had a higher average score in each profile. The difference ranged from 2.68 to 2.77 points in the cyber incident and 2.51 to 2.69 in the biological incident. These subsets were smaller, with 244 and 87 paired runs respectively. Do not describe B as universally optimal.

Before tuning, ask players what they gave up and why they rejected the alternatives. Check whether they noticed any option their preparation unlocked. Decide whether B should be the usual strongest response or whether the choice should depend more on the situation. If changing it, compare the revised content on the same seeds, preserving the opening-test build.

## Evidence review

The scenario files contain the sources beside the text they support. The main editorial checks were attribution, the distinction between observed associations and causation, and whether an uncertainty was accidentally presented as settled.

- [Stanford Digital Economy Lab, revised August 2026](https://digitaleconomy.stanford.edu/publication/canaries-in-the-coal-mine-six-facts-about-the-recent-employment-effects-of-artificial-intelligence/) and [Yale Budget Lab](https://budgetlab.yale.edu/research/evaluating-impact-ai-labor-market-current-state-affairs) informed the distinction between a group-specific hiring pattern and wider employment trends.
- [CETaS](https://cetas.turing.ac.uk/publications/ai-enabled-influence-operations-threat-analysis-2024-uk-and-european-elections) informed the election evidence. The fictional recording has its own uncertain outcome.
- [Birkland on public attention and policy priorities](https://www.cambridge.org/core/product/identifier/S0143814X98000038/type/journal_article) supports the narrower account of political attention after an incident. The game supplies its own costs and probabilities.
- [UK AI Security Institute](https://www.aisi.gov.uk/frontier-ai-trends-report) and the [International AI Safety Report](https://internationalaisafetyreport.org/publication/international-ai-safety-report-2026) informed the treatment of testing limits.
- The [NTIA report](https://www.ntia.gov/sites/default/files/publications/ntia-ai-open-model-report.pdf) was checked through indexed official excerpts. The direct PDF request failed in the review environment. Verify that link from a participant device before release.

## Before wider release

1. Test the actual file on an iPhone and an Android device. Check startup, touch, zoom, audio interruptions, transcript access, orientation changes, debrief and restart.
2. Run the full browser suite with a working local preview server. Check keyboard focus, reduced motion, forced colours, screen reader announcements and clipboard denial.
3. Run the five-person opening study and report the first five separately from additional participants. Look for four unaided explanations of the first trade-off and four unaided recognitions of the later connection among five exposed players.
4. Review incident incentives and test the complete experience with ten newcomers, including four on phones. Record timing, completion, forecast use, policy neutrality and whether they would defend a decision after a poor outcome. Measure replay only if participants have continued access and agree to follow-up.
5. Review the final build and distribution rights for voices and artwork before public release. No publication or deployment is part of this review.

## Reproduction

Run from the project root with the existing dependencies.

```sh
npm run lint
npm run typecheck
npm test
node --test scripts/playtest/round.test.mjs
node --import tsx scripts/balance.ts --table
node --import tsx scripts/incident-balance.ts
npm run build
node scripts/pack-preview.mjs
npm run e2e
```

The participant file used for the last two Chrome rehearsals has SHA-256 digest `6d1b709cefbb259f93f55f5a67e36ac1b9e5a178a0564ad44aec77d1bb11215a`. Keep the moderator notebook and exported notes out of the players folder.
