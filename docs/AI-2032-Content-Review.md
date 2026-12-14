# AI 2032 | Player content review

14 December 2026 · Private build · Contains spoilers

The findings below describe the original playtest build. See [the revised full game and verification results](AI-2032-Full-Game-Checks.md) for the changes made after this review.

## Decision

Run the five-person opening study with the existing player file. Hold the full-game study until players can achieve the promised outcomes and the debrief describes the decisions they actually made.

The strongest writing is the question a colleague brings back months later. “Our buying rules cover government. Who helps the firms outside it?” makes a policy limit personal in two sentences. The weakest writing comes when the narrator supplies a cause that the game never established. Keep the advisers opinionated. Make the narrator more careful.

I reviewed the opening, all seven scheduled decisions, three possible interruptions, 42 options, their news and follow-up questions, and all five authored endings. I checked the writing against the rules and 5,000 simulated games. No player feedback was available. The suggested text below is for a later build. The [previous audit](AI-2032-Audit.md) covers layout, audio integration and incident incentives.

## Fix before testing the full game

### 1. Two promised outcomes are impossible

The rules themselves establish both limits. Each calculation gives the player every possible benefit, including conditional rewards, and ignores costs and conflicting requirements. The true maximum can be lower.

| Outcome | Required | Most the rules allow | What the player sees |
| --- | --- | --- | --- |
| Allies join the UK pause | Cooperation of 65 before the final choice, full diplomacy and receptive partners | At most 62 | Even a prepared player always hears that allies refused. All 975 attempts in the sample failed. |
| The Unknown Frontier | Final state capacity of 70 plus the risk, decision and uncertainty conditions | At most 62 | The fifth ending never appears. Even the final “Strong” capacity rating requires 65. |

Cooperation starts at 45. Seven completed turns cost 7. Diplomacy adds at most 12. The open release, joint research and one possible interruption add at most 5, 4 and 3. That gives 62. The final proposal's own four points arrive only after success is decided. Without the relevant interruption the ceiling is 59.

Capacity starts at 40. Eight turns cost 16. Evaluation adds at most 12. The seven scheduled decisions can add at most 4, 3, 5, 1, 3, 6 and 4 respectively. The research dividend of 5 belongs to an alternative to the decision worth 6. It cannot be counted twice. That gives 62.

Two controlled examples show how to reopen the routes. Each comparison changes one number in memory. All decisions, investments, forecasts and the world stay fixed within the pair.

| Seed and decisions in play order | Current result | Experimental result |
| --- | --- | --- |
| READ-0005 · CDAAABCD | Cooperation 59. The UK pauses alone. Systemic risk ends at 38. | Requiring 59 lets the allies join. Risk ends at 26. |
| READ-0002 · CBAADADB | Capacity 58, risk 28. Controlled deployment leads to The Fortress. | Requiring capacity 58 yields The Unknown Frontier. |

Use 59 and 58 as starting points for balance tests. Keep full diplomacy and receptive partners as conditions for agreement. If the fifth ending should require a “Strong” state, align the label and the rewards with that intent before lowering its threshold. At 58 the label still says “Adequate”. A successful path alone cannot tell us how rare the ending should be.

Require one complete legal playthrough on each side of both gates. Check that a player can secure agreement without first experiencing a particular crisis. Run the existing balance checks before adopting new values. No rule or player file changed during this review.

### 2. Give the Prime Minister the result of the decision

The final handover uses the option letter alone. It can ask the player to make a decision that the news says has already been reversed. In 240 of 1,021 delays, ministers later allowed deployment. The allied pause question also ignores whether partners agreed.

| Recorded result | Suggested handover |
| --- | --- |
| Delay held | “What would you need to see before you let the system go ahead?” |
| Delay reversed | “We asked for more time, then approved the system as the economy weakened. What changed your mind?” |
| UK paused alone | “Our allies declined. How long would you keep the UK pause in place?” |
| Partners agreed | “What evidence would you ask every partner to review before lifting the pause?” |

