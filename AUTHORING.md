# Extend TechQuest

The build combines files in the order listed in `build.py`. Edit the sources, then run `python3 build.py` to regenerate `dist/index.html` and `docs/index.html`. Back up the current profile before replacing a build. Keep the output path unchanged when possible.

- `src/core.js` defines the course registry, serializable profile, review scheduler and graders.
- `curriculum/systems.js`, `software.js` and `infra.js` each register four paths. Add a lesson inside an existing track array. Use a unique lowercase ID and keep it stable. Profile data and project preparation links refer to these IDs.
- `src/ui.js` and `src/quests.js` render the dashboard, lessons, reviews and the study library. `src/boot.js` connects events, navigation, import and export.
- `src/sim.js` defines the independent practice environments and validates their saved state.
- `curriculum/projects.js` supplies project briefs. `src/portfolio.js` drives evidence collection and Markdown export. Existing checks are stored by position. Append checks only with a migration for old profiles.
- `src/frame.html` and `src/style.css` provide the document and theme. Embedded asset names are prefixed with `@` in the CSS.

## Quest shape

The following is a schema sketch. In a real quest, give each learner a concrete problem, a worked example with different data, evidence, a checkable deliverable and a way to verify the fix. State assumptions that affect the answer. Use short paragraphs with a heading and a vertical bar. Only the first bar is a separator. Inline backticks and newlines work in lesson text. Evidence, fixture input and code editors preserve raw text.

```js
track('systems', 'Operating systems', 'Short learning outcome sentence.', [
{
 id:'disk-space', // unique lower kebab-case
 title:'The missing disk space', topic:'macOS', stage:1, // stage 1..4; topic short tech label 
 brief:'1-3 sentence concrete ticket or goal.', 
 lesson:['Descriptive short heading|A paragraph on the underlying mental model.', 'Another heading|Another short paragraph with a worked, technical example.', ...], // 2–4 paragraphs. Can use inline backticks anywhere, no other markdown. Use \n for line breaks.
 evidence:'optional raw multiline log, file or exhibit. No markdown here.',
 lab: { ... }, // exactly ONE of the lab types below
 debrief:'Explain solution, tradeoffs or next step. Include verification and production considerations where relevant.',
 recall:['short spaced recall question?','short clear answer'], 
 ref:['descriptive label','https://official-url...'] // Use an official reference. The test checks the HTTPS prefix.
}, ... ]);

```

## Lab objects

Choose one object for the lesson’s `lab` field. The examples here are shapes. Supply a complete fixture, a solution and meaningful error hints.

```js

{type:'terminal', shell:'zsh', steps:[['Goal for this step', ['df -h /','df -h'], 'simulated stdout for accepted commands', 'hint'], ...]} // shell can be any short name. 2-5 steps. whitespace normalized, PowerShell ignores case, alternatives explicitly listed, first command is revealable solution. Include explanatory prompts. The virtual shell permits exploration between steps. No host commands run. Make earlier outputs inform later steps.

{type:'edit', lang:'Python', goal:'fix this file...', start:'initial code string', solution:'complete solved code', checks:[['short condition or test name', /actual_js_regex/m, 'helpful hint if failed'],...]} // use real JS regex, no g flag. STATIC guided patch only. 2-5 checks. solution must pass, start must fail at least one. No tautological false positives, avoid overly brittle where possible. Use for code, configs or queries etc.

{type:'json', goal:'...', start:{...},solution:{...},hint:'...'} // plain JSON-compatible objects, exact structural match except key order, make goals unambiguous.

{type:'order', goal:'...',items:['first','second','third','fourth',...], hint:'...'} // only if order unambiguous, app shuffles. Strings unique.
{type:'match', goal:'...',pairs:[['symptom','cause'],['symptom2','cause2'],...],hint:'...'} // app shuffles. 4-6 meaningful pairs with unique values, concise for UI.
{type:'fields', goal:'...', fields:[['Prompt',['accepted answer','alternative'],'hint'],...]} // short numeric, host names, paths, flags, log values etc, trimmed/case insensitive. 2+ fields. 
```

## Check a change

Run `node tests/test.cjs` against the regenerated build. Update the content totals in `tests/cases.js` for intentional additions. Ensure every starter fails at least one check and every reference solution passes. Verify the retrieval benchmarks after changes to searchable text. Review each answer with a second example. For a new path, add it to the path and artwork order in `src/core.js`, supply an illustration and update the tile positions in the UI.

The course files are trusted JavaScript source. Review new source before building. Never paste untrusted code into the app or use live secrets in fixtures. Prefer small bounded regular expressions for code checks. Avoid broad patterns that accept comments as answers. Real behavior checks belong in the optional workshops with runnable tests.

## Backward compatibility

Preserve IDs, meaning and field types for an existing release. For breaking changes, add a profile migration before the validation pass in `parseBackup` and a test with the previous format. Extend draft migration if you insert or reorder terminal steps or alter answer counts. Verify an export and restore on a copy of your profile.

