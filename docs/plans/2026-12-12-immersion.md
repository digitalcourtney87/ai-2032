# AI 2032 | Would you still defend it?

Design proposal, 12 December 2026. Based on main at 8abd969. The local prototype covers the opening, crisis briefings, sound, adviser dialogue and a fictional news bulletin.

## Trying the prototype

Open preview.local/AI-2032.html in a browser. To rebuild that file, run `npm run build && node scripts/pack-preview.mjs` from the repository root. For a development build, use npm run dev and add /?briefing=meeting to the local address. The normal address still uses the original opening. Untick “Interactive briefings” on the prototype title screen to compare the original version. Enter DESK-1 under “Play the same world as a friend” in both versions if you want the same starting conditions.

Choose two advisers and open one question. Select a policy, change your mind, then confirm. After the first report, choose “Keep going” and open the January record. The adviser should refer to the policy you confirmed. After the opening, standard briefings alternate with emergency briefings as the simulation dictates.

The prototype covers both meetings, eight follow-up answers, eight policy challenges, four responses to the first decision, headline-first reporting and a shorter pause. The first two meetings each offer a private question to keep. The original rules and forecasts remain in force. The standalone file shares seed codes because a link to a local file would only work on the same computer.

In Chrome, all four opening choices led to the expected September response. Changing B to A before confirmation recorded A. The original opening was available with the switch off. These checks verify behaviour. Newcomer research and phone checks remain open.

## Crisis and sound experiment

On the prototype title screen, open “Try a crisis or news bulletin”. Each example uses DESK-1 and plays one turn. Earlier turns use option A and a 35% forecast without commissioned analysis. The alternate incident uses B for the first choice. In crisis briefings, sample decisions are visible in “Read earlier decisions”. Leaving a preview clears its record. No sample enters a personal debrief.

- The incident opens after three turns. Compare the advisers’ comments on the reporting pact with the signed January decision.
- Each election example opens after five turns. The first two investments go into Provenance or Defensive cyber. Both routes then fund Evaluation twice and Diplomacy once. Open “Check what our service can do” and compare the actual availability of option E.
- Enable Music to hear the original four-note phrase. In a full game, the final meeting brings back the theme in different voices. Effects previews a paper sound and enables the same short intercom for every emergency. The game generates music and effects locally. The voices are recorded. Resets turn both controls off. Changing tabs stops playback.
- Full-game crisis briefings use the same layout for all variants, including unconfirmed warnings. A short transition on the signed policy respects reduced motion.

## Dialogue and news experiment, updated 13 December 2026

Select “The incident” and listen to Shah or Harcourt first. Switching speakers stops the current line. The game matches a recording to the exact text of each displayed recollection. Select “The incident after welcoming the release” to hear Harcourt’s alternate recording. In a full game, the exchange requires the reporting pact and the relevant incident.

Select “Graduate jobs bulletin” to open October 2028 after four sample turns. Choose “Play with voices” for the recorded edition (about 17 seconds) or “Captions only” for the silent edition (15 seconds). The bulletin uses the office illustration and two animated cutaways. The manager and graduate have four seconds each in the silent edition. Each presenter shot lasts until the recording finishes. The transcript contains all four captions and visual descriptions before playback. The original facts and advice follow immediately.

The seven user-supplied ElevenLabs MP3s in src/ui/audio/voices are embedded in the standalone file. The web build loads a recording on demand. Each playback resumes from its paused position. If playback fails, the game keeps the quotes visible and the bulletin continues with captions. Audio is optional throughout.

Checked the crisis clock, both authentication states, switching speakers, pause, resume, skip, replay, all four bulletin captions and the return to a silent title in Chrome. Lint, the production build, the balance check and 476 unit tests passed. The standalone preview contains byte-for-byte copies of the seven recordings. The automated browser suite could not start its local preview server in this workspace. Phone layout, newcomer testing and listening feedback remain open.

## Narrative playthrough, 13 December 2026