Use the recorded public outcome for the question. Show the original signed recommendation alongside it. Keep both visible so the player can defend their advice even if the government changed course.

The forecast screen already explains that the game looks ahead. Carry that distinction into the final news. The “October 2032” record can include an incident from a two-year follow-up period, as it did in 485 simulations. Separate “Your decision in October 2032” from “What happened after deployment”. Where deployment was delayed, anchor the two years to actual deployment or change the question to a fixed October 2034 deadline. Keep the existing hypothetical label when deployment never occurs.

### 3. Make endings describe the evidence

Four endings use two averages with a cut-off of 55. Control combines security, state capacity and the inverse of systemic risk. Prosperity combines economy, innovation and social stability. Public trust is scored separately. The fifth ending overrides the others. None of these rules measures a world ranking, the source of a minister's news or the reasons firms leave Britain.

| Current ending | Problem found | Suggested title and opening |
| --- | --- | --- |
| The Dependent State | Says expertise decayed every year. Capacity ended above its starting value in 1,141 of 3,742 such runs. In the random READ-0005 run (DBABCCCD) it rose from 40 to 50. | **Pressure on two fronts.** “The next government inherits two problems. It needs to manage AI risks and improve economic and social conditions. Which would you tackle first?” |
| The Fortress | Attributes weaker prosperity to firms leaving. An offshoring event is possible, but it only concerns graduate recruitment and the ending does not require it. In 518 of 1,009 runs the economy finished above its starting value. | **The split verdict.** “The UK met its target for control and missed its target for prosperity. Look at social stability, innovation and the economy. Which result would you defend?” |
| The Deregulated Frontier | Declares a world ranking and infers a policy stance. Two of 241 runs ended with an outright UK prohibition, including READ-0186. | **Prosperity with exposure.** “The UK met its prosperity target. Its ability to manage AI risk fell short. Where would you invest next?” |
| The Responsible AI Power | “Responsible” hands down a moral verdict. READ-0456 qualified with trust at 39, enough to trigger political backlash. | **Two targets met.** “The UK met its targets for control and prosperity. Look at public trust. Who still needs convincing?” |
| The Unknown Frontier | Unreachable. Its conditions include deployment under controls. The text should also work for this route. | **The Unknown Frontier.** “Your team has kept measured risk low. Ministers still want to know whether the system will behave the same way outside a test. What can you tell them?” |

Keep the UK setting vivid by adding one verified fact from the run before the reflection question. For example, when the offshoring report appeared, name the two firms' decision to move graduate recruitment overseas. Attribute their explanation to them. Otherwise omit it. A score can show a weak result without explaining its cause.

## What the five-person opening study can tell us

Preserve the approved sequence. Observe “Keep going” or “Stop here” before asking anything. Keep the existing four-out-of-five criteria, the original five and the separate sample of people who saw September. Preserve any initial stop even if the player later accepts an invitation to continue.

Interpret “unaided” as “without a hint from the moderator”. The game supplies prompts of its own. Selecting B displays “What protection does this give people outside government?” even if the player never saves it. A saved question can reappear on the pause screen. September then names the policy and invites the player to read it again. A player who continues may already see that text when answering the first question.

Use the existing notes field to record which screen was visible, whether the player opened the earlier decision and their exact words. Keep these distinctions in the analysis, without changing the scoring.

| Example answer for January B | What it demonstrates |
| --- | --- |
| “Who helps firms outside government?” | Recognised or repeated the prompt. No gain stated yet. |
| “We can set standards on what we buy, but that leaves a private delivery firm on its own.” | Explained both the gain and the limit in their own words. |
| “She’s asking about private firms because we only covered government purchases in January.” | Connected January to September. This does not establish a change in the underlying incident probability. |

These are illustrative answers. Never show them to participants. Report what players understood with the interface available. Independent recall would need a separate exercise.