## Version 2 field cases

The original lessons register the paths. The three additional case files append to them through `casesFor(pathId, cases)` in `src/cases.js`. See `curriculum/enterprise2.js` for endpoints, networking, identity and support. See `curriculum/automation2.js` for scripting, APIs, MCP and AI. See `curriculum/platform2.js` for delivery, cloud, data and design. Each also appends one six-milestone project per path. Finalization sorts by stage, preserving author order inside each stage.

Use this structure inside a case array. Replace the example with reviewed, fictional data. An exhibit has a title and body. Each change row holds a label, correct value and two pairs of incorrect values and the consequences of choosing them. The first verification method is correct. The player sees a shuffled order, stable across saves. Existing drafts store choice indexes. Migrate them explicitly if changing the meaning of an index.

```js
{
 id:'support-example-report', stage:1, topic:'Report scheduling',
 title:'The handoff arrives before the data',
 brief:'Send a complete daily queue report to the morning shift by 08:00 local.',
 lesson:'A scheduled report snapshots the data available when it starts. A successful send only confirms delivery.',
 inspect:[
  ['Load job','Finishes at 07:35 local each day.'],
  ['Report job','Starts at 07:15 local. Runs for 5 minutes.'],
  ['Recipients','Morning desk owns this queue.']
 ],
 fix:[
  ['Start time','07:45',['07:25','The load is still running.'],['08:00','Delivery misses the deadline.']],
  ['Recipient','Morning desk',['Night desk','The morning team misses the report.'],['All staff','The report reaches unrelated teams.']]
 ],
 verify:['Check the latest row and delivery time with the morning desk','Check mail delivery alone','Check that the load job started'],
 debrief:'The 07:45 run finishes by 07:50 under these assumptions. If the load can be late, trigger on its success and alert on delays.',
 recall:['What two things must the shift check?','Data freshness and timely delivery.'],
 ref:['Scheduling concepts','https://kubernetes.io/docs/concepts/workloads/controllers/cron-jobs/']
}
```

## Where to change behavior

- `src/shift.js` draws three different paths, shares a clock and keeps its tickets separate from course drafts. Every path needs cases at all four stages. Add event costs in `shiftMove` and test the effect on deadlines.
- `src/shell.js` supplies the virtual filesystem, interpreter and bounded scenario commands. Use `runSimple` for shared commands, `mappedInput` for task recognition and `contextual` for related probes. Keep writes inside the virtual home or scratch directory. Never send learner commands to a host process. `src/desktop.js` provides the graphical editor and file checks. Mirror changes to the native lab in `workshops/files`.
- `src/studio.js` models each visual exercise as a function of a seed and a sequence of moves. State stays small because the view can be regenerated. Test replay, undo, invalid states and a valid solution. Existing rounds depend on stable action keys.
- `curriculum/roadmap.js` supplies eight assignments per path and eight review briefs. `src/plan.js` pairs paths with foundation projects, then uses the six-milestone project matching the path. Every difficulty appears twice. Adding quests changes the midpoint. Check existing journal entries and migrate the schedule if required.
- `src/v2.css` styles the additional screens. Keep all assets local. The document policy disables external scripts, remote images and network calls.
- `tests/test.cjs` reads the built HTML. `tests/cases.js` checks registry, solutions, progress and fixtures. `tests/expanded.js` checks shell state, simulations, all change outcomes, shift scoring, plan coverage and migration. Update release assertions intentionally. Tests validate structure and solution consistency. A subject expert still needs to check evidence, numbers, distractors and reference relevance. The suite checks the format of reference URLs offline, without visiting those pages.



## Version 3 lessons and onboarding

For every quest ID, add a study card to the matching `curriculum/learn_core.js`, `learn_build.js` or `learn_ops.js`. Then add a walkthrough to the matching `scenes_core.js`, `scenes_build.js` or `scenes_ops.js`. Register both with the exact quest ID. This example pairs with the scheduling case above.

```js
Object.assign(lessonCards,{
 'support-example-report':[
  'Choose a time when the report has all its data',
  'A report usually takes a picture of the records available when it starts. Later updates can miss that copy.',
  'A school prints its lunch count at 9 AM. A class submits its count at 9:05. A new printout after the last class submits includes everyone.',
  'Snapshot',
  'A copy of how something looked at one point in time.'
 ]
})
Object.assign(diagramSteps,{
 'support-example-report':[
  ['file','First copy','The office prints a copy while one class is missing.'],
  ['list','Late class','The last class submits its count after the first copy was made.'],
  ['check','New copy','Print a fresh copy and check the number of classes included.']
 ]
})
```

The five fields are the goal, introduction, worked example, key term and definition. Demonstrate the principle with a different situation from the graded task. Use three steps. Each needs an icon from `drawings` in `src/lessons.js`, a short label of up to 16 characters and a caption that makes sense without the picture. Give the learner a prediction to make or a result to verify.

