# AI 2032 | Full-game candidate

14 December 2026 · Private verification record · Contains spoilers

Use `preview.local/AI-2032-Full-Game.html` for a complete rehearsal. Open it locally in a browser. Leave interactive briefings on. Use the existing `preview.local/players/AI-2032-Playtest.html` for the original five-person opening study. The two versions ask different opening questions.

## Changes since the content review

- The opening puts all four approaches in front of the player, including government purchasing. The advisers still disagree. The first forecast asks about a future incident.
- The labour report covers the first quarterly figures. The election proposal now waits for the next Parliament. A rapid verdict can be wrong, and the debrief states the recording's actual status.
- The emergency response recognises previous rules. A minister who ordered surprise tests learns that the results will arrive after the final decision.
- The handover distinguishes an agreed pause from acting alone and a sustained delay from a reversal. The debrief and copied summary repeat the final outcome. The last forecast has a fixed October 2034 deadline.
- The endings describe control, prosperity and uncertainty. Scores use one decimal where needed, so 54.7 no longer displays as 55. The debrief shows relevant requirements and the values when the player chose.
- All seven supplied voice recordings remain unchanged. Shah's prediction of how James will react remains her interpretation. A closer match would require a new take. The [original review](AI-2032-Content-Review.md) includes suggested wording.

## Reachability

Two outcomes used to require scores higher than a player could earn. The provisional rules require cooperation of 59 for the allied pause and capacity of 58 for The Unknown Frontier. The Strong label starts at 58. All other requirements for these outcomes remain in place.

| Plan across 5,000 identical world codes | Result |
| --- | --- |
| Random legal choices | Allies agreed in 13 of 975 pause requests. The Unknown Frontier never appeared. |
| Build diplomacy and request a joint pause | Allies agreed in 2,427 of 5,000 games. |
| Invest in evaluation and permit deployment under controls | The Unknown Frontier appeared in 1,117 of 5,000 games. |

Both deliberate plans could be completed in every world. These are rehearsals with fixed policies. First-time players may find different routes or miss them entirely. In the full study, ask what made a later decision possible or difficult before showing anyone the requirements.

### Rehearse either route

Open “Play the same world as a friend” on the title page and enter the seed. Choose 50% throughout, buy no extra analysis and follow the letters in order, including the interruption. A seed fixes the world. Your choices still matter.

| Seed | Choices | Investments in order | Expected result |
| --- | --- | --- | --- |
| READ-0005 | C D A A A B C D | Diplomacy three times, Evaluation science three times, Provenance infrastructure once | Allies agree. Replace the third Diplomacy investment with Provenance infrastructure and they decline. |
| READ-0002 | C B A A D A D B | Diplomacy once, Evaluation science three times, Provenance infrastructure three times | The Unknown Frontier. Final capacity 58 and systemic risk 28. |

## Checks completed

| Check | Result |
| --- | --- |
| TypeScript, lint and production build | Passed. The main JavaScript bundle still triggers Vite's chunk-size advisory. |
| Automated tests | 494 passed, plus six moderator tests. Includes all five endings, both pause outcomes, both delay outcomes and all four combinations of provisional verdict and true recording status. |
| Fixed strategies across 30,000 paired worlds | Permissive won 35.4%, middle 27.5% and restrictive 37.1%. Each stayed below the project limit of 40%. The scheduled scenario checks passed. |
| Packaged file in a browser | Nine complete games across widths from 320 to 1,280 pixels. Reached all five endings. All nine summaries matched the final news, and all eight decision ratings appeared in each run. No horizontal page overflow at the measured steps. |
| Opening study file | SHA-256 remained `6d1b709cefbb259f93f55f5a67e36ac1b9e5a178a0564ad44aec77d1bb11215a`. |

The full Playwright suite could not start its local server because the environment denied access to port 4173. The browser checks above used the self-contained file directly. Physical phones and first-time players remain untested. The earlier finding that option B often scores best among the three standard incident responses remains open. No incident probabilities or scoring weights changed. No public deployment took place.

## Repeat the checks

Run these commands from the project root. The final command builds only the full-game package from the production assets. Keep the original moderator and player files together for the opening study.

```sh
npm run lint
npm test
node --test scripts/playtest/round.test.mjs
node --import tsx scripts/content-review.ts
node --import tsx scripts/balance.ts
npm run build
node scripts/pack-preview.mjs --full-game
```