### Opening changes to test after this round

The cover asks how much of the hack AI carried out. The first forecast actually concerns a future attack, and the player has to choose a policy. The meeting then names three approaches. Government purchasing is missing. Two advisers favour reporting, one favours testing and one favours helping operators. Nobody backs purchasing. Opening the list of backers later reveals that nobody recommended it. This may make a valid option feel like a trap.

Try the following wording in the next build. Keep the disagreement between advisers.

- Cover. “A British firm has been hacked. Nobody agrees how much AI did. The Prime Minister wants your advice today.”
- First meeting. “Where should we start? Ask firms to report incidents, set standards for the AI government buys, require tests before sale, or help essential services defend themselves?”
- First forecast. “What is the chance that an attack using AI will disrupt critical UK infrastructure by the end of 2029?”
- Option B news. “The government sets security standards for the AI agents it buys. The new rules do not cover private buyers.”
- September meeting. “Anyone will soon be able to adapt this model. What can the UK still influence?” Keep the existing adviser question about January immediately below.

The current challenge questions and the brief exchanges with individual advisers are worth keeping. Avoid implying that the most popular advice is the safest. The January reporting pact has no direct reduction to the headline attack probability. Purchasing and pre-sale checks do. The defensive option builds a capability. Keep the numbers for the debrief.

## Notes for the remaining scenes

