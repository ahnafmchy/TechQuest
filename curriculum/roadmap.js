// Two years of weekly deliverables. Quests are assigned by stable stage
// within a path, with a first and second pass and a cross-path review week.
const fieldAssignments={
 systems:[
 'Draw the startup path of one workstation. Mark where a user setting, a background service and an application can each block sign-in. Give one observation that separates them.',
 'Build a read-only inventory for three fictional computers. Normalize units, identify two ambiguous fields and document how you would verify them on each OS.',
 'Design a reversible change for a background task. Include its owner, triggers, permissions and a test after reboot. Show what survives a failed change.',
 'Recreate a storage alert with a tiny fixture directory. Compare file count, logical bytes and space reported by a filesystem. Record why these can disagree.',
 'Write a recovery guide for a device that can sign in offline but loses its managed apps online. Split device, identity and policy evidence.',
 'Build a software rollout matrix covering two architectures, three OS families and a user with limited privileges. Select a canary and state rollback thresholds.',
 'Run an offline restore rehearsal with five files and two metadata attributes. Detect one missing item, preserve the source and measure recovery time.',
 'Produce an endpoint standard for a mixed fleet. Defend patch rings, ownership, observability, recovery controls and the exceptions process against a failed pilot.'
 ],
 network:[
 'Sketch the path from a phone to an internal web service. Label the resolver, gateway, tunnel, transport and application. Give one failure symptom at each boundary.',
 'Allocate four subnets to 45, 22, 10 and 5 hosts from 192.0.2.0/24. Show network, first and last usable addresses, broadcast and unused space.',
 'Build a DNS timeline for two resolvers with different cache ages. Move one record and predict when each client will see the change. Include a negative response.',
 'Compare two routing tables for a remote worker on an overlapping home subnet. Predict four destinations and test one narrow routing exception in the simulator.',
 'Design an office wireless survey. Explain how you would separate congestion, poor coverage, roaming and a bad upstream circuit with measurements at two times.',
 'Model a proxy migration with four clients. Classify DNS resolution, tunnel behavior, certificate validation and which logs would prove that traffic took the intended path.',
 'Reconstruct a packet-size failure from a trace you invent. Compare small and large requests across two paths. Specify a rollback and a test to detect recurrence.',
 'Write a dual-stack branch migration plan. Include failure injection for missing IPv6 routes, stale records and a broken fallback. Define acceptance per client class.'
 ],
 scripting:[
 'Use the Python workshop to compute storage headroom. Add cases for zero, a negative value and a Boolean. Explain why ordinary integer checks can be misleading.',
 'Process a quoted CSV with one duplicate ticket and one missing field. Compare a proper parser with splitting text on commas and capture one counterexample.',
 'Build a log filter with the visual pipeline and a second implementation in a language of your choice. Compare output for whitespace, duplicate and empty records.',
 'Make an inventory script safe to rerun. Separate planning from mutation and show an empty second plan on an unchanged fixture.',
 'Write a small test harness for three child-process outcomes. Keep a timeout distinct from a nonzero status and preserve enough detail for diagnosis.',
 'Normalize timestamps from two time zones and one ambiguous local time. Explain what evidence would resolve the ambiguity and how you preserve the raw input.',
 'Simulate interruption during a report update. Compare overwriting the destination and publishing a verified replacement. Test behavior after a restart.',
 'Build a resumable batch processor for 1,000 synthetic records. Inject failures before and after checkpoints. Prove every accepted record has one final effect.'
 ],
 api:[
 'Document a ticket resource with examples of GET, creation and partial update. Include a malformed request and its actionable error body.',
 'Use the ticket console to reproduce a stale-write conflict. Record both versions and show how a second client can refresh without overwriting an unrelated update.',
 'Create a pagination fixture with an insertion between pages. Compare offset and cursor traversal, including a stable tie-breaker.',
 'Plan a compatibility change for three API consumers. Give examples of missing, null and empty fields, and decide which differences need a contract revision.',
 'Simulate throttling and intermittent timeouts. Draw a retry schedule with a hard budget. Identify requests that need an idempotency key.',
 'Play the webhook stream twice. Show how to handle duplicates, out-of-order snapshots and a reused event ID with conflicting contents.',
 'Write consumer contract tests for an endpoint with partial success. Include error item identifiers, pagination and correlation across retries.',
 'Design a zero-downtime API migration. Show the old and new response shapes, shadow comparisons, staged rollout, abort signals and safe retirement criteria.'
 ],
 identity:[
 'Map account creation, authentication, authorization and deprovisioning for a fictional hire. Record which system owns each decision.',
 'Build a role matrix for support, audit and service owners. Add a denied permission, test effective access and remove one unnecessary grant.',
 'Trace an authorization-code sign-in for a test application. Label the redirects, token recipients and session boundaries. Use placeholder data only.',
 'Create a joiner, mover and leaver test matrix. Include an interrupted transfer, a renamed user and a duplicate provisioning event.',
 'Investigate a login loop using synthetic redirect and clock evidence. Separate authentication success from local session failure.',
 'Plan a metadata rollover with two service providers and staggered refresh schedules. Specify what proves each consumer has adopted the new configuration.',
 'Reconcile a simulated offboarding where an active app session outlives directory access. List each revocation signal, delay and compensating check.',
 'Design tenant-isolated delegated access for a support platform. Demonstrate negative tests for wrong audience, wrong tenant and stale membership.'
 ],
 support:[
 'Turn “it stopped working” into a ticket with scope, time, expected behavior, impact, reproduction steps and one verifiable next action.',
 'Prepare the same incident update for a user, a technician and a manager. Keep private details out of each audience’s version.',
 'Triage four concurrent tickets in the dispatch lab. Compare first-come ordering against skill-aware routing and justify the escalation choice.',
 'Build a troubleshooting decision tree for an intermittent fault. Give a falsifiable prediction for each branch and a safe point to stop.',
 'Run an incident drill and export the report. Reconstruct the timeline without hindsight. Distinguish observed facts, guesses and later discoveries.',
 'Write a handoff for a second shift that cannot contact you. Include containment state, unresolved risks, current owners and an explicit next update.',
 'Construct a five-event cascade across three services. Identify a contributing condition, a missed detection and an action that reduces future impact.',
 'Lead a tabletop incident with ambiguous ownership. Produce a decision log, stakeholder updates, recovery evidence and an action register with due dates.'
 ],
 data:[
 'Model tickets, people and assignment history. Identify keys and cardinality. Demonstrate why replacing the current owner loses useful history.',
 'In the SQL workshop find unassigned tickets and agents with zero work. Include a NULL and a duplicate row in your reasoning.',
 'Compare two joins against the same fixture. Make one relationship one-to-many and explain why an aggregate changed unexpectedly.',
 'Design a transaction for a two-step transfer. Inject a failure after the first update and prove the balance invariant still holds.',
 'Build a report with a partitioned running total. Specify a deterministic order and add two rows with identical timestamps.',
 'Compare two index designs for a range query with a sort. Predict how write cost and storage change, then inspect a local query plan.',
 'Use the lock simulator to reproduce a cycle. Draw the wait graph and write a retry rule that replays the entire transaction.',
 'Rehearse restoring a synthetic database to a clean location. Check row counts, uniqueness, business invariants and whether downstream events should be replayed.'
 ],
 delivery:[
 'Create a local repository with a staged edit and an unstaged follow-up. Draw the three snapshots and predict the content of the next commit.',
 'Package a tiny script twice from identical inputs. Record which metadata changes, which artifacts can be reused and how you verify a release.',
 'Plan a container build with a dependency layer and application layer. Change each input separately and explain which layers must rebuild.',
 'Map a failed service request from endpoint to selector, ready backend and listener. Build a small fixture where only the port mapping is wrong.',
 'Pilot a new release on a small cohort. Compare aggregate and per-version rates, then identify how a small sample could hide a regression.',
 'Model a rollout with zero unavailable replicas and limited surge. Use the simulator to reject an unhealthy version and preserve capacity.',
 'Design a forward-compatible database migration across two live app versions. Include a pause point before deleting obsolete data.',
 'Produce a release evidence bundle with tested artifact identity, promotion record and a rollback drill. Explain how a second operator can reproduce the decision.'
 ],
 cloud:[
 'Map a five-component application to compute, storage, network and identity resources in two providers. Identify a difference that matters during recovery.',
 'Produce a monthly cost model using fictional unit rates. Include requests, capacity, network transfer and a burst. Show the largest source of uncertainty.',
 'Review an infrastructure change that renames a persistent resource. Contrast the desired result with the proposed replacement and show a migration plan.',
 'Trace one client through a subnet route, security control and private service endpoint. Document the return path and a failed negative test.',
 'Compare temporary emergency access and a standing administrator grant. Write an approval, expiry, audit and revocation workflow for a sandbox team.',
 'Model two infrastructure writers with stale plans. Show how to serialize changes and recover an abandoned lock without losing a legitimate update.',
 'Run the regional failover simulation. Compare actual interruption and estimated loss against targets, including the risk of promoting before fencing.',
 'Create a recovery exercise with one unavailable region and one unavailable identity dependency. Describe fallback access, verification, cost and controlled failback.'
 ],
 mcp:[
 'Draw a host with two clients and two servers. Label which process owns user interaction and where each capability is negotiated.',
 'Capture the local workshop trace. Identify requests, responses and notifications by ID and explain why one message has no reply.',
 'Build a schema fixture for a ticket lookup. Test two valid and four invalid inputs, including one unexpected field and a string in place of a number.',
 'Model a catalog with two pages and one changed tool. Design cache invalidation and show what the user sees if the server disappears between pages.',
 'Separate a transport interruption, a malformed protocol request and a tool-level business failure. Write distinct recovery behavior for each.',
 'Add a read-only guide lookup to the integration workshop. Bind responses to source IDs and verify unknown guides fail without unrelated data.',
 'Design an approval flow for an action with a side effect. Bind approval to the normalized arguments and prevent a stale confirmation from changing a different record.',
 'Write an interoperability test matrix across two protocol revisions and two transports. Include failed negotiation, cancellation, restart and partial discovery.'
 ],
 ai:[
 'Separate retrieval, generation, tool selection and verification in a support assistant. Write a deterministic fallback for an unanswered question.',
 'Pack sources into the context simulator. Record useful facts, duplicated claims, access boundaries and the budget reserved for the answer.',
 'Compare lexical results at k=1 and k=2 using the offline workshop. Identify the exact query behind the first miss and propose one improvement.',
 'Build an evaluation sheet with answerable, ambiguous and unanswerable requests. Reserve unseen examples before changing the retrieval logic.',
 'Compare two chunking strategies on a short manual. Test a fact split across a boundary and a fact repeated in a stale section.',
 'Specify a bounded tool loop with stop conditions, validation, a timeout and human confirmation. Simulate one repeated request and one conflicting result.',
 'Construct an offline quality gate with coverage, citation accuracy and cost per request. Include an abstention case and an unauthorized source.',
 'Run a release comparison on held-out cases. Identify regressions hidden by an average and write a deployment decision with a rollback condition.'
 ],
 design:[
 'Sketch an upload service. Label stateful components, failure domains, dependencies and two measurements that directly reflect the user experience.',
 'Compare mean and tail latency for a small synthetic workload. Show a scenario where an average improves while high-latency users get worse.',
 'Design a cache experiment with warm and cold traffic. Estimate origin load immediately after invalidation and select an observable guardrail.',
 'Use the capacity planner to balance app nodes, database units and cache tiers. Show the impact of losing one node at peak load.',
 'Model ten minutes of arrivals with the queue simulator. Capture peak depth and drain time before and after changing temporary capacity.',
 'Create a distributed request trace. Explain which spans overlap, which are on the critical path and how clock skew changes your interpretation.',
 'Choose an SLO, calculate a monthly budget and simulate two different burn rates. Define when a page is justified and when to slow releases.',
 'Design a multi-region service for a specific consistency requirement. Defend the failure behavior, recovery objective and the evidence needed to reopen writes.'
 ]
}
const cycles=[
 ['Map the system','Inventory day','Connect the 12 diagrams and inventories into one service map. Find an unowned dependency and assign an owner, check and escalation path.'],
 ['Prove the basics','Support handoff','Pick a service with two client types. Prepare a reproducible handoff from first contact through verification, including one control case and a rollback.'],
 ['Build and measure','First integration','Connect your ticket API, local database and inventory script on paper or in code. Carry one correlation ID end to end and preserve a failed request for replay.'],
 ['Handle change','Migration review','Propose a breaking change to the service. Sequence changes across data, clients and deployment. Show what happens when one client stays on the old version.'],
 ['Investigate under pressure','Incident exercise','Interrupt one region during a traffic surge. Record the first five decisions, the evidence behind each, a user update and an objective recovery test.'],
 ['Harden the workflow','Failure rehearsal','Repeat a previous project with a duplicate event, inaccessible identity service and slow dependency. Identify which safeguards contain each failure and what remains exposed.'],
 ['Test the limits','Architecture review','Defend a design against higher load and a tighter recovery target. Compare two alternatives using cost, latency, data loss and operator effort.'],
 ['Demonstrate mastery','Portfolio defense','Choose three completed projects. Rebuild one from a clean directory, retest its failure mode and prepare a ten-minute walkthrough supported by artifacts and test results.']
]