Choose “Try your first decision” for the full story. The one-turn previews still end after the sample report. Tick “Keep this question for later” beside a selected January or September policy. Changing the selection clears the tick. Confirming keeps the question for this game only. The first pause shows the January note if you kept it.

In November 2030 an adviser questions how the September decision applies to a new test result. In October 2032 the Prime Minister returns to the January decision. The final briefing displays the questions you kept and any existing recollections of the 2030 tests. Your final choice determines the Prime Minister’s closing question. The handover links back to the January comparison and to September if you kept that question. The game clears these notes when you restart or reload. They stay out of the shared record.

Chrome check on DESK-1, eight turns, forecasts at 50%. Selected B, kept its question, then switched to A and checked that the tick cleared. Kept A in both opening meetings. Chose A until the last turn, then B. Invested twice in Provenance, twice in Evaluation and three times in Diplomacy. Both questions appeared in 2032 and both comparison links selected the correct historical turn. The discarded B question did not appear. This was a functional check. Player research is still needed.

## Illustrated briefings and outcomes, 13 December 2026

The interactive title and meetings use four original fictional portraits. The same illustrations follow the advisers into later briefings, forecast comparisons and crisis dialogue. A date rule connects the last scheduled briefing with the new one when the year changes. Unscheduled interruptions and one-turn examples omit this rule. A player who prefers reduced motion sees the complete layout immediately.

Each ending has a distinct panorama. The standard mode retains the original engraved marks. The game uses the compressed JPEGs in src/ui/art. The portrait quadrants are Shah, Harcourt, Chen and Okafor in reading order. The panorama rows depict the Thames, the fortress, commercial construction, the data centre and the observatories, in that order. The standalone packer embeds both sheets.

Verified the opening and two-adviser comparison at normal and 300% desktop zoom in Chrome. The full DESK-1 playthrough reached The Dependent State. Year changes appeared in 2028, 2029, 2030 and 2032. The unscheduled incident had no date. Tests cover all five ending mappings. Physical phones and first-time players remain to be tested.

## The experience to aim for

You agree a voluntary reporting pact. A few turns later, public services go down. James Harcourt reminds you that he wanted compulsory checks. Maya Shah interrupts. Nobody knows whether those checks would have prevented this. The Prime Minister wants your advice again.

You can pull up the decision you took, hear the disagreement and change course. You can also stand by it. Either way, the game remembers.

Build that experience first. Keep the simulation and give the player more control over the meeting. Use sound and motion to mark a change of situation. Reserve video for a single experiment where seeing a person might change how well players understand a trade-off.

## Why start here

The present game has eight turns, four advisers, some excellent disagreements and consequences that can arrive years later. The same five steps carry both a routine briefing and a national emergency. The final turn omits investment. On the existing 390 px wide phone capture, the first screen ends during the analysts’ assessment. The advisers and the first action are below it. The briefing prints each recommendation on a card and repeats the options in “Who backs what”.

My concern is that a player scrolling quickly could miss the connection to their earlier choice. Earlier decisions appear in small “Remembers” paragraphs. The game already puts newly available options first and explains why they opened. The opportunity is to make the player recognise what they built before they arrive at the list.

### What the game actually did

I ran the current session and simulation code, inspecting the information sent to the interface. These are scripted runs, not observations of players. The visual review used the existing mobile capture and screen source. This baseline review preceded the prototype checks above.

Under this game's assumptions, these were the results across the same 1,000 seeds for each path.

| Decisions | Runs with an adviser recalling a choice before turn 8 | First recall only on turn 8 |
| --- | ---: | ---: |
| A on every turn | 606 | 394 |
| C on the first three turns, then A | 0 | 1,000 |

The second path still included 298 cyber incidents and 73 biological incidents. The memory conditions simply did not match. Only the two incident variants and the final scenario contain authored memories. Only Shah and Harcourt have them. Making the current lines louder would leave whole routes untouched.

