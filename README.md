<p align="center">
  <a href="https://ahnafmchy.github.io/TechQuest/"><img src="docs/screenshots/Cover.jpg" width="100%" alt="TechQuest Engineering Academy. Learn how systems work. Practice fixing them."></a>
</p>

<p align="center">
  <strong><a href="https://ahnafmchy.github.io/TechQuest/">Open TechQuest in your browser →</a></strong> &nbsp; · &nbsp;
  <a href="#downloads">Downloads</a> &nbsp; · &nbsp;
  <a href="#learning-paths">Learning paths</a> &nbsp; · &nbsp;
  <a href="HANDBOOK.md">Handbook</a>
</p>

# Nine iPhones updated. One failed. Do you roll out to the other 810?

It’s 10:06. The deployment window closes at 11. Your console offers **Expand to full fleet**, but phone M-309 is showing an error. What would you check before touching that button?

**TechQuest is a hands-on IT academy you can play in a browser.** Open a ticket, inspect a simulated device, try a fix and prove it worked. Start with your first computer lesson or jump straight into a production incident. No sign-up, subscription or API key required.

[**Try the ticket**][ticket] &nbsp;→&nbsp; **Mobile academy → Practice tickets → MDM → A ten-device pilot**

<details>
<summary><strong>See the decision and the evidence behind it</strong></summary>

The change was approved for ten phones, with instructions to stop on any failure. Open the log for **M-309**. The update needs **1.2 GB** of free space. The phone has **0.4 GB**. Choose **Hold expansion**, request a storage review and retest that device before asking to expand the rollout.

[![The simulated management console offers a field pilot of ten iPhones or the whole fleet of 820.](docs/screenshots/Console.jpg)](docs/screenshots/Console.jpg)

</details>

## Downloads

**Most learners only need [TechQuest.html][app].** Both files include the same app, lessons, quests, tickets and simulators. The ZIP adds files for running real programs on your computer.

