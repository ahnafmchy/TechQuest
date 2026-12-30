# TechQuest 5.0 • Learner handbook

A local engineering academy for moving from support work into systems, software, cloud and AI engineering.

## Your first session

The **Open TechQuest in your browser** link in the repository opens the hosted version. The standalone download works offline on a desktop. Pick one place for daily use. Progress lives in the current browser, and the two copies do not sync.

1. Choose a nickname. The robot is already selected. You can change your avatar whenever you like.
2. Choose **I’m new to IT**. Set a daily target. You can go over it or stop early.
3. Select **Begin together**. Follow the prompt above the picture. First, pick the part of the computer you can touch. Then learn how software uses it.
4. Unsure? Select **Hint**, then **Show me**. Look for the highlighted control. **Words in this step** explains the terms. From other screens, **Help → Explain an unfamiliar term** opens a searchable list without taking you away from your work.
5. Finish by helping a coworker open a form. The six activities save as you finish each one. You can replay any step. A reload starts an unfinished step over.

The greeting stays at **Welcome** throughout your first visit. Open the app again with a saved profile to see **Welcome back**, even at zero XP. Restoring an existing profile also counts as returning.

![Your first guided activity](docs/screenshots/Start.jpg)

## Start on any desktop

1. Choose one [download](README.md#downloads). Most learners can use **TechQuest.html**. Choose **TechQuest-Complete.zip** if you also want to edit the project or run the [local workshops](#real-local-workshops) on your computer.
2. Save **TechQuest.html** in a permanent folder and open it in your browser. If you chose the ZIP, extract it and open **TechQuest → dist → index.html**. Both contain the same app.
3. Pick a name, an avatar and a starting topic. Select the level that fits you and a daily XP goal. Experience points (XP) track practice. You can change these choices in **Settings**.
4. On Home, choose **Begin together** for the guided tour or **Learning paths** to pick a lesson. Try the illustrated walkthrough before choosing **Start quest**.
5. Open **Settings → Export progress** after the session. Save the JSON file outside this folder.

Everything needed for the browser app is embedded, including the curriculum, searches, evaluation logic, artwork and typeface. No account, package installation, model, API key or internet connection is required. Online reference links are optional. Use the same file on Windows, macOS or Linux. On Android, open the downloaded HTML in a full browser with scripting and local storage enabled. Some file viewers and mobile browsers restrict local scripts, storage or downloads. Check that a test note survives a reload before relying on that setup. The optional command-line workshops are aimed at a desktop.

### Moving from versions 1 through 4

1. Open your old copy and choose **Settings → Export progress**. Keep the original file and the backup.
2. In version 5, choose **Import progress** on the welcome screen or **Settings → Import backup**. Select the JSON backup. Check the name and quest count before confirming. Import replaces the active profile.
3. Check your completed quests, XP and a few notes. You can explore onboarding from **Settings → Change starting path** without losing your work.

A new installation checks for earlier profiles in the same browser storage area. If you see your existing profile, check it before importing anything. Browsers may give separate files their own storage. Quest IDs are preserved. Version 3 keeps its existing avatar, reading marks and desktop progress. Version 1 and 2 profiles start with no desktop tickets resolved and no lessons marked as read. Profiles from version 4 keep their field guide check marks.

### Keeping your work

Your profile is local to the current browser and storage location. Use a normal browser window and one active tab. Changing file paths, browser profiles, device, port or privacy settings can expose a different storage area. Private browsing, cleanup tools and browser resets can discard data. If saving is unavailable, the app displays a warning you can click to export your session.

Use **Settings → Export progress** regularly and before an update. Export includes quest drafts, completions, XP, review history, bookmarks, notes, project records, practice state, the current shift, weekly journal, reading marks, field guide progress, virtual disks and desktop ticket state. Version 5 also stores completed starter steps, mobile decisions and mobile tickets. **Import backup** checks the file and asks before replacing the current profile. Profiles do not merge. For separate machines, bring the latest export with you. If two tabs disagree, export any new work from each before deciding which profile to keep.

Backups and project reports are plain text. Never enter customer records, credentials or private logs. Keep the source kit and a separate copy of your own code and reports. External workshop files are outside browser storage.

For a study partner, choose **Settings → Save learning summary**. Review the Markdown file before sharing. It lists practice history, self-assessed projects and suggested next topics. It omits the name, notes, code drafts and file contents. Restore from the JSON backup only.

### Optional local launcher

If your browser restricts storage for local files, or you want a stable address as you change versions, use Python 3.10 or later. Open a terminal in the extracted TechQuest folder, beside `launch.py`. On Windows use `py -3` in place of `python3` throughout this guide.

```sh
python3 launch.py
```

It opens the app at `http://127.0.0.1:49321/`. The server listens only on loopback, serves the single app page and has no data-writing endpoint. Leave the window open while studying. Press Control+C to stop. Use the same port next time. Export a backup before switching from a file to this launcher, then import it in the newly opened app.

## How to learn

### Start with a lesson

Every quest has a short lesson. **Learning paths** groups them by topic and level. Open a title to study or use the separate **Quest** button to go straight to the challenge. The twelve paths are always available.

- Read the goal and key term. Select each picture or use the arrows to follow the three steps. Pause on the second picture and predict the last one.
- Compare your prediction with the worked example. Open **Go deeper** for the technical explanation, then **Check your understanding**. Try answering before revealing the explanation.
- Use **My notes** to record one thing you could try on a similar ticket. Bookmark the lesson or select **Mark as read**. Reading and solving the quest are tracked separately.
- Choose **Start quest**. If you get stuck, choose **Back to lesson**, then **Resume quest** to keep going from your saved work.

**Study library** lets you search by topic or filter by path and difficulty. Select **Key terms** for short definitions linked to the illustrated lessons. Look under **Bookmarks** and **My notes** to find your own study material. Press Command+K or Ctrl+K to search from anywhere in the academy. If you prefer larger type or less motion, open **Settings**.

### Take a guided tour

Open **Field guides** on Home or in the menu. Search for a problem such as a dropped VPN route. Each guide has three parts.

1. **Read** follows a problem through five short sections. Use the headings in the index to skip ahead. The optional reference opens online. Choose **Finish reading & explore** at the end.
2. **Explore** highlights three places in a screenshot captured from the matching simulator. Tap a number or **Next detail** to change the highlight. Choose **Enlarge** to inspect small text and scroll the image. Close it and choose **Try it yourself** at the last stop.
3. **Practice** gives you a task to try in the lab and a question about a different situation. Rounds can use different numbers. A saved round will be waiting for you. Choose **Guided tour → Practice** to get back from the simulator. Explain your answer, open **Compare your answer**, then select **Mark self-check reviewed**.

The guide check marks record your own reading and review. The simulator verifies your work separately and awards XP. Find both reading and hands-on progress under **Progress**.

### When you get stuck

Tap the robot in the header for tips about the current page. In a quest, choose **Need a hint?** to get a small next step. Follow the button to the relevant control, or choose **Another clue** to narrow it down. The solution is a separate choice. Opening a solution on an unfinished expert quest makes that quest ineligible for the Solo run badge. Other quests are unaffected.

You can reduce motion on the welcome screen. In **Settings**, use **Reduce motion** and **Larger lesson text**, then select **Save settings**. The app also respects the browser’s reduced-motion preference. Press Escape to dismiss a dialog. On a narrow screen, open the top-left menu for all sections.

### Try a 30-minute session

Spend five minutes reviewing due cards. Use the next ten minutes for an example and a self-check. Then attempt a ticket. Before applying a change, write down the symptom you expect to disappear. Finish by naming the test that would convince you the problem is fixed. It is fine to come back to an unfinished quest.

| Stage | Work through | Evidence of progress |
| --- | --- | --- |
| 1. Endpoint support | Operating systems, support and security, basic scripting | Diagnose a storage issue, collect safe evidence and automate the fleet audit. |
| 2. Connectivity and access | Networking and identity | Trace a VPN or SSO failure from the affected client. Finish the branch outage drill and split-access project. |
| 3. Reliable integrations | APIs, Python, SQL and databases | Exercise conditional updates, then build the webhook inbox and prove a retry cannot produce duplicate effects. |
| 4. Delivery and recovery | Git, containers, CI/CD, Kubernetes and cloud infrastructure | Produce an immutable artifact, stop a bad pilot, roll back and rehearse a regional failure. |
| 5. Reliability | Observability and system design | Defend a capacity budget, evaluate an error budget and lead a simulated incident. |
| 6. AI engineering | MCP and AI engineering | Trace the tool lifecycle, evaluate retrieval and document a failure case on unseen questions. |

The 12 paths contain 30 quests each, including 240 interactive field cases across the academy. Each path progresses from beginner to expert. The pin button keeps up to three paths on Home. Each solved quest includes a debrief and adds a recall card to your review deck.

### Follow the two-year plan

**Study plan** has eight 13-week rotations. A new profile opens the plan at a week that fits your starting topic and level. You can choose another week at any time. The first twelve weeks in each rotation revisit the twelve paths. Each week includes a quest set, a practical assignment, a simulator and one project milestone. The thirteenth week combines disciplines. Across all 104 weeks, every quest and all 96 milestones appear once. Work at your own pace. Some builds take multiple sessions. Duration estimates in a project describe the effort for the full project if done consecutively.

Open the highlighted milestone in **Projects**. Save the fictional inputs, build in a local folder, test your result and record evidence against the rubric. Respond to the change request before signing off. Export the Markdown report for your portfolio. Six foundation projects connect pairs of paths and twelve larger projects each have six milestones. You can open any project at any time. Weekly sign-off tracks your own evidence separately from graded activities.

Use **Journal** to download your weekly notes in Markdown. Save project reports and source files with it. A progress backup is the file that can be imported into TechQuest. A report or journal is for reading and sharing.

## Support a phone or manage a fleet

Open **Mobile academy** from the menu. Select a topic, read the short explanation and tap each of the three clues. The picture changes to show what that clue means. Try the decision and read the feedback. The screenshot opens a larger example. **Open practice ticket** takes you to a working simulation.

| Where to begin | What to look for | How to verify |
| --- | --- | --- |
| Android → Wake up a work profile | Personal apps still work. Every work app is gray. Look for the briefcase and the shared work switch. | Refresh the work mailbox and check personal apps stayed as they were. |
| iOS → Find a quiet Focus | The messaging app has notification access. Alerts go quiet only during Work Focus. | Test that one app gets through while other notifications stay quiet. |
| MDM → Who owns the phone? | Check the request, owner, consent and exact inventory ID. | Review which apps and data the proposed enrollment would affect. |

**Practice tickets** lists all 12 cases. Read the request before changing a setting. A check that fails tells you what still needs work. Choose **Hint → Show me** for the next control. You can visit the matching lesson and come back without losing your place in the current session. **Start over** resets this attempt. Completed tickets stay recorded after reload. Open **See a sample handoff** on a completed case to save a text example.

![A pilot deployment with two possible target groups](docs/screenshots/Console.jpg)

The examples use fictional devices. No phone, permissions or management account are required. Real menus and available controls depend on enrollment, product version, hardware and policy. Never test a change on someone’s real device without authorization.

Each topic has four beginner cases, three intermediate lessons, three advanced lessons and two expert lessons. In lesson 12, save the optional project worksheet. Write a plan, test it against the acceptance criteria and keep your evidence separately. These three worksheets are self-assessed additions to the 18 projects in **Projects**. Mobile study and **Start here** are available alongside the 104-week plan.

## Work on a virtual desktop

From Home choose **Virtual desktops**, then pick a ticket. Your own computer can run all three kinds of simulated desktop. Each ticket has a separate set of virtual files, settings and logs.

| Desktop | Five tickets per platform |
| --- | --- |
| Windows dispatch PC | Restore a label printer after a reboot, diagnose a muted headset, recover an internal site after a DNS change, improve warning contrast, grant appropriate access to a shared file. |
| macOS studio laptop | Set a proxy exception for one site, recover an approved brief without losing a draft, release a camera for a meeting, fix a keyboard layout, prepare a minimal diagnostic report. |
| Linux build server | Get a dashboard listening on the right port, export errors in order, free scratch space without losing source files, plan worker capacity, deploy a build while keeping the service online. |

Start with **The silent label printer**. Read the message in **Inbox**, then open **Logs**. Decide which clue explains the failure after a reboot. Open **Settings** to inspect the printer. Use **Send a test label** and check all three results. If a check fails, try one change at a time. **Show a hint** and **Related lesson** are always available.

Try **The dashboard is down** to see how the controls work together. Inspect the live service and compare its port with the configuration file. Edit the file, run the health test and see whether the running process picked up the change. Use the service controls or the shell to restart it. Test again.

The dock lets you switch apps. Drag the title bar on a large screen or use the window controls to make more room. Files and Shell use the same virtual disk. Try `pwd`, `ls` and `cat Desktop/Ticket.txt` from home. Changes persist locally. **Reset computer** restores just that ticket’s starting files and settings. You keep any XP already earned.

These desktops simulate selected parts of each system inside the browser. They do not boot a guest OS, run arbitrary programs, or access your real files or devices. Use the optional local workshops below when you want to practice with native programs.

### Practice under pressure

**Practice labs → On-call shift** draws three cases from different paths at the difficulty you select. A simulated clock advances only when you take an action. Acknowledge customers, compare deadlines and spend time on evidence, staged changes and verification. Leave a handoff on every ticket. Late tickets stay open until resolved. Review your score, event log and debriefs, then export the handoff before starting a new queue. This practice mode leaves quest drafts and completions alone. Handoff content is self-assessed.

### Progress mechanics

- Each starter step awards 15 XP, a correct mobile decision awards 25 XP and a verified mobile ticket awards 75 XP. Only the first success for each activity earns points. These completions count as practice.
- A first quest completion earns 50–190 XP based on difficulty and format. Replays can count toward a daily challenge without awarding the same XP twice.
- A new card is due the next day. Good and Easy advance due reviews by one or two boxes, up to 60 days. Again puts the card back into the session. A successful early review preserves the scheduled date. The first successful recall and subsequent due recalls earn 10 XP, at most once per card per day.
- The streak counts consecutive active dates in your local calendar, with the current day available to keep it going. The activity rings show daily XP against the current goal. Your level reflects practice volume.
- A desktop ticket earns 75 XP on the first verified fix. Visual simulators award 60 XP per verified round. A file work order earns 25 XP the first time you pass it on a machine. An on-call shift awards 75% of the practice score, rounded. Project milestones use self-assessment against visible checks.

### What runs where

**Shell workshop** has three persistent practice disks. Choose Linux, Windows or macOS. No OS is preselected. Navigate folders, inspect or edit text, and verify the 12 work orders on each machine. For a mouse or touch-only start, use **+ Folder** to create `archive` at home. Then open **Documents → notes.txt → Save a copy** and choose the new folder. The grader checks the resulting files. The file browser and shell share a working directory. Resetting a disk removes its virtual files and history but preserves completed work orders. Quest terminals have their own fixtures. Explore between steps without losing the task. Finishing a quest clears its temporary disk.

Try these lines one at a time in a fresh shell workshop.

```sh
pwd
ls -la
cd Documents
cat notes.txt
cd ..
mkdir archive
cp Documents/notes.txt archive/
diff Documents/notes.txt archive/notes.txt
grep ERROR logs/app.log | wc -l
```

**Check files** on the first order should now pass. Use Up and Down to recall history, Tab to complete a unique path and `help` to list tools. Windows mode includes a PowerShell subset with commands such as `Get-ChildItem`, `Get-Content` and `Set-Location` alongside shared text utilities. The virtual shell supports a limited grammar and flags. It models Windows output as text, has no OS process access, and simulates specific service responses. It does not execute scripts, download software or connect to real systems. Files are capped at 32,768 characters with a separate limit on each disk. Keep larger experiments in the native workshop.

**Field cases** use authored evidence and change outcomes. Use **Concept guide** for background. Test another setting to see what breaks and explain why a plausible alternative fails. Guided code repairs use pattern checks, which can miss errors or reject different correct solutions. JSON exercises compare values and types. Use the native programming workshops for execution tests.

**Visual simulators** let you change a model, observe the result, undo an action and try a new round. Some rounds vary the inputs while the underlying protocol and constraints stay the same.

| Path | Experiment |
| --- | --- |
| Operating systems | Move hosts between patch windows while keeping replicas available. |
| Networking | Toggle routes and inspect the forwarding graph. |
| Scripting | Build a data-cleaning pipeline and inspect the rows after each step. |
| APIs and webhooks | Handle retries and out-of-order snapshots without duplicate side effects. |
| Identity and access | Allocate roles in a live access matrix and test effective permissions. |
| Support and security | Assign tickets across a small dispatch team. |
| SQL and databases | Interleave two transactions to reproduce and recover from a deadlock. |
| DevOps and delivery | Stop a bad canary and replace a fleet within capacity limits. |
| Cloud infrastructure | Fence a writer, promote a replica and verify a regional failover. |
| Model Context Protocol | Negotiate a session, discover tools and issue a validated request. |
| AI engineering | Choose evidence under a context budget. |
| Reliability and design | Change queue capacity and examine the backlog graph during a surge. |

Other practice environments cover incident command, IPv4 subnets, HTTP requests, service capacity and retrieval. The retrieval bench uses the original 120 lessons as a fixed corpus for reproducible scoring. Study library search covers all 360 entries. These are simplified training models. The app does not certify production readiness.

## Real local workshops

Use Python 3.10+ with the standard library. No pip packages are required. Run these commands from the extracted TechQuest folder, opening a new terminal in that folder for each workshop. Edit only your own copies. These are real programs running with your normal permissions, so use the included fictional data and code you trust.

**Native shell workshop** recreates the same 12 work orders in a real practice directory. Use your own shell, editor and filesystem tools. Check the results from the same directory where you initialized the folder. Read [the file workshop guide](workshops/files/README.md) for the assignments, Bash and zsh walkthroughs, PowerShell examples and solution key.

```sh
cd workshops/files
python3 files_lab.py init
python3 files_lab.py check
```

The initial check should report zero passes. Work only inside the generated `TechQuest-lab` folder. The grader reads files you produce and never runs your answers.

**Python field lab** has 12 programming assignments with starter files and 88 reference checks. Begin with storage headroom and finish with deployment waves and incident reconstruction. See [the Python lab guide](workshops/python/README.md).

```sh
cd workshops/python
python3 -B check.py --list
python3 -B check.py 01
```

The initial TODO is intentional. Implement the function in `starters/01_headroom.py`, save and rerun the last command. Reference solutions are in a separate folder.

**SQLite workbench** runs 12 query problems against four in-memory datasets, including joins, aggregates and window functions. Requires Python with SQLite 3.25+. Browser SQL lessons use PostgreSQL examples. The workshop uses the SQLite dialect.

```sh
python3 workshops/sql_lab.py
```

Type `.schema`, then `.data tickets`. Submit a query ending in a semicolon. Try `.hint`, `.solution`, `.next`, `.progress` and `.quit`. Session results reset on exit. Resume with `python3 workshops/sql_lab.py --task 8` for task eight. Save queries you want to keep in your own SQL file.

**Integration workshop** runs a real pair of processes implementing a teaching subset of MCP 2025-11-25. See [the integration guide](workshops/integration/README.md) for the four exercises, retrieval benchmark and limitations.

```sh
cd workshops/integration
python3 -B client.py --trace --ticket 102
python3 -B client.py --evaluate
python3 -B -m unittest -v
```

The supplied retrieval baseline intentionally misses a synonym. Measure the change after your fix. The client and server communicate over standard input and output without a network or model provider. Workshop scores stay separate from the app. Record results in your project evidence fields.

## Maintain and extend the academy

See [AUTHORING.md](AUTHORING.md) for the lesson format, file map and content checks. Export progress before replacing a build. All JS, CSS, course files and local assets are included. You can add quests without a subscription.

```sh
python3 build.py
node tests/test.cjs
node tests/flow.cjs
python3 -B tests/test_launcher.py
python3 -B workshops/files/files_lab.py --test
python3 -B workshops/sql_lab.py --test
python3 -B workshops/python/check.py --solutions
python3 -B -m unittest discover -s workshops/integration
```

Only the JavaScript regression tests use Node 18+. The build needs Python alone. You can play the included build without either one. The embedded DM Sans subsets carry the SIL Open Font License in [assets/OFL.txt](assets/OFL.txt) and in the HTML. The pixel art and interface assets are bundled locally.

### Reference material

Quest references point to further reading from standards bodies, vendors and maintainers. Online materials may change. Check the version in use and your organization’s procedures before applying a concept to a live service.

- [Browser storage and file URLs](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage)
- [IPv4 CIDR addressing](https://www.rfc-editor.org/rfc/rfc4632.html)
- [Managing incidents](https://sre.google/sre-book/managing-incidents/)
- [Python’s SQLite module](https://docs.python.org/3/library/sqlite3.html)
- [MCP specification pinned for the workshop](https://modelcontextprotocol.io/specification/2025-11-25)