To reproduce, use the published configuration, seeds DESK-0 through DESK-999, 35% forecasts, no commissioned analysis and these investments in order. Choose Provenance twice, Evaluation twice, Diplomacy, Defensive cyber, then Diplomacy. Count a run once if any value in displayed current.adviserMemory is non-empty during turns 1 to 7. The strategies exercise different branches. They do not estimate how often the public will encounter them or which policy is better.

## A playable opening, in words

Keep the illustrated paper, ink and type. Put the people and the point of disagreement above the large illustration on a phone. On a laptop, use the space beside the conversation for the relevant file. Every action works in a single column. Keep “Try your first decision” in the first viewport.

### January 2027 | Your first briefing

Proposed opening copy for the fictional Prime Minister's office follows.

> A UK logistics firm has been hacked. Its investigators say AI did most of the work. The company behind the AI disputes that.
>
> We could demand checks before new systems reach Britain. We could also delay tools British firms want to use. What do we need to know before we act?

Show all four short positions together. Each name opens its argument in place. The player can choose whom to question first, read the full file or go straight to the forecast. No compulsory conversation.

| Adviser | First line | Optional follow-up the player can ask |
| --- | --- | --- |
| Maya Shah | Get incident reports before we act on a disputed claim. | What would those reports tell us? |
| James Harcourt | Check systems before firms can sell them here. | What would waiting cost? |
| Amelia Chen | New conditions could delay UK launches. | Who loses out if we wait for checks? |
| David Okafor | Help essential services defend themselves. | Who has to pay for protection today? |

For the first prototype, use the existing stances as the expanded arguments. Only show a follow-up question once an editor has written an answer. Example for Shah, “Reports would let us compare cases. They still depend on companies choosing to tell us what happened.” Label this as her judgement. Give equal space to dissent. Keep all four policy options, including the procurement option nobody backs.

Let the player compare any two advisers side by side or in adjacent phone rows. Preserve the forecast slider, optional comparison and paid analysis. An adviser explains their reasoning for free. Only commissioned analysis can add a new signal. A crisis never offers that purchase.

### Signing the decision

Keep explicit confirmation. When the player selects the pact, the preview can read “You’re asking companies to report incidents voluntarily. What if the firms you most need to hear from stay silent?” Give every option an equally searching question. Keep the cost, remaining Political Capital and stated effects visible. Avoid implying that the risk in the question will occur.

Offer one optional action beside confirmation, “Keep this question for later”. It saves the authored question and choice locally for this game, with no free text or scoring. Confirming a different choice clears the draft. The next briefing can refer to the actual confirmed choice even if the player skips the question.

### The first report and the reason to continue

Lead with the existing headline about developers and insurers signing the pact. Follow with the open question, then the measured changes. Keep other news separate. Never imply that every change came from the pact. Keep the original forecast unresolved until the game can answer it.

Keep the five-minute stopping point. Replace the repeat list of all options with the signed decision and any question the player kept. Leave the full list available on demand. Keep both “Keep going” and “Stop here”.

### September 2027 | Make every route feel different by turn two

A laboratory is about to release a model anyone can download. Use one line keyed to the first confirmed choice. These are proposed questions, not new evidence. Rotate the speaker so the same two people do not own the story.

| Earlier choice | Proposed opening line |
| --- | --- |
| A, voluntary reporting | Shah asks, “Who will report problems once anyone can make their own version?” |
| B, government purchasing standards | Okafor asks, “Our buying rules cover government. Who helps the firms outside it?” |
| C, checks before market access | Chen asks, “How would those checks work when people can download the model directly?” |
| D, support for infrastructure operators | Harcourt asks, “Can the operators we backed put this release to work as quickly as everyone else?” |

Keep the original release briefing and let players inspect their January decision. The player can question the adviser or continue. Never claim a pact was broken, a safeguard failed or an investment worked without a public report.

## Three moments to test later in the same game

### An unscheduled interruption

Use DESK-1 with the all-A path above. On turn 3, the infrastructure disruption is currently a secondary headline. Give every secondary headline the same visual weight as the main headline under “Also reported”, clearly separate from the policy just announced. Leave the next turn undisclosed until the player advances.