| Choose one | What you get | How to start |
| --- | --- | --- |
| **[TechQuest.html][app]** | The entire browser app in a single offline file. | Save it somewhere permanent and open it in a modern browser. |
| **[TechQuest-Complete.zip][kit]** | Everything in the HTML, plus [local workshops](#local-workshops), editable source, guides, screenshots and tests. | Extract the ZIP. Open `TechQuest/dist/index.html` to play, or start in `TechQuest/workshops/` to run code. |

**On a phone or tablet?** [Play online][play] to avoid mobile file viewer restrictions. On a computer, the same HTML works on Windows, macOS and Linux. You can play without installing Python.

**Already using TechQuest?** The online and offline copies save separately. Before switching devices or renaming a file, choose **Settings → Export progress**. Choose **Import progress** on the new welcome screen. Importing replaces the active profile. [Backup guide](HANDBOOK.md#keeping-your-work) · [Release notes and checksums][release]

## Your first ticket

Choose **I’m new to IT** during setup, then **Begin together**. Six short activities take you from identifying hardware to helping a coworker open a form. If you get stuck, **Hint** gives you a clue and **Show me** highlights the next control.

[![A new learner’s dashboard with the robot guide, the first activity and three learning paths.](docs/screenshots/Home.jpg)](docs/screenshots/Home.jpg)

| Learn the concept | Try it on a device |
| --- | --- |
| [![An illustrated activity about hardware, operating systems and applications.](docs/screenshots/Start.jpg)](docs/screenshots/Start.jpg) | [![An Android ticket with gray briefcase icons and a work profile switch.](docs/screenshots/AndroidCase.jpg)](docs/screenshots/AndroidCase.jpg) |
| Pick the part of a computer you can touch. See how the operating system and apps fit together. | Personal mail works but every work app has gone gray. Find the shared setting and test the inbox. |

**Need a definition?** Open **Help → Explain an unfamiliar term** without leaving the ticket. You can also turn on larger lesson text and reduced motion in Settings.

## Learning paths

| Core paths | Quests | Device tickets | Mobile lessons | Portfolio projects | Study plan |
| :---: | :---: | :---: | :---: | :---: | :---: |
| **12** | **360** | **27** | **36** | **18** | **104 weeks** |

Each path has 30 quests, from beginner to expert. The 360 quests include 240 troubleshooting cases. The 15 desktop tickets, 12 mobile tickets and six guided starter activities are separate. Follow the [two-year plan](HANDBOOK.md#follow-the-two-year-plan) or open any topic at any time.

| Path | What you’ll practice |
| --- | --- |
| **Operating systems** | Inspect Windows, macOS and Linux services. Patch six machines while keeping services available. |
| **Networking** | Trace DNS, TCP/IP, TLS, VPNs and proxies. Find the route sending a private request to the wrong place. |
| **Scripting** | Use Python, Bash and PowerShell to clean an escalation list without dropping valid entries. |
| **APIs and webhooks** | Read HTTP, REST and JSON. Handle duplicate events without sending a second notification. |
| **Identity and access** | Follow OAuth, OIDC, SAML, SSO and SCIM flows. Reconcile role grants after a policy expires. |
| **Support and security** | Triage four tickets against deadlines and collect only the evidence needed for escalation. |
| **SQL and databases** | Investigate queries, indexes and transactions. Recover from a deadlock and complete both transfers. |
| **DevOps and delivery** | Work with Git, Docker, Kubernetes and CI/CD. Stop a failing deployment before it reaches everyone. |
| **Cloud infrastructure** | Study AWS, Azure and Terraform. Restore a region while keeping a single database writer. |
| **Model Context Protocol** | Connect a client and server, discover tools and send a request that matches the tool’s schema. |
| **AI engineering** | Test an agent’s tool choices and measure what a retrieval system misses when the wording changes. |
| **Reliability and design** | Use metrics and queues to handle a traffic spike with limited staffing. |

## Inside the labs

**A Linux dashboard has gone dark.** Two workers are still running. Compare the live port with the configuration file, change one setting and run the health check. Does the running service know about the edit yet?

[![A Linux support ticket with a simulated inbox, logs, service controls and a health check.](docs/screenshots/Desktop.jpg)](docs/screenshots/Desktop.jpg)

The desktop’s file manager and shell share a virtual disk. Run `pwd`, `ls` or `cat Desktop/Ticket.txt` in the Linux shell, then open the same files from the dock. **Reset computer** restores that ticket’s starting state. The simulated desktops and phones leave your real devices alone.

<details>
<summary><strong>Explore more screenshots · Lessons, field guides and desktop labs</strong></summary>

| Study | Practice |
| --- | --- |
| [![Welcome screen with the robot selected.](docs/screenshots/Welcome.jpg)](docs/screenshots/Welcome.jpg) | [![A choice of Windows, macOS and Linux tickets.](docs/screenshots/Desktops.jpg)](docs/screenshots/Desktops.jpg) |
| [![Illustrated field guides by subject.](docs/screenshots/Guides.jpg)](docs/screenshots/Guides.jpg) | [![Compare the routes available to a VPN connection.](docs/screenshots/Tour.jpg)](docs/screenshots/Tour.jpg) |
| [![A DNS lesson with an illustrated example.](docs/screenshots/Lesson.jpg)](docs/screenshots/Lesson.jpg) | [![Match DNS changes to records in a zone file.](docs/screenshots/Coaching.jpg)](docs/screenshots/Coaching.jpg) |

</details>

<details>
<summary><strong>Explore more screenshots · Android, iOS and mobile device management</strong></summary>

[![Mobile academy with Android, iOS and device management tracks.](docs/screenshots/Mobile.jpg)](docs/screenshots/Mobile.jpg)

Each track has 12 lessons, four simulated support tickets and an expert project worksheet. Adjust a permission on one phone, test a rollout or design enrollment for 140 devices with different owners.

| Investigate | Take action |
| --- | --- |
| [![Inspect three clues in an Android lesson.](docs/screenshots/Clues.jpg)](docs/screenshots/Clues.jpg) | [![Allow one app through Work Focus on a simulated iPhone.](docs/screenshots/iOS.jpg)](docs/screenshots/iOS.jpg) |
| [![Choose a phone or management ticket.](docs/screenshots/List.jpg)](docs/screenshots/List.jpg) | [![Plan enrollment for personal and company devices.](docs/screenshots/Mdm.jpg)](docs/screenshots/Mdm.jpg) |
| [![Guided activities and phone cases on smaller screens.](docs/screenshots/Responsive.jpg)](docs/screenshots/Responsive.jpg) | [![A closed Android ticket with the finding, change and verification.](docs/screenshots/Solved.jpg)](docs/screenshots/Solved.jpg) |

</details>

### Take a shift or build a portfolio

- **On-call shift** gives you three competing tickets. Investigations and repairs cost simulated time. Prioritize the work and leave a handoff for the next engineer.
- **Projects** include six foundation projects and twelve larger builds. Work through 96 self-assessed milestones, record evidence and export a Markdown report.
- **Review** brings back the concepts you want to remember. Export a private JSON backup to keep your notes, bookmarks and progress.

## Local workshops

A few study assignments and the support assistant project ask you to run code outside the browser. Use the [complete ZIP][kit] or a copy of the repository. The prebuilt app runs without developer tools. The workshops use Python 3.10+ and its standard library, and keep results separate from in-app XP.

| Workshop | What runs on your computer |
| --- | --- |
| [File operations](workshops/files/README.md) | 12 work orders in a real practice directory |
| [Python](workshops/python/README.md) | 12 functions, starter files, worked solutions and 88 checks |
| [SQLite](HANDBOOK.md#real-local-workshops) | 12 query problems across four in-memory datasets |
| [MCP and retrieval](workshops/integration/README.md) | A local teaching client and server, plus a retrieval benchmark |

<details>
<summary><strong>Build, test or publish a copy</strong></summary>

TechQuest uses plain JavaScript, CSS, SVG and embedded artwork. Browser simulations model selected commands and services. Code repair exercises use pattern checks. The app has no analytics, remote scripts or background AI calls. External references open only when selected.

Run the following from the project root with Python 3.10+ and Node.js 18+. On Windows, replace `python3` with `py -3`.

```sh
python3 -B verify.py
```

This rebuilds the app, checks that `dist/index.html` and `docs/index.html` match, and tests the curriculum, browser logic, launcher and workshops.

[Authoring guide](AUTHORING.md) · [Publishing guide](PUBLISHING.md) · [Release notes](RELEASE.md)

</details>

## Credits

Created by **Ahnaf Chowdhury** · [GitHub](https://github.com/ahnafmchy) · [LinkedIn](https://www.linkedin.com/in/ahnafmchy/) · [Instagram](https://www.instagram.com/ahnaf.chy/)

Built with AI assistance. DM Sans is bundled under the [SIL Open Font License](assets/OFL.txt). Course references link to their original publishers. No general software or content license has been assigned to this project.

[play]: https://ahnafmchy.github.io/TechQuest/
[ticket]: https://ahnafmchy.github.io/TechQuest/#phones/mdm2
[release]: https://github.com/ahnafmchy/TechQuest/releases/latest
[app]: https://github.com/ahnafmchy/TechQuest/releases/latest/download/TechQuest.html
[kit]: https://github.com/ahnafmchy/TechQuest/releases/latest/download/TechQuest-Complete.zip