- `src/welcome.js` renders setup. Keep each path preview, title and icon consistent with the path list. New profiles have no saved name or chosen path. Preserve existing progress when changing preferences.
- `src/lessons.js` renders topic lists, diagrams, examples and lesson links. Study marks are stored separately from completions. Search includes terms, definitions and personal notes.
- `src/workstation.js` pairs each ticket with a quest, a synthetic computer, a short inbox message and a set of tests. Keep the graphical controls and shell connected to the same state. Check the bad initial state, a partial fix, a complete fix and replay. Never forward a command to the real system. Update the ticket count and next-ticket links if adding scenarios.
- `src/academy.css` and `src/workstation.css` control the new screens. Keep keyboard controls, text descriptions, narrow layouts and larger text usable. The build embeds artwork from `assets`.
- Run `python3 build.py` before `node tests/test.cjs` and `node tests/flow.cjs`. The first suite includes `tests/academy.js` for the full catalog, desktop checks and migration. The second starts in an empty profile and drives the event handlers through onboarding, reading, live changes, tests and reload. Also check the actual layout in a browser.

## Version 4 field guides and coaching

Each key of `fieldbook` in `curriculum/fieldbook.js` is a path ID. Supply a title, introduction, five pairs of heading and text, three screenshot stops, one practice task, a question and explanation, three follow-up IDs in the same path, and a primary source label and HTTPS URL. Write examples that work even if the new lab round has different values.

1. Capture the starting state from a fresh practice round. The bundled images use seed 41. Crop to the visible simulator and controls, omitting the header and any personal or customer data. Save as `assets/labs/lab-PATH.jpg`.
2. In `src/reader.js`, set three rectangles for the image. Each array is left, top, width and height, in percentages of the complete screenshot. Check all three at phone and desktop widths, including the enlarged view.
3. The read, explored and self-check flags are bits 1, 2 and 4 in `chapters[path]`. These are self-reported and independent of graded simulator progress. Keep avatar IDs fixed. The display order in `src/welcome.js` can change without renumbering the sprite sheet.
4. Keep stage-specific hints in `src/coaching.js`. New terminal steps and code checks need a short, specific prompt of their own. Check the first attempt, wrong output, changed draft, retry, hint focus, optional solution and replay.
5. The creator information is public metadata in `CREDITS.json`. The build embeds it for the Credits dialog. Never prefill it in profile fields or use a real learner profile in tests or screenshots. Keep release URLs and credits in the README up to date.
6. `src/experience.js` provides local help and motion. Avoid timers that run continuously in the background. Support keyboard use, reduced motion and narrow layouts. Scope new CSS to avoid collisions across the whole document.
7. Run `python3 verify.py` from the project root to rebuild and run all suites. This overwrites the generated HTML. Before a release, review the screenshot gallery and check backup import on disposable data. Never commit a real progress export or files produced in a local practice directory.


## Version 5 starter and mobile material

1. Keep `startSteps` in `src/start.js` in sync with the visible choices and action checks. The same ticket spans six steps. Each phase needs a prompt, a clue, a target and feedback explaining the result. Replays must leave XP unchanged.
2. Add mobile content in `src/mobile.js`. Lessons use fixed IDs and a topic, level, case, short explanation, three interactive clues, a question, a hint and an explanation for each choice. Confirm the linked reference and the practice ticket. Use `mobileRelated` for cases without a dedicated ticket. Avoid version-dependent menu claims unless sourced.
3. `src/phones.js` models the device screens and administration console. Keep the observed state, action, next-step hint, verification and sample support handoff consistent. Use invented test records. Never ask the browser to change device settings or enroll a real phone.
4. Capture the simulated device after its transition ends using a fictional profile. Save the JPEG as `assets/phones/TICKET_ID.jpg`. A matching key in `phonePhotos` powers lesson thumbnails and the larger screenshot dialog. When changing the number of tickets, update the build checks, counters and tests together.
5. `src/compass.js` provides the beginner lookup, home suggestions and study summary. The summary uses fixed course strings and numeric counts. Keep arbitrary learner text, drafts, credentials and file contents out of that export.
6. `src/core.js` stores progress under `techquest.personal.5` and checks older keys only when the current key is empty. `entry` identifies the optional starter or mobile track. `start`, `mobile` and `phones` store verified IDs mapped to true. In-progress simulation choices stay in memory. The returning greeting flag is set at load or after confirmed profile replacement. Never derive the greeting from XP.
7. Run `python3 -B verify.py`. Check `tests/start.js`, `tests/mobile.js`, `tests/phones.js`, `tests/five.js` and `tests/flow.cjs` for coverage. Try touch, keyboard, motion preferences, large type and narrow screens. Inspect long labels including Virtual desktops on a laptop and test opening a screenshot before returning to a ticket.
8. Follow [PUBLISHING.md](PUBLISHING.md) to refresh the published build. The single-file app is duplicated intentionally for local launch and Pages. Keep private drafts, synthetic preview pages and learner exports out of the public tree.
