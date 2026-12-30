// Portfolio projects use only local fixtures. IDs and rubric ordering are stable.
const projects = [
{
  id:'fleet-handoff', title:'A fleet audit the help desk can share', path:'systems', duration:'3–5 hours',
  requires:['disk-space','event-window','python-counter','log-allowlist','python-publish'],
  brief:'The desktop team needs a weekly storage report before a 10 GiB deployment. Three inventory tools export different units, repeated uploads arrive late, and a previous report included private support notes. Build a local Python pipeline from these fictional records. Give technicians enough evidence to act while keeping the raw inventory out of the report.',
  evidence:`asset,os,seq,free,unit,owner,note
M4,macOS,11,6144,MiB,person-a,"case X, owner away"
W2,Windows,8,12884901888,bytes,person-b,demo-cookie
L8,Linux,5,10000,MiB,person-c,medical-demo
M4,macOS,10,18,GiB,person-a,obsolete
W9,Windows,6,unknown,bytes,person-d,private-demo
L8,Linux,5,10000,MiB,person-c,medical-demo
M5,macOS,1,10,GiB,person-e,unlisted`,
  milestones:[
    {
      title:'Normalize the inventory',
      task:'Save the fixture as UTF-8 CSV. Use Python’s csv module to read quoted fields and validate asset, platform, sequence, nonnegative integer capacity and unit. Convert every valid value to integer bytes. Keep invalid row numbers and short reason codes separately. The header is line 1. Never record the entire rejected row in an error.',
      proof:'Run your importer once on the original and once with an added row whose unit is MB. Capture counts and sanitized rejection summaries. Explain why decimal MB cannot simply be treated as MiB.',
      rubric:['The original has six valid rows and one rejection on line 6.','W2 converts to 12,288 MiB without rounding or floating point.','The extra unsupported unit produces a second rejection without exposing the record.']
    },
    {
      title:'Resolve late and duplicate reports',
      task:'Group valid rows by asset. Choose the largest numeric sequence, collapse identical repeats and flag conflicting values at the same sequence for review. A rejected measurement must never become a zero. Classify an asset as low only below 10,240 MiB. Report the positive shortfall relative to that target.',
      proof:'Reverse the input rows and compare the sorted asset reports. Then copy the L8 record and change only its free value to 20000 at the same sequence. Show how your conflict rule prevents an arbitrary winner.',
      rubric:['M4 needs 4,096 MiB and L8 needs 240 MiB.','W2 and M5 pass, including the exact threshold.','Changing input order leaves results stable and conflicting L8 measurements trigger review.']
    },
    {
      title:'Publish a narrow handoff',
      task:'Write a deterministic JSON report with an explicit field list for asset, OS, status and shortfall in bytes. Include W9 with an unknown status and null shortfall. Place review summaries in a separate file. Publish through a temporary file in the output directory and replace the finished report only after validation.',
      proof:'Add a new source column filled with SAMPLE_PRIVATE. Search both outputs and the console transcript for every owner, note and the new marker. Inject a failure just before replacement and compare the previous report bytes.',
      rubric:['Exactly five original assets appear once each, sorted by ID.','No source-only personal field or marker appears in published data or diagnostics.','A simulated interruption leaves the prior complete report readable and unchanged.']
    },
    {
      title:'Make the audit repeatable',
      task:'Package one local command, automated tests and a short operator guide. Explain what each platform administrator should check before approving a cleanup. Distinguish stale inventory from genuinely low storage. Leave every endpoint unchanged. Define who checks rejected records and how to confirm a deployment can proceed.',
      proof:'Run the package from a clean scratch folder twice. Record the command, test count and a three-line shift handoff that names the affected assets, missing evidence and next owner.',
      rubric:['Two runs on unchanged input produce identical report bytes.','Tests cover invalid numeric input, duplicate data, a conflict and an interrupted publish.','The handoff sends W9 for measurement and gives M4 and L8 separate verified follow-ups.']
    }
  ],
  twist:'M4 now sends sequence 12 with free=-1. The last valid value is still available. Revise your output contract so operators can see the last known reading without mistaking it for current deployment approval.',
  review:'A strong revision separates freshness from capacity, blocks approval on an invalid newer observation and keeps personal data outside diagnostics. Demonstrate that a valid sequence 13 clears the uncertainty without changing history.'
},
{
  id:'split-access', title:'The two faults behind one outage', path:'network', duration:'3–4 hours',
  requires:['compare-dns','split-dns','tunnel-overlap','oidc-validation','incident-radio'],
  brief:'At 09:00 UTC, VPN policy and portal registration changed together. Remote staff report a broken portal. Build an offline replay and response plan from these simulated probes. Use local data only.',
  evidence:`{
  "target":"desk.ops.example",
  "privateAnswer":"10.30.8.40",
  "resolver":"10.30.0.53",
  "vpnPrefix":"10.30.0.0/16",
  "approvedSuffix":".ops.example",
  "expectedAudience":"desk-web",
  "groups":[
    {"id":"A","users":18,"suffix":".old.example","aud":"desk-web"},
    {"id":"B","users":7,"suffix":".ops.example","aud":"desk-test"},
    {"id":"C","users":5,"suffix":".old.example","aud":"desk-test"},
    {"id":"D","users":10,"suffix":".ops.example","aud":"desk-web"}
  ],
  "probes":[
    "09:02 A system DNS NXDOMAIN, direct private DNS 10.30.8.40",
    "09:03 B system DNS 10.30.8.40, TCP 443 OK, TLS OK, OIDC audience rejected",
    "09:04 C system DNS NXDOMAIN, direct private DNS 10.30.8.40",
    "09:05 D portal test passed"
  ],
  "lastUpdate":"09:05",
  "updateMinutes":15
}`,
  milestones:[
    {
      title:'Map impact before guessing a cause',
      task:'Parse the JSON with a local script or spreadsheet. Draw the path from suffix policy through DNS, routing, TCP, TLS and OIDC to the portal. A suffix mismatch selects a home resolver returning NXDOMAIN. A match returns the private answer. Both corporate IPs use the VPN prefix. All transport and token checks other than audience pass in this fixture.',
      proof:'Tabulate population, first failure and unobserved checks by group. Separate recorded facts from inferences.',
      rubric:['The baseline accounts for 40 staff and 30 affected users.','DNS blocks 23 users and audience rejection is initially observable for seven.','C’s initial sign-in outcome remains unobserved until DNS succeeds.']
    },
    {
      title:'Test competing explanations',
      task:'Implement a pure replay function over a group and optional replacement suffix and audience settings. Return the first failed gate or success. Use a real address membership check or documented prefix calculation for the two private IPs. Compare baseline, DNS-only, registration-only and combined repairs without changing the source fixture.',
      proof:'Save a four-column results matrix and explain why a successful direct resolver probe cannot validate the system DNS policy. Show which defect becomes visible only after the first repair for C.',
      rubric:['A DNS-only correction leaves 12 users blocked.','Correcting only the registration leaves 23 blocked.','Both corrections restore all 40 and D remains healthy in every run.']
    },
    {
      title:'Stage independent changes',
      task:'Draft two reversible configuration diffs. Limit the resolver change to the approved suffix. Map the affected portal clients to the approved registration. Keep issuer, audience, TLS and signature checks strict. Define one pilot per impacted group and a healthy control. Preserve each prior setting so the changes can be reversed independently.',
      proof:'Replay A with the DNS change, B with the registration change, and C after each change. Add an unrelated public lookup that should still use its original resolver and an intentionally wrong audience that should still be rejected.',
      rubric:['Both changes name an owner, pilot group, verification and rollback condition.','The unrelated public control keeps its original route and resolver.','The negative audience test fails even after the valid portal sign-in succeeds.']
    },
    {
      title:'Write the handoff and close criteria',
      task:'Write an initial staff update, an internal timeline and an engineering closeout. Include the update deadline, affected population and a safe path for support escalation. Require fresh portal sessions plus checks of both resolver behavior and application access in every group before calling the incident resolved.',
      proof:'Give a second operator the replay inputs, expected matrix and two rollback instructions. Record the group counts after reversing each repair separately. Label all measured outcomes as simulation results.',
      rubric:['The next update is due at 09:20 UTC.','The staff message describes impact without exposing internal names or token data.','The closeout separates both contributing changes and proposes a regression test for each.']
    }
  ],
  twist:'After both repairs, two members of D report a home LAN route of 10.30.8.0/24. Both keep the existing VPN /16 route. Add this subgroup and determine which address remains reachable and which path now wins for the portal.',
  review:'A senior reviewer expects 38 successes under the revised model if the LAN has no portal. The resolver remains reachable through the tunnel. Explain the tradeoff of a temporary /32 exception against a longer-term addressing change, including the local device that could become unreachable.'
},
{
  id:'receipt-ledger', title:'A ticket inbox that survives retries', path:'data', duration:'4–6 hours',
  requires:['api-retry-key','api-webhook','api-projection','sql-guards','sql-transfer'],
  brief:'A vendor sends duplicate and out-of-order ticket webhooks. Build a local Python and SQLite receiver reading the CSV below. Retain valid events, project current ticket state and schedule one notification per visible change.',
  evidence:`tenant,event,ticket,revision,status
blue,e1,007,1,open
blue,e2,007,3,closed
blue,e1,007,1,open
blue,e3,007,2,pending
green,e1,007,1,open
blue,e2,007,3,open
blue,e4,009,1,open
blue,e5,009,1,open
blue,e6,009,2,closed
green,e2,007,2,invalid`,
  milestones:[
    {
      title:'Define durable identities',
      task:'Build a local SQLite schema for receipts, current tickets, an outbox and rejected deliveries. Keep tenant, event and ticket IDs as text. Scope event uniqueness by tenant. Use a compound tenant and ticket key for current state. Permit only open, pending and closed statuses with positive integer revisions. Define a stable outbox key for tenant, ticket and revision.',
      proof:'Inspect the schema from a fresh database. Attempt an invalid status, a duplicate receipt and two tickets with identical IDs in different tenants. Record constraint outcomes. Enable foreign key enforcement on every connection if you use references.',
      rubric:['Ticket 007 round-trips as text including both leading zeros.','The same event ID in different tenants is valid.','A duplicate event within one tenant and an invalid current status fail database checks.']
    },
    {
      title:'Classify every delivery',
      task:'Read the CSV in order. Record a new valid receipt even if its revision is stale. Treat a repeated event with identical content as a retry. Quarantine a changed payload for an existing event or invalid status. A different event reporting the same revision and state is valid but causes no change. Project only strictly newer revisions.',
      proof:'Create a numbered decision log and compare each input row to the persisted facts. Use bound SQL parameters. Explain the different outcomes for the repeated e1, the second blue e2 and blue e5.',
      rubric:['Seven distinct valid receipts persist after the first pass.','There is one exact retry, one event conflict and one invalid status.','Current rows are blue 007 closed at 3, blue 009 closed at 2 and green 007 open at 1.']
    },
    {
      title:'Make the commit boundary visible',
      task:'Use one transaction per accepted delivery for the receipt, projection and any outbox insert. Acknowledge only after commit. Enqueue once each time the projection first appears or changes status. On an empty database inject a failure after writing the first projection and before writing its notification. Roll back and retry the original feed.',
      proof:'Reopen the file before retrying. Count each table and show that the failed transaction left no partial ticket. Run the full feed twice and compare sorted snapshots of receipts, current tickets and outbox keys. Track rejection attempts separately.',
      rubric:['Before retry, all three business tables are empty.','The complete feed produces five distinct outbox rows.','A repeated full feed changes none of the three business snapshots.']
    },
    {
      title:'Exercise the delivery gap',
      task:'Write a mock worker that reads pending outbox entries and records delivery in a separate local sink keyed by the stable notification ID. Simulate a crash after the sink accepts a notification but before the worker marks it sent. Restart and drain the queue. Keep a count of delivery attempts and unique effects separately.',
      proof:'Demonstrate the crash window with two committed operations and a restart. Show a query for pending notifications, the final sink keys and a recovery note describing what would happen if a real downstream service lacked idempotency support.',
      rubric:['A single injected crash produces six attempts and five unique sink effects.','All five outbox entries eventually show sent and no pending row remains.','The write-up identifies where duplicate delivery is still possible outside SQLite.']
    }
  ],
  twist:'Append blue,e7,007,2,closed. The original revision 2 said pending, while the current ticket is already closed at 3. Detect historical revision conflicts even for stale deliveries. Preserve the original facts and avoid another notification.',
  review:'Look for an explicit consistency check on tenant, ticket and revision against accepted history. A comparison with current state alone misses the contradiction. Explain how concurrent writers would serialize that check and how an authorized correction would be represented.'
},
{
  id:'release-rehearsal', title:'Ship a fix and rehearse rollback', path:'delivery', duration:'4–6 hours',
  requires:['docker-local','build-cache','ci-promotion','canary-denominator','expand-contract'],
  brief:'A ticket formatter passed initial checks but failed its pilot. Build a local CI/CD pipeline to reproduce the failure, block promotion and restore the prior artifact. Use standard Python, optionally with a cached local container image.',
  evidence:`{
  "active":"r1",
  "candidate":"r2",
  "formatters":{"r1":"preserve","r2":"integer_then_text"},
  "smoke":["812","49"],
  "reported":["007","0004","0"],
  "policy":{"minRequestsPerGroup":200,"maxExtraErrorPoints":1,"aggregateWarningPct":2},
  "observations":[
    {"release":"r1","requests":700,"errors":7},
    {"release":"r2","requests":300,"errors":12}
  ],
  "repairPilot":{"release":"r3","requests":300,"errors":3}
}`,
  milestones:[
    {
      title:'Build the same artifact you test',
      task:'Read a JSON object like {"id":"007"} from standard input. Print its ID as a JSON string. Implement both fixture behaviors. For integer_then_text, convert the ID to an integer and back. Package each release once as a Python zipapp with a main module. Record the release, source revision label, artifact filename and SHA-256 digest in a manifest.',
      proof:'Use a temporary project directory. Run both immutable packages on the smoke inputs and reported inputs. Save one transcript proving the original smoke checks passed even though a real ticket loses information.',
      rubric:['Both releases preserve 812 and 49.','The candidate turns 007 into 7 and the active release preserves 007.','Each tested release maps to exactly one package digest in the manifest.']
    },
    {
      title:'Automate the promotion decision',
      task:'Write one local CI command that verifies the digest, runs tests and evaluates pilot evidence. First replay the historical decision with just the smoke suite. Require the minimum request count for both groups. Reject a candidate whose error percentage exceeds the control by more than the allowed percentage points. Report aggregate health separately.',
      proof:'Show the per-group numerators, denominators and rate difference. Reduce the candidate count to 199 in a copy and demonstrate an insufficient-evidence state that cannot promote. Record distinct failure reasons for an altered package and a bad pilot.',
      rubric:['The control is 1% and the candidate is 4%, a three-point regression.','The blended 1.9% is below the warning threshold while promotion is still blocked.','An under-sampled pilot and a digest mismatch both stop the pipeline.']
    },
    {
      title:'Rehearse a container rollback',
      task:'Model two deployment slots as local directories referencing verified artifacts. Put r2 in the pilot slot and send its test stream back to r1 on rejection. Keep r2 for diagnosis. Write a container run specification with a fixed image ID, read-only package mount, no network and no published ports. If a matching image is cached, use Docker with --pull=never and --network=none. Otherwise execute the identical package contract through a Python subprocess.',
      proof:'Record the selected slot and exact digest before and after rollback. Feed 0004 to the restored version. Label whether the evidence came from Docker or the subprocess rehearsal and list one runtime property the fallback cannot test.',
      rubric:['The restored package digest matches the original r1 without a rebuild.','The restored command outputs the string 0004 with all zeros intact.','The container specification prevents network access and on-demand pulls.']
    },
    {
      title:'Close the test gap',
      task:'Add permanent regression checks for every reported input and build r3 with exact string preservation. Run the strengthened pipeline on both r2 and r3. Compare repairPilot with the original r1 control. Promote only the tested package and leave a documented rollback reference.',
      proof:'Record the first failing check for r2, the passing test count for r3, the pilot decision and the final active digest. Repeat the promotion command to show it is safe to retry.',
      rubric:['Regression tests catch r2 before a pilot is required.','The new pilot matches the 1% control rate and satisfies sample requirements.','Repeating promotion leaves the active release and rollback target unchanged.']
    }
  ],
  twist:'A delayed r2 promotion job resumes after r3 is active. Its original authorization assumed r1 was still active. Add a conditional update that rejects a stale expected digest even if the old job has a cached green result.',
  review:'The strongest designs compare current state and update it under the same lock or transaction. Test two workers against one expected release. A stale worker must leave the winning release and its rollback reference intact.'
},
{
  id:'region-drill', title:'Prove a regional recovery plan', path:'cloud', duration:'4–6 hours',
  requires:['terraform-first-plan','tf-moved','state-writer','azure-recovery','vpc-priority'],
  brief:'A ticket service has an AWS primary and Azure recovery site. Evaluate a proposed failover guarantee and Terraform rename using this offline model. Produce a design, plan review and timed rehearsal without cloud credentials or deployments.',
  evidence:`{
  "aws":{"network":"10.20.0.0/16","service":"10.20.4.0/24","writer":"primary"},
  "azure":{"network":"10.40.0.0/16","service":"10.40.8.0/24","warmUnits":2,"maxUnits":5},
  "requestsPerSecond":240,
  "capacityPerUnit":80,
  "headroomPctOfDemand":25,
  "incidentUTC":"12:00",
  "lastVerifiedCopyUTC":"11:54",
  "rtoMinutes":32,
  "rpoMinutes":5,
  "minutes":{"detect":3,"fence":4,"verifyCopy":6,"scaleToFour":11,"promote":4,"route":3,"check":5},
  "state":{"address":"terraform_data.standby","id":"lab-az-7","input":{"region":"azure","units":2}},
  "desiredAddress":"terraform_data.recovery"
}`,
  milestones:[
    {
      title:'Draw the failure boundary',
      task:'Create an architecture diagram with service subnets, client entry point, writer, replication path and recovery site. Treat replication as an application-managed asynchronous copy. Explain identity, name resolution and data dependencies that must survive primary loss. Check subnet containment and network overlap locally. Calculate required throughput including the stated headroom as a percentage of demand.',
      proof:'Document subnets, capacity and assumptions. Explain writer change authority and how to prevent writes at the old site during a partition.',
      rubric:['Both service subnets fall within separate, nonoverlapping parent networks.','The target is 300 requests per second, requiring four units with 320 total capacity.','The diagram identifies one active writer and a verifiable fencing mechanism.']
    },
    {
      title:'Review the Terraform rename',
      task:'Write a local HCL example with a terraform_data resource named recovery and the unchanged input object. Add a moved block from the old address. Implement a small offline comparison of the JSON state and desired address with and without this mapping. It should describe a simulated plan. Terraform itself is optional. Use only the built-in resource if already installed.',
      proof:'Record the predicted address and ID before and after the move. Compare the unassisted remove-and-create proposal with the mapped move. Explain how you would serialize state writers and why a new plan is required if state changed after review.',
      rubric:['The moved block uses both exact resource addresses from the fixture.','The mapped comparison keeps lab-az-7 and both input values unchanged.','The review separates the address change from scaling and flags unapproved replacement.']
    },
    {
      title:'Calculate the critical path',
      task:'Write a timeline simulator using minutes from the incident. Run every action serially in the listed order. Then allow verification and scaling to start together only after fencing. Promotion waits for both. Routing follows promotion and service checks finish the drill. Calculate the age of the verified copy at the incident separately from recovery duration.',
      proof:'Produce a start and finish time for each action in both schedules. Treat these as conditional times if promotion were approved. Compare both recovery objectives and identify where the real runbook must pause.',
      rubric:['The serial schedule takes 36 minutes and misses the 32-minute target.','The parallel schedule takes 30 minutes and would finish at 12:30 UTC.','The verified copy is six minutes old and exceeds the permitted loss window by one minute.']
    },
    {
      title:'Run the decision meeting',
      task:'Write a decision record for the original drill. Then replay with a newly verified 11:58 copy available from the start. Include a read-only contingency, fencing confirmation, capacity check and a reconciliation test using a synthetic ticket written after promotion. Define a safe return plan once the old site comes back.',
      proof:'Show both approval outcomes and the authority required for any exception. Document a failed fencing check as a separate stop case. Explain how you would preserve writes created at the recovery site before switching back.',
      rubric:['The original schedule cannot claim both objectives were met.','The revised copy has two minutes of exposure and the modeled schedule meets both targets.','An unconfirmed fence blocks promotion even with a fresh copy.']
    }
  ],
  twist:'Demand climbs to 310 requests per second. Keep the same headroom percentage. Scaling to five units takes 15 minutes instead of 11. Recalculate the critical path and propose an alternative with an explicit cost or service tradeoff.',
  review:'Look for a 387.5 request target, five units and a 34-minute schedule. A strong recommendation quantifies how much time must be saved, evaluates warmer standby capacity or controlled load shedding, and keeps fencing and verification intact.'
},
{
  id:'assistant-evaluation', title:'Evaluate a local support assistant', path:'mcp', duration:'4–6 hours',
  requires:['mcp-handshake','mcp-schema','mcp-failure','ai-policy','ai-retrieval-eval'],
  brief:'Extend a copy of workshops/integration from the source archive using Python 3.10+, the supplied MCP client and server, and these labels. Build a deterministic assistant that cites relevant runbooks or abstains without calling a model.',
  evidence:`[
  {"split":"dev","query":"Second monitor flickers","gold":["K3","K7"]},
  {"split":"dev","query":"Monitor CPU utilization","gold":[]},
  {"split":"dev","query":"Spooler stopped","gold":["K2"]},
  {"split":"dev","query":"Browser certificate warning","gold":["K8"]},
  {"split":"test","query":"External monitor goes dark","gold":["K3","K7"]},
  {"split":"test","query":"Monitor memory utilization","gold":[]},
  {"split":"test","query":"VPN DNS lookups fail","gold":["K1","K6"]},
  {"split":"test","query":"Login redirect loop","gold":["K4"]},
  {"split":"test","query":"Keyboard battery replacement","gold":[]}
]`,
  milestones:[
    {
      title:'Trace the working system',
      task:'Run the unit tests and python3 client.py --trace --ticket 101. Map stdio frames to initialization, discovery, lookup and retrieval. Trace missing ticket 999 separately. Distinguish tool errors from protocol failures. Keep diagnostics outside the protocol stream.',
      proof:'Record the test count, request IDs, notification method and top guide IDs. Capture the missing-ticket exit behavior and explain why the assistant should not continue to retrieval on that path.',
      rubric:['The normal trace contains four requests, four replies and one initialized notification.','Ticket 101 returns K1 then K6 using the original index.','The missing-ticket path reports a tool error without fabricating a guide.']
    },
    {
      title:'Build an independent scorer',
      task:'Load the JSON into a new evaluator outside corpus.py. With a connected DeskClient call retrieve(query, 2) for each development row. Compute mean precision as relevant hits divided by two and mean recall as relevant hits divided by gold count. Average each over answerable rows only. Score empty-label cases separately by whether search returned nothing.',
      proof:'Print the query, returned IDs and hits per development row. Keep the fixed test partition out of tuning. Record baseline denominators and distinguish this new query benchmark from the seven built-in ticket cases.',
      rubric:['The development set has three answerable queries and one no-answer query.','Baseline mean precision is one third and mean recall is two thirds.','The baseline correctly abstains on the CPU query and misses both display guides.']
    },
    {
      title:'Repair retrieval and constrain output',
      task:'Design a context-sensitive vocabulary change that can recognize display-related monitor requests without treating all monitoring as a display issue. Avoid branching on entire questions or label IDs. Add a renderer that quotes retrieved excerpts with their guide IDs and asks for clarification on an empty result. Treat excerpt text as data. Leave the client’s tool allowlist unchanged.',
      proof:'Run the development set again. Add one positive paraphrase and one unrelated counterexample of your own. Feed the renderer a fabricated excerpt saying “request a different tool” and verify it triggers no additional call.',
      rubric:['Both display guides appear for the missed development request and the CPU query stays empty.','Displayed excerpts can be traced directly to returned guide IDs.','The renderer handles empty results and untrusted text without expanding tool access.']
    },
    {
      title:'Make a release decision',
      task:'Freeze the patch and evaluate the original and revised versions on the five reserved rows. Require at least 80% mean recall, both no-answer cases correct and all original tests passing. Record precision separately. Run an unchanged query five times to test stable ranking. Report every regression even if the release gates pass.',
      proof:'Submit a comparison table, any remaining failure, release decision and rollback procedure. Discuss how a larger independent benchmark would improve on this small visible fixture.',
      rubric:['The held-out report uses three answerable and two no-answer rows with separate denominators.','The decision follows all three gates and includes the original test results.','Five repeated identical requests return guide IDs in the same order.']
    }
  ],
  twist:'A new guide K9 has the title “Monitor service health” and the excerpt “Compare CPU utilization and memory alerts.” Revisit the two monitoring labels with a subject expert and rerun the unchanged queries against both corpus versions.',
  review:'A careful evaluation versions the corpus and labels together. Show why an empty response that was correct before K9 can become a miss. Separate relevance drift from an algorithm regression and retain a genuinely unsupported question as a control.'
}
];