On turn 4, replace the usual large plate with the public incident report and the existing step clock. Harcourt recalls the pact. Shah challenges the inference that another choice would have prevented the attack. Put both lines together with “Read the 2027 decision”. Opening the file leaves the clock and selected option alone. Follow with the current recommendations, including Chen and Okafor.

Check the counterexample on DESK-1 with C, C, C, then A. There is still an incident. Nobody should accuse the player of signing a pact. Use the current disagreement alone when no earlier line fits. DESK-0 on the all-A path checks that a warning gets the same treatment without hinting whether it is genuine.

### A service you built is ready

On turn 6 of the DESK-1 example, a recording circulates before an election. Earlier investments in Provenance now matter. Reuse the symbol and name from the investment screen. Offer “Check what our service can do”. The response says the team can publish an authentication result within 12 hours. Whether the result will be reliable is still open. The player can decline to use it.

With Defensive cyber instead of Provenance on the first two turns, the rapid response is locked. Show the missing requirement without scolding the player. Preserve the separate affordability check. In neither version should an invented recording, waveform, voice or musical cue suggest that the allegation is true or false.

### The last meeting

When the existing 2032 memory is present, return to the unresolved question about the 2030 evaluation. Leave silence before the decision, with controls available immediately. In the debrief, place any question the player kept beside the matching choice in their record. Ask “What would you say to the person who disagreed with you now?” Offer the existing What if comparison for that turn. Preserve its paired fresh worlds, its distinction between judgement and luck and its existing default decision. Leave the private question out of the shared link and summary.

## What to hear and see

| Medium | First experiment | Keep it only if |
| --- | --- | --- |
| Music | An original four-note phrase on muted piano and low strings when the player opts in. Reprise it with different instrumentation at the final meeting. Use the same ending phrase for every outcome. | Players recognise the return to their first decision without feeling praised, blamed or steered. |
| Sound effects | One quiet paper sound on signing. One brief desk intercom cue as a crisis briefing opens. Cut the music there. No ticking or repeating alarm. | Players notice a change of pace and know they can take their time. |
| Motion | On confirmation, move a copy of the selected policy into the dated record in about 200 ms. When recalled, highlight the matching date once. Change the crisis layout immediately. | Players can locate their earlier decision more easily. Nothing waits for an animation. |
| Spoken dialogue | Test two short recorded performances for the pact dispute, with equally credible delivery. Make text immediately available and let players play either line in any order. | Players can explain both viewpoints and do not treat the better performance as better evidence. |
| Video | Trial one optional 12 to 15 second fictional news item about graduate jobs. Compare it with the same script as illustrated text. | Players remember both the opportunity and the cost better than with text alone. |

Proposed video storyboard. An empty junior desk beside an occupied one, then two short interviews with fictional speakers. A manager says, “We can finish the same work sooner.” A graduate asks, “Where do I learn the job if nobody hires beginners?” End on the existing briefing facts, including stable unemployment. Label the item as fiction throughout. Give both voices equal time. Avoid a verdict about what caused the change or how long it will last.

Start silent. Put sound controls within reach on every screen, with separate music and speech controls if both ship. Stop on reset or tab hide. Provide captions, a descriptive transcript and pause, skip and replay. Respect reduced motion. No control, clue or decision depends on playback. Use original or licensed local assets and load clips only on request. Test with failed media requests. Keep the full static build below 16 MB. The existing build on disk measured about 1.9 MB.

## Delivery plan

Effort ranges are planning estimates for one developer familiar with the project. They exclude recruiting, participant sessions, commissioned performances and production video.

