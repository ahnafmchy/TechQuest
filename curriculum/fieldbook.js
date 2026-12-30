// Field guides use independent worked examples. The three observation stops
// refer to a fresh round of the same path's simulator, across all seeds.
const fieldbook = {
  systems: {
    title: "Keep the office open through a reboot",
    intro: "The warehouse prints labels until midnight. Six servers need an update before the next shift. You can take three offline at a time. Which three would you pick?",
    sections: [
      ["Follow a label", "A packing clerk signs in, opens a template on a shared drive and sends a label to the printer. That one action depends on three services. Directory checks the account, Files supplies the template and Print manages the job. A service is work a computer does for other programs or people. A host is the machine doing that work. Start your plan by matching each step to the hosts it needs."],
      ["Check what can take over", "Here each service runs on two hosts. Each copy is a replica. Before taking one down, check that its partner is up to date, reachable from the warehouse and able to carry the full workload. Two machines can still share a failing switch or a full disk. A spare that depends on the same broken component offers little protection."],
      ["Add up a maintenance wave", "Say the two Directory hosts need 3 and 9 minutes, the two Files hosts need 4 and 8, and the Print pair need 5 and 7. In this example the team stops sending work to one wave together, then updates those machines one at a time. Each wave has 20 minutes. Picking all the faster machines first takes 12 minutes and leaves 24 for the second wave."],
      ["Trade one pair", "Swap the two Directory choices. The first wave now needs 9 + 4 + 5 = 18 minutes. Its partner needs 3 + 8 + 7 = 18. Both fit, with one replica of every service still online. The two spare minutes per wave are a thin cushion. Before approving real work, include the time to drain jobs, verify service and recover from a failed update."],
      ["Prove it works from the desk", "Wait for the first hosts to finish starting up. A service manager might show Running while the application is still reconnecting to storage. Route a test through the recovered hosts. Sign in with a test account, open a known template and check that one test label arrives exactly once. If it stalls, hold the next wave and keep the working hosts available."]
    ],
    tour: [
      ["Maintenance roster", "Pair the two tiles with the same service name. The number identifies the host. The minutes give its update time."],
      ["Wave A and Wave B", "All six hosts start in A. Moving one tile subtracts its minutes from A and adds them to B."],
      ["Acceptance checks", "Read both conditions. Two balanced bars can still hide a service with both copies in the same wave."]
    ],
    tryIt: "Move one host from each pair into B. If a wave runs long, swap the two hosts of one service. Predict the new totals before you click.",
    check: ["Both Print hosts report Running. A test label stays queued on the updated one. Is the next wave safe?", "Pause. The working partner may still be carrying every successful job. Check where the test stopped and repeat it through the updated host before taking its partner offline."],
    follow: ["print-queue","systemd-dropin","systems-mount"],
    source: ["Microsoft Learn · How cluster updates work","https://learn.microsoft.com/en-us/windows-server/failover-clustering/cluster-aware-updating"]
  },
  network: {
    title: "The VPN connects. Where did the traffic go?",
    intro: "A designer can browse the web and print at the office, but the project archive stopped opening after a network change. Follow one packet to see how the same laptop can make three different choices.",
    sections: [
      ["Separate a name from a route", "DNS turns a name into an address. A routing table tells a device where to send a packet for that address. If the archive name returns the expected address, you have one useful clue. Write down the exact address the app chose. A name can have several answers, and the app might be using a different one from the one you just checked."],
      ["Read the slash", "An IPv4 address has 32 bits in four groups of eight. The number after a slash tells you how many leading bits must match. For `10.41.0.0/16`, the first two groups must be 10 and 41. For `10.41.6.0/24`, the first three must be 10, 41 and 6. A default route marked `0.0.0.0/0` matches any IPv4 destination."],
      ["Trace two destinations", "Imagine a router with a default route to the internet, an office route for `10.41.0.0/16` and a VPN route for `10.41.6.0/24`. The printer at `10.41.90.8` matches the default and the office route. The office route wins because it has the longest matching prefix. The archive at `10.41.6.7` matches all three. Its 24 matching bits send it through the VPN."],
      ["Find the surprising exception", "Someone adds an office route for `10.41.6.0/25`. That extra bit splits the last group in half. Addresses ending in 0 through 127 match the new route. Addresses ending in 128 through 255 stay outside it. The archive now goes to the office, while another server ending in 170 still takes the VPN. In this table, adding the same VPN route again cannot beat the longer match."],
      ["Test the edges", "For a proposed change, predict a gateway for the archive, another server in the upper half, the printer and a public destination. Include one network that should stay unreachable. A specific drop rule discards a matching packet. Deleting that rule could let a broader route carry it. Once the paths match your plan, test the actual app. A correct first hop leaves the return path and the service itself to check."]
    ],
    tour: [
      ["Forwarding paths", "Each middle box gives a destination and its target. The box to its right shows the current decision."],
      ["Static routes", "Find the two entries ending in /24 and /25 with the same starting address. Compare their gateways."],
      ["Legacy", "This destination needs a deliberate Drop decision. Trace which broader entry currently catches its traffic."]
    ],
    tryIt: "Enable the /24 VPN route for Private. Predict what the active /25 will do. Toggle the /25 and compare Private with Printer before fixing the other paths.",
    check: ["With both routes active, where do 10.41.6.126 and 10.41.6.129 go in the worked example?", "The address ending in 126 falls inside the lower /25 and goes to the office. The one ending in 129 falls outside that block, so the /24 VPN route wins."],
    follow: ["ipv4-bench","split-dns","tunnel-overlap"],
    source: ["IETF · IPv4 route selection, section 5.2.4.3","https://datatracker.ietf.org/doc/html/rfc1812#section-5.2.4.3"]
  },
  scripting: {
    title: "Turn a messy export into one clean list",
    intro: "The night shift needs one page per urgent incident. The export has mixed case, spaces and duplicate rows. An empty result could mean a quiet night or a broken script. How can you tell?",
    sections: [
      ["Write the rule in plain English", "Imagine a file with two columns, incident ID and priority. Every row describes an open incident. IDs ignore case in this system. Keep priority P1, skip missing IDs, list each ID once and sort the result. A repeated ID means the same incident. A repeated customer name might represent two different incidents. Choose what makes a row unique before you remove duplicates."],
      ["Read the file as records", "A comma inside a quoted customer name can fool code that splits each line at every comma. Use a reader that understands the file format, such as Python’s `csv.DictReader` or PowerShell’s `Import-Csv`. Confirm the headers before processing anything. A missing Priority column deserves a clear error. An existing column with no urgent rows can give a valid empty list."],
      ["Watch five rows travel", "Your five IDs are `\" ab7 \"`, `\"AB7\"`, `\"\"`, `\"K2\"` and `\"D4\"`. Their priorities in order are `\" p1\"`, `\"P1\"`, `\"P1\"`, `\"P3\"` and `\"P1\"`. Strip the outer spaces and convert both fields to uppercase. Five rows remain. Filtering for P1 leaves four. Removing empty IDs leaves three. Selecting the ID and dropping repeated values leaves two, AB7 and D4."],
      ["Find a lucky mistake", "What happens if you filter before cleaning? The first row disappears because its priority has a space and a lowercase letter. The second AB7 still reaches the output, hiding the bug. Change the first ID to Z9 and run the same test. Now an early filter loses a whole incident. This is why a small example with a carefully chosen difference can teach you more than a huge file."],
      ["Make a repeatable check", "Keep the original export unchanged. Save expected records beside a small sample and compare the exact order, values and number of columns. Include a file with just the headers and another with a missing header. Run twice against the same input. The output should stay the same, with no extra lines from the previous run. Keep notification sending separate until the list checks out."]
    ],
    tour: [
      ["Data preview", "The quotation marks reveal leading spaces, trailing spaces and a name made entirely of spaces."],
      ["Expected one column", "The target is a sorted list of names. Priority still matters while deciding which rows qualify."],
      ["Operation buttons", "Every click adds a step. Look for the operations that need both columns and the one that removes a column."]
    ],
    tryIt: "Try Select name only, then Keep P1 rows. Explain the empty result. Use Retry, clean the two columns first and build a seven-step pipeline without taking a fixed number of rows.",
    check: ["Why could a script that takes the first three names pass today and miss a real incident tomorrow?", "Three happens to be today’s number of qualifying names. A fourth valid name would disappear. The priority, uniqueness and blank-name rules should determine the output size."],
    follow: ["scripting-dispatch","bash-pipefail","scripting-normalize"],
    source: ["Python documentation · Reading CSV files by column name","https://docs.python.org/3/library/csv.html#csv.DictReader"]
  },
  api: {
    title: "Why did one ticket send two emails?",
    intro: "A ticket closes at 9:15. Its owner receives two confirmations. Soon afterward the dashboard shows Pending again. The delivery log holds enough clues to explain both surprises.",
    sections: [
      ["Read the delivery contract", "A webhook lets one app send an HTTP request to another when something changes. A JSON message carries details. Here the sender includes a unique event ID, a ticket ID, a revision number and the full current state. Revisions rise separately for each ticket. A sender may try again if it misses the receiver’s reply. Even a successful save can lead to another delivery."],
      ["Give each identifier a job", "Picture a notebook with a list of event IDs already handled and a separate page for each ticket’s latest revision. The event ID answers “Have I handled this delivery before?” The ticket ID tells you which page to turn to. The revision tells you whether the incoming state is newer than the one on that page. Arrival time alone cannot answer either question."],
      ["Replay a short log", "Event K brings ticket 48 to revision 6, Closed. Save that state and queue one confirmation. K arrives again after a timeout. Its ID is in your notebook, so skip the repeat. Event H arrives with revision 5, Pending, for ticket 48. H is new to you, but the snapshot is older. Record that you handled H and leave the ticket closed. Ticket 92 can still legitimately arrive at revision 1."],
      ["Close the crash window", "Suppose the app sends an email and then crashes before marking K as handled. The next delivery can send another email. A useful design stores the event record, ticket update and a pending message in one database transaction. This pending-message list is called an outbox. A worker sends it later. A retry can still happen after sending, so give the message a stable key and use a delivery service that honors it when available."],
      ["Test a different kind of event", "Replay a duplicate, an older snapshot and two tickets with the same revision. Check both the saved state and message count. Then imagine the sender only sends changes, such as “add two items.” A later change might rely on an earlier one. If a revision goes missing, follow the provider’s recovery process to fetch the gap or rebuild from an authoritative snapshot."]
    ],
    tour: [
      ["Incoming event", "Find the event ID and the ticket ID in the JSON. Only one of them names the record you will update."],
      ["Two ticket cards", "Both start empty. Each will keep its own version and state as messages arrive."],
      ["Seen event IDs", "Compare this history with the notification count after each decision. An old event can be recorded without sending anything."]
    ],
    tryIt: "Process the first three deliveries. Before the fourth, compare its ID and revision with the history. Explain why the next two ignored deliveries need different reasons.",
    check: ["Ticket 8 is at revision 10. A new event for ticket 11 brings its first full snapshot at revision 3. Should you reject it because 3 is smaller than 10?", "Accept the new snapshot in this model. Compare revision numbers only within the same ticket. Ticket 11 has no prior state, and the snapshot contains everything needed to represent it."],
    follow: ["json-contract","api-throttle","api-projection"],
    source: ["Stripe documentation · Event ordering and duplicate deliveries","https://docs.stripe.com/webhooks#event-ordering"]
  },
  identity: {
    title: "Signed in, but still locked out",
    intro: "A new shift lead can sign in and update tickets. The review tab is still unavailable. Before changing any roles, work out exactly which action the app is refusing.",
    sections: [
      ["Ask three separate questions", "Who signed in? Which account did the app find? What may that account do here? Authentication checks identity. Provisioning creates or updates an account and can populate group memberships. Authorization decides whether a particular action is allowed on a particular resource. A successful single sign-on answers only part of the story. Check which organization and account the app is actually using."],
      ["Describe access as actions", "Imagine a volunteer desk at a conference. Everyone can read the schedule. Coordinators can also edit it. One shift lead must review change history. Nobody at the desk should delete sessions. Write one row per person and one column per action. Fill in the intended permissions from the approved request before checking the app. A blank cell is a requirement you can test."],
      ["Build a role from permissions", "In this example Reader gives read access. Support gives read and edit. Audit gives access to change history. The lead needs Support and Audit. Adding Reader contributes nothing because Support already covers it. An Admin role includes Delete, which goes beyond the request. Count the distinct actions the person ends up with, even if several groups supply the same permission."],
      ["Trace the exception", "Suppose a temporary restriction still blocks the lead from reading history. This app gives an explicit denial priority over a role that allows the action. Adding another allowing role leaves the denial in force. Check the policy’s owner, scope and expiry. If the restriction is still required, escalate the conflicting request. In the simulation, the policy is confirmed expired and approved for removal. Real systems use different rules for combining policies."],
      ["Test both sides of the change", "Use a test identity with the same group memberships and follow the app’s refresh procedure. Confirm that the lead can read, edit and review the correct schedule. Use a permission preview or harmless test fixture to confirm Delete remains unavailable. Check that another coordinator still lacks review access. Save the before and after results, who approved the change and when temporary access should end."]
    ],
    tour: [
      ["Staff rows", "Match each person to the request written beneath the table. The reviewer may change from round to round."],
      ["Effective access", "A dash means the action is unavailable. For Delete, that is the desired result for every person."],
      ["Role controls", "Compare the four role buttons with the separate policy control. The policy affects one action for one person."]
    ],
    tryIt: "Give the reviewer Support and Audit. Locate the permission still missing. Retire the expired denial in this lab and check exactly which cell changes.",
    check: ["A reviewer can now read history but can also delete records. Why is the repair incomplete?", "The approved request covers review only in addition to normal duties. Delete is extra access. Trace which assignment supplies it, choose the narrower role combination and verify both permissions again."],
    follow: ["role-review","identity-rule","identity-review"],
    source: ["AWS IAM · One example of policy evaluation","https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_evaluation-logic.html"]
  },
  support: {
    title: "Four tickets, two people, one clock",
    intro: "A meeting starts soon. A remote worker cannot connect, the printer is jammed and two other requests are waiting. Your next assignment can make a second ticket late before anyone touches it.",
    sections: [
      ["Find the real deadline", "Ask who is blocked, which task they cannot finish and whether a workaround exists. A printer jam can stop every shipping order or annoy one person near a working backup. Impact describes how much work is affected. Urgency describes how long it can wait. Also read the service agreement. A deadline to acknowledge a ticket and a deadline to restore service measure different things."],
      ["Draw two timelines", "Give each technician a line starting at the current time. A new job begins after their last commitment ends. Add the estimated duration to get a finish time. In a simple queue with no interruptions, a five-minute job assigned to someone busy for eight minutes ends at minute 13. A colleague who needs seven minutes but is free now could finish six minutes sooner."],
      ["Spot an impossible order", "At a rehearsal, one technician needs four minutes to restore the projector and three to reconnect a microphone. The projector is due by minute 9, the microphone by minute 5. Projector first finishes at 4 and puts the microphone at 7, two minutes late. Reverse the order and they finish at 3 and 7. Both plans use seven minutes. Only one meets both commitments."],
      ["Leave room for surprises", "Subtract the predicted finish from the deadline to find the time left over. Two minutes of slack can disappear while someone locates a cable. If the technician discovers a damaged connector, update the estimate for that ticket and every job behind it. Alert the shift lead early if no valid arrangement remains. State what extra help or workaround would change the outcome."],
      ["Hand over something useful", "Try a short update like “Meeting room B has video. The microphone still drops out in a test call. Jo is checking a spare cable. The backup room is open. Next update at 10:15.” Include the time zone for a remote team. Ask the next owner to acknowledge the handoff. At close, repeat the task that failed and confirm the result with the affected person."]
    ],
    tour: [
      ["Dispatch timeline", "Lee and Sam each have a separate lane. Both start at zero, so work on different lanes can overlap."],
      ["Ticket controls", "The time in the heading is the completion deadline. The time on each name is how long that technician needs."],
      ["Deadline checks", "Four assignments fill the roster. The second check also inspects when every job ends in its lane."]
    ],
    tryIt: "Compare the earliest two deadlines. Assign each urgent job to a technician who can finish it on time. Predict the new end of each lane before placing a longer job.",
    check: ["A ticket takes four minutes and is due at minute 10. Your technician is busy through minute 7. Can you promise to meet that deadline?", "The earliest finish is minute 11. Check whether a qualified colleague has room or whether another assignment can safely move. Escalate the expected miss promptly if the plan still fails."],
    follow: ["priority-desk","support-clock","support-staffing"],
    source: ["Google SRE · Managing incidents and handoffs","https://sre.google/sre-book/managing-incidents/"]
  },
  data: {
    title: "When two database sessions wait forever",
    intro: "Two warehouse workers transfer stock between the same bins in opposite directions. Each update works perfectly by itself. Run them together and one transaction rolls back. Follow the locks to see why.",
    sections: [
      ["Keep one business promise", "A transaction groups related database changes so they can succeed or fail together. Moving three units out of bin 40 and into bin 70 should preserve the combined stock count. If the second change fails, rolling back the transaction undoes the first one too. A commit makes the transaction’s changes permanent under the database’s durability settings. Keep both changes inside that boundary."],
      ["Watch a normal wait", "In this simplified warehouse, a worker needs an exclusive lock before changing a bin’s row. Only one transaction at a time can hold that lock. Session A locks row 40. Session B requests the same row and waits. A can still finish its own work. Once A commits or rolls back, B can acquire the lock and check the current stock. This is ordinary contention."],
      ["Draw the cycle", "Start again. A takes 40 while B takes 70. A asks for 70 and waits for B. B asks for 40 and now waits for A. Draw an arrow from each waiting session to the one holding its row. The arrows form a loop. Neither session can reach the step that releases its locks. This is a deadlock. Waiting longer cannot resolve it on its own."],
      ["Restart the right unit of work", "The lab resolves that cycle by rolling back B. Its lock on 70 becomes available and A’s waiting request takes it. A now has both rows. Let it commit. Start B again and recheck stock before moving anything. Another database may choose a different transaction to cancel. A real application should recognize the reported failure, retry the complete transaction only when appropriate and limit repeated attempts."],
      ["Agree on one order", "Have both transfer routines request the lower row number first, even for a transfer going the other way. A session waiting for row 40 now holds no lock on 70. This removes this particular cycle. Other tables or locks can still create different cycles. Test both transfer directions together and check that stock is conserved and each intended transfer was recorded once."]
    ],
    tour: [
      ["Session A and B", "Both sessions start Active. Each has buttons for the same two row numbers and its own Commit button."],
      ["Row owners", "The two readouts begin at Free. They identify who holds a lock even when that session is waiting for a different row."],
      ["Restart session B", "The lab always chooses B to roll back after a cycle. Wait for that event before using this control."]
    ],
    tryIt: "Give A the lower row and B the higher row. Have A request B’s row, then let B request A’s. Inspect the owners before committing A and restarting B.",
    check: ["A holds both locks and B is waiting for one. Where is the cycle?", "There is only one waiting arrow, from B to A. A can finish without any help from B. Check for a slow or idle transaction before calling this a deadlock."],
    follow: ["sql-guards","sql-transfer","sql-write-skew"],
    source: ["PostgreSQL documentation · Deadlocks and lock order","https://www.postgresql.org/docs/current/explicit-locking.html#LOCKING-DEADLOCKS"]
  },
  delivery: {
    title: "Ship a fix without losing a serving copy",
    intro: "Your team changes a checkout service. The first copy of the new build starts, but a test request fails. Can you replace the entire fleet while keeping every required checkout slot available?",
    sections: [
      ["Follow a release into service", "Git records a particular version of the code. A build turns that version and its dependencies into a container image. A running copy of the app uses that image and its runtime settings. In Kubernetes a Pod groups one or more containers. Here each Pod serves one copy of checkout. Record the image identifier and the configuration together so you can tell what actually ran."],
      ["Start with a small test", "A canary is a small trial of a release. Keep most users on the known working build while you gather evidence. A startup message means the process reached a certain point. A readiness probe asks whether this copy can accept traffic. A live checkout test can expose a further problem, such as a missing shipping option, even when the readiness check succeeds."],
      ["Count two kinds of capacity", "Suppose you need four ready copies and can fit five Pods in this model. Four old copies are serving. A candidate takes the fifth slot but fails a probe. You still have four ready copies and no room for another. Draining one old copy now leaves only three serving. Reject the failed candidate and preserve the four working copies while preparing the correction."],
      ["Watch the middle of the rollout", "Start one corrected copy. During warmup the count is five total and four ready. Once its probe passes you have five ready, so retiring one old copy brings you back to four. Repeat this pattern. A final dashboard with four corrected copies could still hide a minute when only three were ready. Track the lowest ready count and highest total throughout the change."],
      ["Know when to stop", "Real Pods can take time to shut down, and the cluster may briefly use more resources than this exercise models. Allow for that delay. Compare request errors and response times by release. If the new version alone fails checkout, pause the rollout. Check that the earlier version can still read any newly written data before using it for recovery. Confirm the fix with a test purchase in a training environment."]
    ],
    tour: [
      ["Desired replicas", "Count the serving r1 tiles. The separate r2 canary already occupies the spare slot."],
      ["Peak pods and Minimum ready", "Each meter remembers an extreme reached during the rollout. A later recovery cannot erase an earlier dip."],
      ["Controller buttons", "Probe all gathers health evidence. The start and drain controls change the fleet one copy at a time."]
    ],
    tryIt: "Probe the candidate and read the returned status. Reject the failed build. Start a corrected copy and compare Starting with Serving before draining an older one.",
    check: ["A fleet needs five ready Pods. It has five serving and one starting. What happens if you drain a serving Pod immediately?", "Only four ready Pods remain until the new copy is ready. Wait for verified readiness and check the number of available copies again before draining."],
    follow: ["docker-local","probe-budget","rollout-capacity"],
    source: ["Kubernetes documentation · Rolling updates and availability","https://kubernetes.io/docs/concepts/workloads/controllers/deployment/#rolling-update-deployment"]
  },
  cloud: {
    title: "Bring a region back without two writers",
    intro: "The reservations desk has stopped taking bookings. A second site holds a recent copy of the database. Your team has to recover quickly and account for the bookings that might be missing.",
    sections: [
      ["Start two clocks", "The recovery time objective, or RTO, gives the longest acceptable interruption. The recovery point objective, or RPO, tells you how far back in time the recovered data can be from the disruption. Restoring service quickly with yesterday’s data could pass the first target and fail the second. Write down the disruption time and the last committed change you can prove is present at the recovery site."],
      ["Work from the last confirmed write", "Suppose bookings stop at 14:00. The secondary database has applied changes through 13:54. An independent archive contains an unbroken series of records through 13:59. Replaying that log up to the last complete change narrows the potential loss from six minutes to one. That minute could contain no bookings or a hundred. Reconcile actual confirmed reservations once the service is stable."],
      ["Make one writer a rule", "A failed connection tells you what one observer can reach. The original site might still accept traffic from another office. If both sites sell the last seat, each can record a locally valid reservation. Fencing means enforcing that the old writer can no longer accept changes. A tested recovery procedure requires proof of that control before allowing writes at the second site."],
      ["Check the sequence against the budget", "Imagine a rehearsal with a 15-minute outage limit. Detecting the disruption takes two minutes, confirming the fence takes three, replaying logs takes four and promoting the replica takes two. A test booking and the routing change take three more together. Total elapsed time is 14 minutes. There is only a minute left for delays. Include detection and decision time when you plan a real drill."],
      ["Prove that a customer can book", "In the rehearsal, write a marked test booking at the recovery site and read it back. Then point test clients at the recovered endpoint and check their normal route. A direct database test can succeed while clients still use a cached address. Watch errors, record the last confirmed booking and keep the original site isolated until the team has a safe plan to synchronize it."]
    ],
    tour: [
      ["East and West", "East is an unreachable writer. West begins as a replica. Each label describes a different piece of the recovery decision."],
      ["Loss and outage meters", "Estimated lost writes measures the time gap in the data. The outage clock accumulates the minutes spent on actions."],
      ["Recovery controls", "Compare the cost of replaying the archived log with restoring a full backup. Check the stated age of each recovery source."]
    ],
    tryIt: "Fence the primary, then replay the archived log. Compare the two meters before promoting West. Leave time for both a test write and a client routing change.",
    check: ["An outage starts at 08:00. Service returns at 08:12 with data through 07:56. Which lab target is missed?", "The 12-minute interruption fits the 14-minute RTO. The four-minute data gap exceeds the two-minute RPO. A fast return alone would hide this loss."],
    follow: ["cloud-marker","cloud-archive","azure-recovery"],
    source: ["Microsoft Azure · Defining reliability and recovery targets","https://learn.microsoft.com/en-us/azure/well-architected/reliability/metrics"]
  },
  mcp: {
    title: "Follow a tool call from request to reply",
    intro: "An assistant offers to look up a ticket. Behind that small button, two programs have to agree on a language, find the right tool and send a valid request. You can follow the exchange one message at a time.",
    sections: [
      ["Meet the three roles", "The host is the application you use. It manages an MCP client that connects to a server. A server can offer tools such as a ticket lookup, resources such as a reference document or prompts that help structure a task. MCP stands for Model Context Protocol. In this exercise you operate the client yourself. Every server response comes from a local simulation."],
      ["Agree on the conversation", "The client starts with an `initialize` request. It identifies itself and proposes a protocol version and capabilities. The server replies with its own information and the version it supports for the exchange. If the client accepts that version, it sends `notifications/initialized` to signal readiness. This message is a notification. It has no request ID, and waiting for a reply to it would leave the client stuck."],
      ["Read the tool description", "This teaching client asks for `tools/list` before making a call. Find the name `get_ticket` and read its input schema, the description of acceptable arguments. Here the tool requires an integer called `id`. A JSON number such as `108` and the quoted text `\"108\"` look similar on a screen. Only the number satisfies this schema. Discovery tells you what the server offers. The host and server must also enforce who may use it."],
      ["Tell the two IDs apart", "Imagine sending a `tools/call` request numbered 7 to look up ticket 108. The outer JSON-RPC ID is 7. The ID inside the tool arguments is 108. The server’s response uses 7 to match the waiting request. The result describes ticket 108. If another request finishes first, pair each response with its request ID instead of relying on arrival order."],
      ["Check what succeeded", "A successful ping shows the other program can respond. A well-formed reply to a tool call may still report that the requested task failed. Inspect the response for a protocol error, then check the tool result and the returned ticket number before displaying a status. In a real trace, keep sensitive ticket text out of diagnostic logs."]
    ],
    tour: [
      ["Session heading", "The ticket number at the top belongs in the tool arguments. It serves a different purpose from the message ID."],
      ["Four session markers", "Follow Negotiated, Ready, Discovered and Called. The newest exchange will appear first below this row."],
      ["Two call buttons", "Compare the words string and numeric. The schema returned by List tools tells you which form the server accepts."]
    ],
    tryIt: "Initialize, signal readiness and list the tools. Read the description of the required field before choosing a call. Match the response ID to the request below it.",
    check: ["A trace ends with notifications/initialized and no response. What should this teaching client do next?", "The notification needs no reply. After successful version negotiation and the ready signal, this client sends tools/list to discover the available tools and their schemas."],
    follow: ["mcp-roles","mcp-schema","mcp-duplex"],
    source: ["MCP specification · Lifecycle, 2025-11-25","https://modelcontextprotocol.io/specification/2025-11-25/basic/lifecycle"]
  },
  ai: {
    title: "Give an assistant evidence it can use",
    intro: "A support assistant has room for two short notes. Six documents mention the same VPN problem. One belongs to another customer and one expired last week. Which evidence deserves the space?",
    sections: [
      ["Break the question into facts", "A user asks why an internal website fails while the VPN looks connected. You need to know which names require private DNS, which server should answer those lookups and whether a network route reaches it. Write those needs down before you search. A general description of VPNs might use all the right vocabulary and still leave the office-specific question unanswered."],
      ["Understand the retrieval step", "Retrieval-augmented generation, often shortened to RAG, looks up relevant information and supplies selected passages to a model along with the question. A retrieval system may rank passages by matching words, by similarity in meaning or by a mix of both. A strong match tells you that a passage looks related. It says little about whether this reader may see it or whether the instructions are still current."],
      ["Establish which sources qualify", "A tenant is a customer or organization sharing a system with others. In a real application, restrict retrieval to documents the current reader is allowed to use. Recheck access and current approval before sending passages to the model. This training screen deliberately shows fictional candidates from different tenants so you can practice the decision. A real interface should keep other customers’ private documents out of view."],
      ["Spend the input budget", "A token is a unit of text counted by the model’s tokenizer. Imagine you have 300 tokens left for evidence after allowing for the question, instructions and answer. A 170-token runbook covers DNS and routes. A 105-token office note supplies the resolver address. Together they use 275 tokens and cover all three facts. A separate 90-token introduction to DNS would push the total to 365 without filling a gap."],
      ["Grade the answer claim by claim", "For each statement, point to the passage that supports it. If the only current source lists a DNS server but says nothing about a route, ask for the missing network evidence. A claim that the route is definitely broken would go beyond the documents. Test your assistant with questions that have a complete answer, one missing fact and no eligible evidence. Score source selection and answer quality separately."]
    ],
    tour: [
      ["Retrieval results", "Read the customer name in the question. Check the owner and approval status on each document before looking at its cost."],
      ["Context window", "The meter shows space already set aside for evidence. The answer reserve has already been accounted for."],
      ["Three fact labels", "DNS, routes and resolver track coverage. A repeated topic adds cost without filling a new gap."]
    ],
    tryIt: "Select the approved VPN runbook for the customer in the question. Identify the remaining fact, add a qualifying source for it and compare the total with the budget.",
    check: ["An expired note is the only source of the resolver address. What should the assistant report?", "Explain which facts the approved sources establish and request a current resolver reference. Using a guessed address or another tenant’s guide would make the answer unreliable."],
    follow: ["ai-grounding","ai-chunks","ai-retrieval-eval"],
    source: ["Azure Architecture Center · Retrieval in a RAG system","https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/rag/rag-information-retrieval"]
  },
  design: {
    title: "The traffic spike ended. Why is the queue growing?",
    intro: "A photo service receives a rush of uploads at the end of a race. New uploads slow down after two minutes. People still wait for previews. Trace the unfinished jobs to see how long recovery will take.",
    sections: [
      ["Choose something to count", "The web app accepts a photo and puts a preview job in a queue. A worker takes a job and processes it. A fast upload confirmation tells you when the app accepted the file. To understand the delay before the preview appears, measure how many jobs arrive, how many finish and how many remain at the end of each interval."],
      ["Carry work forward", "Imagine three workers completing ten jobs each per minute. Start with no backlog. In minute one, 52 photos arrive. The team finishes 30 and leaves 22. In minute two, arrivals drop to 36. The workers now face 22 + 36 = 58 jobs. They finish another 30 and leave 28. The arrival rate fell, yet the queue grew by six."],
      ["Use spare capacity to catch up", "Suppose arrivals settle at 23 every minute. Of the 30 available completions, 23 cover new demand. That leaves seven for older work. A backlog of 28 takes four more minutes to clear at that pace. Once the queue reaches zero, extra capacity sits idle. You cannot save an unused processing slot from a quiet minute and spend it during tomorrow’s rush."],
      ["Place a short burst", "Try the same first two minutes with one extra worker available for both. Capacity rises to 40. The first minute leaves 12 waiting. The next leaves 12 + 36 − 40 = 8. After the extra worker leaves, two normal minutes at 23 arrivals clear the remainder. Moving that extra help earlier or later changes the highest backlog even if the cost stays the same."],
      ["Look beyond a smooth chart", "The studio assumes identical jobs and workers ready as soon as requested. Real previews vary with file size and may wait for a worker to start. Track the age of the oldest job and the time from upload to visible preview alongside queue depth. A small queue can hide one job that keeps failing. Rehearse a slow worker and check the busiest minute as well as the end of the run."]
    ],
    tour: [
      ["Backlog by minute", "Each point shows unfinished jobs at a minute boundary. The dashed line marks the largest acceptable backlog."],
      ["Arrival bars", "The numbers above the bars are new jobs. Orange marks the scheduled two-minute window, even when temporary staffing is zero."],
      ["Worker controls", "Base workers stay for the run. Temporary workers cover two minutes. Compare both prices with the cost meter."]
    ],
    tryIt: "Locate the two tallest arrival bars. Set the start minute to the first tall bar, add temporary workers and watch how the peak and final backlog change. Keep the run within budget.",
    check: ["A queue has 18 waiting jobs. Capacity is 40 jobs per minute and exactly 40 new jobs arrive each minute. How long until it clears?", "It stays at 18 in this model. Each minute adds as much work as the team completes. To clear the queue, completions must exceed arrivals for long enough to remove those 18 jobs."],
    follow: ["signal-investigation","design-occupancy","queue-pressure"],
    source: ["Google SRE · Queue management under load","https://sre.google/sre-book/addressing-cascading-failures/"]
  }
}