| Scene | What to retain or repair | Suggested change |
| --- | --- | --- |
| Open release, September 2027 | A foreign lab can decline access. It declined in 932 of 1,230 simulated requests. After January, cooperation is 44 unless the player invested in diplomacy. The lab needs 45. This makes a negotiation sound more open than it is. | Before the choice, try “Ask the lab to let us test the model early and release it in stages.” In the debrief show the cooperation requirement and the player's value when they asked. Keep the condition hidden at decision time. |
| Biology, June 2028 | The briefing separates a research result from harm outside the study. The title gives little context, and the forecast uses specialist language. | Try “AI in a biology study” and explain the forecast milestone in plain language. Keep the disputed role of AI explicit when the incident becomes public. |
| Graduate hiring, October 2028 | All 1,248 runs choosing A reported a year of new data by May 2029, seven months later. The employer and graduate voices make the distributional question concrete. | Change the event title, headline and both report variants together. “The first quarterly hiring figures are in.” If the intent is to include past data, state the period covered. Keep the graduate's line as a personal concern. |
| Election, May 2029 | The neutral title protects the forecast. D says rules are laid before Parliament three days before polling. Under the [current UK timetable](https://guidetoprocedure.parliament.uk/collections/rypzVu23), Parliament has already dissolved. E announces a rapid verdict without saying what it found. | D. “Ministers propose rules for the next Parliament to consider. Nothing changes before polling day.” E. Show the service's provisional view separately from the later finding. Use the game's existing accuracy draw so a mistaken verdict remains possible. |
| Unexplained tests, November 2030 | All 1,228 runs choosing B delivered the report during resolution of the last turn, after ministers had decided. The report is fallible. | If timing stays unchanged, say “We’ve ordered surprise tests. The report may come too late for the next decision.” At the final meeting use “Those results haven’t reached us yet.” If the evidence is meant to inform the choice, move its delivery and retest the forecast. |
| Cyber interruption | One adviser predicts James will blame the pact. His recorded reply recalls his earlier advice without making that claim. | For the next recording session try “We chose voluntary reporting in 2027. This incident alone can’t tell us whether earlier checks would have prevented it.” Change the transcript and matching audio together. Keep the present recording for this test. |
| Biological interruption | In 32 runs the player had already mandated screening and was then asked to introduce it again. | If earlier rules apply, ask “Should we review how the existing rules are working?” Check that the follow-up action and its effects really differ from the original policy before changing its label. |
| Warning interruption | D says the government asks its system to assess the warning. Players get no assessment in that headline. The later truth about the warning is a separate matter. | “Officials have asked for a second assessment. It isn’t ready yet.” If no result will arrive, specify what the decision changes in the debrief. |
| Final decision, October 2032 | The distinction between passing a test and proving safety is clear. The pause option currently sounds like the player can command other governments. | “Ask allies to pause deployment together.” Pair this with the rule repair and the outcome-specific handover above. |

## Evidence and trust

The opening promises that every probability is published at the end. The assumptions panel shows many event odds and effects, but renders some draws as words. For example, the election's authenticity draw is 30% and the service's accuracy draw is 90%. The conditions describe them without those values. Either publish these figures consistently after play or shorten all three promises on the title screen to “At the end, you can inspect the main assumptions behind the game.”

The Governance record says contested views come in pairs. Only one of five reading lists includes an item marked “Challenges it”. Even there, the item addresses access to model weights, a narrower issue than the overall ending. Replace that promise with “These sources explain the arguments behind your ending. Each note says what the source covers.” Link directly to the reading list when the ending refers to it.

I spot-checked the following primary sources alongside the previous audit.

- [Stanford Digital Economy Lab](https://digitaleconomy.stanford.edu/publication/canaries-in-the-coal-mine-six-facts-about-the-recent-employment-effects-of-artificial-intelligence/) discusses a relative US employment gap for younger workers, driven mainly by reduced hiring. [Yale Budget Lab](https://budgetlab.yale.edu/research/evaluating-impact-ai-labor-market-current-state-affairs) examines broader changes over 33 months. These findings can coexist. Keep the fictional UK figure of 22% visibly separate on every screen that repeats it.
- The [NBER paper on GDPR and mobile apps](https://www.nber.org/papers/w30028) supports the direction and scale of the app-market example in The Fortress. Its scope is Google Play. It cannot establish that UK AI firms relocated in this run. I checked the indexed abstract because the direct page did not load.

This was a targeted check. It did not verify every linked paper, every recording or how first-time players respond.

## Reproduce and verify

Run `node --import tsx scripts/content-review.ts` from the repository root. The [review script](../scripts/content-review.ts) now samples the revised content and writes only to the console. The counts in this document are the original baseline. It recreates the old thresholds for the paired examples. It prints the bounds, example seeds, counts and the two temporary comparisons. The ordinary sample uses READ-0001 through READ-5000, the default world mix, a 50% forecast, random legal decisions and seeded investment choices. The two deliberate routes reuse seed codes from that sample with explicitly selected actions. A seed fixes the world. It does not fix the player's decisions.

| Ending | Simulated games |
| --- | ---: |
| The Dependent State | 3,742 |
| The Fortress | 1,009 |
| The Deregulated Frontier | 241 |
| The Responsible AI Power | 8 |
| The Unknown Frontier | 0 |

These counts locate examples. They cannot estimate how real players will choose or how often a skilled player should succeed.

For the next build, verify the two deliberate routes, both outcomes of a delay, a mistaken election assessment, a repeated screening decision and the first labour report. Then check that the ending, spoken lines, signed decision, follow-up question and copied summary tell the same story. Keep the first five sessions on the original file and record the build change separately.

### Where to make changes

- Opening and cues. [Meetings](../src/content/meetings.json), [title](../src/ui/screens/Title.tsx), [decision](../src/ui/screens/Decision.tsx), [first pause](../src/ui/screens/FirstDecision.tsx), [moderator](../scripts/playtest/moderator.mjs).
- Consequences. [Scenarios](../src/content/scenarios/), [events](../src/content/events.json), [story](../src/content/story.json), [handover logic](../src/ui/story.ts).
- Rules and debrief. [Starting values](../src/content/game.json), [turn order](../src/engine/reduce.ts), [event timing](../src/engine/resolve.ts), [endings](../src/content/endings.json), [assumptions](../src/ui/debrief/Assumptions.tsx), [governance record](../src/ui/debrief/RecordPanel.tsx).