| Order | Work | Estimate | Decision to make |
| --- | --- | --- | --- |
| 1 | Prototype the first two turns in text. Reuse the four stances, add the four follow-ups and let players reopen the signed choice. Keep the current build for comparison. | 3 to 5 days | Do players notice a decision coming back without prompting? |
| 2 | Add the incident and election examples on the existing engine. Use test fixtures to reach them quickly. Try the optional saved question only after the simpler version works. | 3 to 5 days | Can players distinguish a dispute about responsibility from a genuine new capability? |
| 3 | Test a silent version against the same scenes with motion and optional sound. Pilot only the two spoken lines. | 2 to 4 days | Which additions help people follow events? Remove the rest. |
| 4 | Extend the strongest interactions across the eight turns, including paths with no incident memory. Review content, keyboard use, mobile layouts and timing. | 5 to 8 days | Does the complete game still meet the newcomer targets? |
| 5 | Test a rough graduate bulletin against its text equivalent before commissioning finished video. | 1 to 2 days for a storyboard test | Is the extra production work justified? |

If only one week is available, do step 1. If players understand the trade-offs but say each turn feels like completing the same form, prototype a larger interface change. Keep one meeting on screen, with the file, advisers and draft decision accessible throughout. Open the forecast and confirmation in sequence inside that meeting. Preserve the existing engine order. Compare reading time, backtracking and perceived control against the simpler version before replacing the screens.

A full simulation rewrite would make it harder to tell whether a change in engagement came from the presentation or from different outcomes. Revisit the underlying mechanics only if players ask for actions the simulation cannot express, such as negotiating a compromise. That would need a separate design and balance review.

### Testing with people

Start with five new adults outside AI policy, including phone users. Watch them reach the existing pause without prompting. After they have chosen whether to continue, use the questions in docs/playtest.md. Offer turn two separately to people who stopped, with consent. Record their original stop. Ask “What, if anything, was different because of what you did earlier?” before pointing out a reference.

For a first design decision, look for four of five who can name the first trade-off and four of five who recognise the turn-two connection unaided. Report how many saw turn two. If fewer than five see it, recruit additional testers for that question. Treat these as proposed checks for revising the prototype. They cannot establish an improvement over the current game.

For a direct comparison, give five other newcomers the current opening under the same conditions. Record who continues, how long the briefing takes and what they remember. Treat differences as leads for interviews. A larger comparison would be needed to claim an effect.

Use separate short scenes for the incident and the election. Ask “What do we know caused this?” and “What can you do now, and why?” Revise any wording that repeatedly leads players to infer blame or certainty. Test media separately, alternating which version comes first across participants. Ask which policy the presentation seemed to favour and why. A player who chooses silence must still receive the full experience.

Then run the existing ten-person protocol with at least four phone users. Retain the five-minute opening, about 25 minutes to debrief and under 30 minutes overall. Look for at least eight completions, at least five people who can defend a decision despite a poor outcome, and fewer than two who felt pushed towards a policy. Record the separate AI safety versus danger question and all remaining protocol measures. Keep observations manual. No tracking or public deployment is required for the prototype.

### Implementation boundaries

- Record any adopted changes to DECISIONS.md F1 and the scope in docs/spec.md before adding sound or motion beyond simple transitions. F4 and F6 also describe the current briefing and pause. This proposal leaves those decisions in force.
- Start in BriefingContent, AdviserCard, AdviserSplit, Decision, News and FirstDecision. Keep choice selection, comparison and the briefing recap accessible with a keyboard. Preserve the current screen headings and focus changes.
- For the second briefing, use the previous completed turn’s public choice. For older decisions, retain only an in-memory list of confirmed public choices and optional question IDs. Reset it on restart. Keep authored lines in validated content. Never infer a successful policy from the selection alone.
- Use the current displayed adviser memories, published unlock requirements and actual choice status. Trigger cues from the visible stage and public report. While News is visible the engine can already be on the next turn. Do not preload distinctive crisis assets, play next-turn cues or show future dates. Keep the “Unscheduled” label.
- Verify all four first choices, absent memories, identical play with media disabled, locked and unaffordable options, the final turn without investment, reset and debrief retry. Compare the same seed and actions before and after. Check phones, zoom, keyboard, reduced motion and forced colours. Run lint, tests, balance, build, browser tests and the bundle size check before release review.

The next research question is whether the player can explain how preparation changed their options without treating an adviser’s criticism as proof of what caused the incident.
