// Independent practice scenarios. The evidence and command transcripts are fictional.
track('delivery', 'DevOps & delivery', 'Trace a change from a Git snapshot through a container build to a production rollout.', [
{
  id:'git-index', title:'The patch that stayed behind', topic:'Git', stage:1,
  brief:'You staged a timeout fix, then edited the same file again. A teammate wants the 20-second version. Find out exactly what an ordinary git commit would include.',
  lesson:[
    'Three copies of a file|HEAD names the current commit. The index is the proposed next snapshot. The working tree holds your edits on disk. Running `git add` copies content into the index at that moment. Future edits stay on disk until you stage them too.',
    'Read the two columns|In `git status --short`, the first column compares the index to HEAD and the second compares the working tree to the index. An M in both columns means two comparisons found changes.',
    'Choose a comparison|Use `git diff` to inspect unstaged edits, then `git diff --staged` to review the snapshot for the next ordinary commit. A line beginning with a minus sign is the old value in that comparison.'
  ],
  lab:{type:'terminal',shell:'zsh',steps:[
    ['Show the short Git status.',['git status --short','git status -s'],'MM worker.py\n?? scratch.txt','Use git status with the --short flag.'],
    ['Inspect all unstaged changes in tracked files.',['git diff','git diff -- worker.py','git diff worker.py'],'diff --git a/worker.py b/worker.py\n--- a/worker.py\n+++ b/worker.py\n@@ -1 +1 @@\n-timeout = 20\n+timeout = 90','A plain Git diff compares disk against the index.'],
    ['Check the staged patch against HEAD.',['git diff --staged','git diff --cached','git diff --staged -- worker.py','git diff --cached -- worker.py'],'diff --git a/worker.py b/worker.py\n--- a/worker.py\n+++ b/worker.py\n@@ -1 +1 @@\n-timeout = 5\n+timeout = 20','Use the staged comparison. No changes to the index are needed.']
  ]},
  debrief:'The index already holds 20. Staging the file again would bring in 90. The untracked scratch file is also outside the next snapshot. Run tests against a clean checkout of the proposed commit because tests in this working tree would exercise 90.',
  recall:['What does git diff --staged compare by default on a branch with commits?','The index against HEAD.'],
  ref:['Git diff reference','https://git-scm.com/docs/git-diff']
},
{
  id:'docker-local', title:'A preview for one laptop', topic:'Docker', stage:1,
  brief:'A teammate built the ticket viewer image. Start it in a disposable container, reachable on your laptop at 127.0.0.1 port 9000. The app listens on port 8080 inside the container.',
  lesson:[
    'Image to container|An image packages a filesystem and startup settings. A container is a running or stopped instance with its own writable layer. Here Docker runs Linux containers on a bridge network, with a separate network namespace for the app.',
    'Connect the two ports|The publish flag uses `-p HOST_IP:HOST_PORT:CONTAINER_PORT`. For example, `-p 127.0.0.1:3000:80` sends local requests on 3000 to the app on 80. Omitting the host address can expose the port on other interfaces.',
    'Check both ends|EXPOSE in an image documents a port. Publishing creates a mapping. The process must also listen on a reachable interface inside the container. Here it binds to 0.0.0.0.'
  ],
  evidence:'Engine 28+ · bridge network · no direct routing\nImage   desk:demo\nApp     0.0.0.0:8080   GET /health\nHost    port 9000 free',
  lab:{type:'terminal',shell:'zsh',steps:[
    ['Start desk:demo using docker run with -d, --rm and -p in that order. Bind to IPv4 loopback only.',['docker run -d --rm -p 127.0.0.1:9000:8080 desk:demo','docker run --rm -d -p 127.0.0.1:9000:8080 desk:demo'],'4913c278df38…','Put the laptop address and port before the port inside the container. -d detaches and --rm removes the container when it stops.'],
    ['Use curl with no flags to request the health path on the laptop via HTTP. Use the numeric address.',['curl http://127.0.0.1:9000/health','curl 127.0.0.1:9000/health'],'{"ready":true,"build":"demo"}','Use the host port in the URL.'],
    ['Stop the disposable container using its 12-character ID from step one.',['docker stop 4913c278df38','docker container stop 4913c278df38'],'4913c278df38','Use docker stop followed by the short identifier.']
  ]},
  debrief:'The HTTP response confirms the mapping and the health handler. If it fails, compare the published ports in docker ps with the listener in the logs. Stopping this --rm container leaves the image available for the next run.',
  recall:['Which side of -p 9000:8080 is the host port?','The left side, 9000.'],
  ref:['Docker port publishing','https://docs.docker.com/engine/network/port-publishing/']
},
{
  id:'git-inverse',title:'Reverse one bad change',topic:'Git',stage:1,
  brief:'An earlier change disabled ticket alerts. Two unrelated commits above it are already in use. Prepare a fix on the clean repair branch without rewriting shared history.',
  lesson:[
    'Follow the log|In `git log --oneline`, the newest commit normally appears first. The short identifier lets you inspect a change with `git show ID`. Read the patch because a commit message can be misleading.',
    'Preserve later work|For a regular commit, `git revert ID` applies the inverse patch in the current context and records a new commit. The original stays in history. Use `--no-edit` to accept the generated message here.',
    'Expect conflicts|If later work touched the same lines, the inverse may conflict. Review both intentions, stage a resolution and continue the revert, or abort it. A clean application still needs tests.'
  ],
  lab:{type:'terminal',shell:'zsh',steps:[
    ['Show the commit log in one-line format.',['git log --oneline','git log --oneline -3'],'913b6aa Update runbook\n5dcf321 Add locale fr\n12fa74c Silence alerts during drill','Use the --oneline flag.'],
    ['Inspect the drill commit by short ID.',['git show 12fa74c'],'commit 12fa74c…\nSilence alerts during drill\n--- a/desk.ini\n+++ b/desk.ini\n@@ -1 +1 @@\n-alerts = on\n+alerts = off','Use git show followed by the hexadecimal ID.'],
    ['Create the inverse commit by ID, accepting its default message.',['git revert --no-edit 12fa74c','git revert 12fa74c --no-edit'],'[repair a85d671] Revert "Silence alerts during drill"\n 1 file changed, 1 insertion(+), 1 deletion(-)','Use git revert with --no-edit.'],
    ['Compare the new tip with its immediate parent using git diff.',['git diff HEAD~1 HEAD','git diff HEAD^ HEAD','git diff HEAD~ HEAD','git diff HEAD~1..HEAD','git diff HEAD^..HEAD'],'--- a/desk.ini\n+++ b/desk.ini\n@@ -1 +1 @@\n-alerts = off\n+alerts = on','HEAD~1 is the first parent. Put the older revision first.']
  ]},
  debrief:'The inverse restores alerting while preserving both newer commits. Exercise a test notification in staging, ensure it arrives exactly once and have a reviewer check the branch before merge. A merge commit would also require choosing a mainline parent.',
  recall:['Why use revert for a published mistake?','It records a corrective change while preserving the existing commit history.'],
  ref:['Git revert reference','https://git-scm.com/docs/git-revert']
},
{
  id:'build-cache',title:'Cut a four-minute rebuild',topic:'Dockerfile',stage:2,
  brief:'Every change to the viewer’s CSS triggers the full dependency install. Reorder the Dockerfile so source edits can reuse the dependency layer.',
  lesson:[
    'Track each input|A build instruction can reuse prior work when its inputs and parent state match the cached step. Copying the full source before dependency installation makes a stylesheet change relevant to that install.',
    'Split frequent and rare changes|This project pins packages in a lockfile. Its install has no local source dependencies or install hooks. First copy just the two dependency files and run `npm ci`. Copy the application only after that step.',
    'Keep the context clean|A .dockerignore file excludes node_modules and generated bundles so host files cannot overwrite the container install. Secrets also stay out of this context.'
  ],
  evidence:'Build A   npm ci 241s   bundle 9s\nBuild B   npm ci 238s   bundle 8s\nOnly change between builds: src/header.css',
  lab:{type:'order',goal:'Arrange the build stage. All relative paths must resolve under /app. The bundle needs dependencies and application source.',items:[
    'FROM node:22 AS build','WORKDIR /app','COPY package.json package-lock.json ./','RUN npm ci','COPY . .','RUN npm run build'
  ],hint:'Set the directory before any relative copies. Keep source changes downstream of npm ci.'},
  debrief:'Rebuild once, change only CSS, then check that the install reports a cache hit. Change the lockfile with its manifest and verify the opposite. A separate runtime stage can ship only the built output and its runtime dependencies.',
  recall:['Why copy a lockfile before the rest of the source?','To reuse dependency installation when only unrelated source files change.'],
  ref:['Docker build cache','https://docs.docker.com/build/cache/optimize/']
},
{
  id:'service-wiring',title:'The empty Service',topic:'Kubernetes',stage:2,
  brief:'The queue Service resolves in cluster DNS, but its EndpointSlice has no backends. Fix two independent defects in the Service specification.',
  lesson:[
    'Find backends|A Kubernetes Service gives clients a stable destination while Pods come and go. For a selector-based Service, the controller finds Pods in the same namespace whose labels match every selector entry.',
    'Map the port|Clients contact the Service port. The selected Pod receives traffic on targetPort. A missing targetPort defaults to the Service port. A correct label alone can leave every connection aimed at the wrong socket.',
    'Test in layers|Check the selected Pod labels and readiness, then the EndpointSlice addresses and ports. Finally send a request through the Service name from an allowed in-cluster client.'
  ],
  evidence:'Namespace  helpdesk\nClient     http://queue:80/ready\nPod        queue-86fc    Ready   app=queue-api\nListener   0.0.0.0:8081/TCP\nEndpointSlice for queue   endpoints=[]',
  lab:{type:'json',goal:'Edit only selector.app and the numeric targetPort in this Service spec. Keep the client port unchanged.',start:{selector:{app:'queue'},ports:[{port:80,targetPort:8080,protocol:'TCP'}]},solution:{selector:{app:'queue-api'},ports:[{port:80,targetPort:8081,protocol:'TCP'}]},hint:'Match the value after app= and use the actual Pod listener as the destination.'},
  debrief:'The selector now includes the ready Pod and traffic arriving on 80 goes to 8081. If the EndpointSlice looks correct yet traffic still fails, inspect NetworkPolicy and the actual application listener before changing DNS.',
  recall:['Which Service field points at the backend socket?','targetPort. The client connects to port.'],
  ref:['Kubernetes Services','https://kubernetes.io/docs/concepts/services-networking/service/']
},
{
  id:'probe-budget',title:'Restarted before ready',topic:'Kubernetes',stage:2,
  brief:'A search container warms its index for 95 seconds. Its liveness check currently kills it before warmup completes. Give startup a 120-second nominal budget and separate traffic control from restart decisions.',
  lesson:[
    'Separate three decisions|A startup probe gates both other probes until initialization succeeds. A failed readiness probe takes the Pod out of normal ready Service traffic. Repeated liveness failures trigger a container restart under this Deployment.',
    'Set a budget|Use failureThreshold × periodSeconds as a planning estimate. For example, 18 failures at five-second intervals give roughly 90 seconds. The first probe, execution time and scheduling affect exact timing. Leave margin and verify on a cold start.',
    'Avoid cascading restarts|A dependency outage can stop this app serving requests even while its event loop is healthy. Tie liveness to a fault a restart can fix. The readiness endpoint here checks the required backend too.'
  ],
  evidence:'/boot   succeeds after index warmup\n/live   checks event loop\n/ready  checks ability to serve queries\nAll handlers on port 8000',
  lab:{type:'json',goal:'Correct all three HTTP paths. Keep both existing ports and timing settings, except for startup failureThreshold. Set it for 120 seconds at the current interval.',
  start:{startupProbe:{httpGet:{path:'/ready',port:8000},periodSeconds:5,failureThreshold:3},livenessProbe:{httpGet:{path:'/ready',port:8000}},readinessProbe:{httpGet:{path:'/live',port:8000}}},
  solution:{startupProbe:{httpGet:{path:'/boot',port:8000},periodSeconds:5,failureThreshold:24},livenessProbe:{httpGet:{path:'/live',port:8000}},readinessProbe:{httpGet:{path:'/ready',port:8000}}},
  hint:'Divide 120 by 5. Startup checks warmup, liveness checks the process, readiness checks service.'},
  debrief:'Warmup now fits inside the planned window. Test a cold boot and a short backend outage separately. Watch restart count and ready endpoints. A backend outage should remove this Pod from serving without repeatedly discarding its index.',
  recall:['Which probe should fail when a healthy process temporarily cannot take traffic?','Readiness.'],
  ref:['Configure Kubernetes probes','https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/']
},
{
  id:'ci-promotion',title:'Race to production',topic:'CI/CD',stage:3,
  brief:'A deployment started while integration tests were still running. It also pulled a mutable tag that had moved since testing. Repair the deploy job in this GitHub Actions workflow.',
  lesson:[
    'Read the dependency graph|Jobs can run concurrently. A job with `needs: [a, b]` waits for both dependencies to succeed under the default condition. Direct dependencies also make their outputs available in the needs context.',
    'Promote the tested artifact|A tag can point at a different image after the test run. The build job outputs a complete registry reference pinned by digest. Integration tests consume that exact reference. Promote it without rebuilding. A digest identifies content, while provenance checks establish where it came from.',
    'Keep approval separate|This repository already has a protected production environment with required reviewers and permitted branches. Referencing the environment activates those rules. The environment name alone would provide no review policy.'
  ],
  evidence:'build       outputs.image = registry.example/desk@sha256:…\nintegration needs build and tests its image output\ndeploy      uses a trusted runner with a preinstalled release tool',
  lab:{type:'edit',lang:'YAML',goal:'Edit this deploy fragment. Use an inline needs list with build and integration, set environment to production and assign IMAGE from the build output. Keep the command unchanged.',
    start:'deploy:\n  needs: [build]\n  environment: preview\n  runs-on: release-runner\n  env:\n    IMAGE: registry.example/desk:latest\n  steps:\n    - run: release "$IMAGE"',
    solution:'deploy:\n  needs: [build, integration]\n  environment: production\n  runs-on: release-runner\n  env:\n    IMAGE: ${{ needs.build.outputs.image }}\n  steps:\n    - run: release "$IMAGE"',
    checks:[
      ['Wait for both jobs',/^  needs: +\[ *(?:build *, *integration|integration *, *build) *\] *$/m,'Add integration to the needs list.'],
      ['Use the protected environment',/^  environment: +production *$/m,'Reference the existing production environment.'],
      ['Read the immutable image output',/^    IMAGE: +\$\{\{ *needs\.build\.outputs\.image *\}\} *$/m,'Use the Actions expression ${{ needs.build.outputs.image }}.'],
      ['Preserve the release command',/^    - run: +release +"\$IMAGE" *$/m,'Keep the quoted shell variable in the original command.']
    ]},
  debrief:'Check a deliberately failing integration run cannot reach deploy. In a successful rehearsal, compare the digest recorded by tests with the deployed image and confirm approval was recorded. Protect workflow edits and keep untrusted jobs off release runners.',
  recall:['Why can deployment by the same tag still ship untested bytes?','A tag can move between tests and deployment. Promote the verified digest.'],
  ref:['GitHub Actions workflow syntax','https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax']
},
{
  id:'rollout-capacity',title:'No room for the rollout',topic:'Kubernetes',stage:3,
  brief:'The scheduler can fit only 14 desk Pods. Estimate the capacity gap for a rolling update, then determine whether a one-Pod surge fits without reducing the availability target.',
  lesson:[
    'Round in opposite directions|For a rolling Deployment, a percentage maxSurge rounds up to extra Pods. A percentage maxUnavailable rounds down to an allowed shortfall. With seven desired replicas and both at 25%, that means two extra and one unavailable.',
    'Distinguish a ceiling from a requirement|A surge ceiling permits the controller to create extra Pods. It does not reserve scheduler space or require every surge Pod to become ready before the rollout can progress. Resource requests, topology and readiness determine actual progress.',
    'Plan for overlap|A terminating Pod can continue consuming resources after the controller starts a replacement. The simple capacity model below excludes that interval. Check termination grace periods, node headroom and quotas before applying the plan.'
  ],
  evidence:'replicas          13\nmaxSurge          25%\nmaxUnavailable    10%\nCapacity          14 identical Pod slots\nIgnore terminating Pods and unrelated demand.',
  lab:{type:'fields',goal:'Enter whole numbers for the model. Assume the desired count remains fixed.',fields:[
    ['Extra Pods permitted by the original surge setting',['4'],'Round 13 × 0.25 up.'],
    ['Minimum available Pods targeted during this rollout',['12'],'Subtract the rounded-down 10% shortfall from 13.'],
    ['Additional slots needed to schedule the full original surge',['3'],'Compare desired plus surge with 14 slots.'],
    ['Largest integer maxSurge that fits all current slots',['1'],'Keep the same availability setting. Subtract desired replicas from capacity.']
  ]},
  debrief:'The original ceiling is 17. Only 14 can run together, so some new Pods may wait even if the rollout can still progress. A surge of one fits this simplified model. Monitor pending reasons, available replicas and latency during the change.',
  recall:['How does a Deployment round percentage surge and unavailability?','Surge rounds up. Unavailability rounds down.'],
  ref:['Kubernetes Deployment strategy','https://kubernetes.io/docs/concepts/workloads/controllers/deployment/']
},
{
  id:'canary-denominator',title:'A green dashboard hides a regression',topic:'Canary rollout',stage:4,
  brief:'A deployment controller uses the combined error rate. Your release review requires a separate comparison between the candidate and stable cohorts. Decide whether to advance the canary.',
  lesson:[
    'Compare like with like|A canary receives a limited share of live requests. This trial randomly assigns comparable requests in the same time window. Divide each cohort’s errors by its own eligible requests. Total counts alone hide differences in traffic volume.',
    'Quantify the change|The absolute gap is the difference in percentage points. Relative risk divides the candidate rate by the baseline rate. An increase from 1% to 1.5% is 0.5 percentage points or 1.5 times the baseline. A zero baseline makes this ratio undefined.',
    'Make a reversible decision|Choose the sample floor and decision rule before looking at the result. Real releases also need windows long enough to include slow paths, matched populations, uncertainty checks and a known rollback target.'
  ],
  evidence:'Window    Requests    Errors\nstable      95,000        95\ncanary       5,000        55\n\nGate after 5,000 candidate requests\nROLLBACK if candidate exceeds stable by >0.5 percentage points.\nOtherwise ADVANCE. Global dashboard alarms only above 0.3%.',
  lab:{type:'fields',goal:'Calculate the rates as percentages and apply the release rule.',fields:[
    ['Combined error rate (%)',['0.15','0.15%','.15','.15%'],'Divide all 150 errors by all 100,000 requests and multiply by 100.'],
    ['Canary error rate (%)',['1.1','1.1%','1.10','1.10%'],'Use only the 5,000 requests in the candidate group.'],
    ['Canary rate divided by stable rate',['11','11x','11×'],'The stable rate is 0.1%. Divide the candidate percentage by 0.1.'],
    ['Release action',['rollback','roll back'],'Compare the gap in percentage points to 0.5 after the candidate reaches the sample floor.']
  ]},
  debrief:'The combined 0.15% looks healthy. The canary is 1.1% against 0.1%, an extra full percentage point. Route traffic back to the known-good build, confirm errors recover and preserve traces grouped by version and request type.',
  recall:['What can make aggregate errors look healthy during a bad canary?','A small candidate cohort contributes little to the combined denominator and error rate.'],
  ref:['Google SRE canary releases','https://sre.google/workbook/canarying-releases/']
},
{
  id:'expand-contract',title:'Rename a column without downtime',topic:'Release design',stage:4,
  brief:'A rolling release must move tickets from owner to assignee while writes continue. Old workers can run beside new ones. Build a sequence that preserves every reassignment and leaves a rollback window.',
  lesson:[
    'Name the invariant|At each stage every active reader must see the most recent committed owner. A direct rename immediately breaks SQL in older workers. Add a nullable column first so both generations can run.',
    'Control mixed writers|During transition, new workers still read owner and write both values in the same database transaction. Wait until all old writers retire before trusting a backfill. An old writer can change owner while leaving a previously filled assignee stale.',
    'Repair gaps without overwriting new data|Run bounded, retryable batches that copy the current owner under row locks wherever the two values differ, including NULL differences. Repeat the audit under live traffic. A snapshot read followed by an unconditional write can undo a concurrent reassignment.',
    'Know where rollback ends|Switch readers under a flag while still writing both columns. Retire fallback readers and rollback builds before stopping old writes. Dropping the old column requires a separate review of jobs, exports and views.'
  ],
  lab:{type:'order',goal:'Order these release gates. This system must support switching reads back throughout the observation window.',items:[
    'Add nullable assignee while owner remains authoritative.',
    'Roll out atomic dual writes with reads still on owner. Drain every old writer.',
    'Reconcile mismatched rows in batches and verify parity under writes.',
    'Switch reads to assignee, keep both writes and observe the rollback window.',
    'Retire fallback readers and old builds, then finish deploying assignee-only writers.',
    'Verify no remaining owner references and remove the old column.'
  ],hint:'An old writer can invalidate a backfill. Old reads must remain correct until the rollback window ends.'},
  debrief:'Rehearse the mixed-version period under concurrent writes. Track divergence count, lock waits and replication lag. Once dual writes stop, a switch back to owner requires fresh reconciliation. Schedule the final schema change with a lock budget and tested recovery plan.',
  recall:['Why can a backfill that only checks for NULL miss stale data?','An old writer can update the original column after the new one has already been populated.'],
  ref:['Expand and contract migrations','https://www.prisma.io/docs/guides/database/data-migration']
}
]);

track('cloud', 'Cloud infrastructure', 'Operate AWS and Azure resources, review Terraform changes and test recovery plans.', [
{
  id:'s3-key',title:'The export that vanished',topic:'AWS S3',stage:1,
  brief:'A data job says it uploaded a report. The importer requests reports/june.csv and finds nothing. Inspect the simulated bucket without downloading the report.',
  lesson:[
    'Locate an object|In a general purpose S3 bucket, an object key is the full, case-sensitive name inside that bucket. Slashes are part of the key. The console uses common prefixes to display a folder-like view.',
    'Narrow the listing|Use `aws s3api list-objects-v2 --bucket demo --prefix logs/` to find names beginning with logs/. Prefix matching does not require a real directory. Large result sets may span pages.',
    'Check metadata|Use `aws s3api head-object --bucket demo --key logs/app.txt` to inspect an exact key without transferring the body. Listing and reading have different permission requirements. A failed request alone cannot always distinguish missing data from missing access.'
  ],
  evidence:'Sandbox bucket     desk-exports-demo\nAllowed prefix     reports/\nImporter wants     reports/june.csv\nExpected size      4812 bytes',
  lab:{type:'terminal',shell:'aws',steps:[
    ['Use aws s3api list-objects-v2 with --bucket followed by --prefix. Limit the lookup to reports/.',['aws s3api list-objects-v2 --bucket desk-exports-demo --prefix reports/','aws s3api list-objects-v2 --prefix reports/ --bucket desk-exports-demo'],'{"Contents":[\n  {"Key":"reports/June.csv","Size":4812},\n  {"Key":"reports/May.csv","Size":4563}\n]}','Supply the bare bucket name and the reports/ prefix, including the slash.'],
    ['Use head-object on the matching June export. Supply --bucket then --key.',['aws s3api head-object --bucket desk-exports-demo --key reports/June.csv','aws s3api head-object --key reports/June.csv --bucket desk-exports-demo'],'{"ContentLength":4812,"ContentType":"text/csv","Metadata":{"period":"06"}}','Copy the complete case-sensitive key from the listing.']
  ]},
  debrief:'The importer used a lowercase j. Agree on one naming convention and test the producer and consumer together. Size and metadata support identification, but validate the expected schema and integrity before ingesting the data.',
  recall:['Does S3 treat reports/June.csv and reports/june.csv as the same key?','No. The entire object key is case-sensitive.'],
  ref:['Amazon S3 object keys','https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-keys.html']
},
{
  id:'azure-boundaries',title:'Where does access belong?',topic:'Azure RBAC',stage:1,
  brief:'A support team needs read-only visibility into the test environment. Place four separate Azure Reader assignments at the narrowest single scopes that cover each request.',
  lesson:[
    'Read an assignment|An Azure role assignment binds a principal, such as a group or managed identity, to a role at a scope. The role defines permitted actions. The scope defines where those actions apply.',
    'Follow inheritance|Management groups contain subscriptions. A subscription contains resource groups. A resource group contains resources. Assignments flow to descendants. An assignment at a resource group can apply to resources added later.',
    'Check effective permissions|A narrower Reader assignment does not cancel an inherited Contributor assignment. Review group memberships and broader assignments. Reader generally covers management information. Access to application data such as blob contents can require a separate data role.'
  ],
  evidence:'Management group  lab\n  Subscription    east\n    Group         test    → vm-a, vm-b\n    Group         demo    → vm-c\n  Subscription    west\n    Group         qa      → vm-d',
  lab:{type:'match',goal:'Match each independent request to its smallest single scope. Assume no other role grants.',pairs:[
    ['Only the configuration of vm-a','Resource vm-a'],
    ['All current and future test resources','Resource group test'],
    ['Every group in east including new groups','Subscription east'],
    ['Every subscription under lab','Management group lab']
  ],hint:'Walk up from the requested resources until one node covers everything required.'},
  debrief:'The support group needs Reader on test. Check effective access for a representative user on vm-a and vm-c. If vm-c is still visible, trace other assignments before widening or replacing the new role.',
  recall:['What happens to an inherited Contributor grant when Reader is added at a child scope?','The inherited grant remains in effect.'],
  ref:['Azure role assignment scope','https://learn.microsoft.com/en-us/azure/role-based-access-control/scope-overview']
},
{
  id:'terraform-first-plan',title:'Read the change before it lands',topic:'Terraform',stage:1,
  brief:'A pull request claims to add an owner tag only. Inspect the proposed changes in the preconfigured sandbox and stop before any apply.',
  lesson:[
    'Understand the inputs|Configuration describes desired resources. State associates resource addresses with remote objects. During a normal plan, providers read remote information and Terraform compares the result with configuration to propose changes.',
    'Prepare the directory|Run `terraform init` in a trusted checkout to initialize the backend, modules and providers. Then `terraform validate` checks configuration consistency. A passing validation says little about the actual planned effects.',
    'Save a reviewable plan|Use `terraform plan -out=review.tfplan` to capture a plan and `terraform show review.tfplan` to inspect it. A tilde indicates an in-place change. A minus sign marks a deletion. Treat saved plans like sensitive state because they can contain unredacted values.'
  ],
  lab:{type:'terminal',shell:'zsh',steps:[
    ['Initialize this trusted Terraform directory with default settings.',['terraform init'],'Initializing the backend…\nInitializing provider plugins…\nTerraform has been successfully initialized!','Start with terraform init.'],
    ['Check configuration consistency.',['terraform validate'],'Success! The configuration is valid.','Use the validation subcommand.'],
    ['Save the proposed changes as review.tfplan.',['terraform plan -out=review.tfplan','terraform plan -out review.tfplan'],'Plan: 0 to add, 1 to change, 1 to destroy.\nSaved the plan to: review.tfplan','Use plan and the -out option.'],
    ['Inspect the saved plan in human-readable form.',['terraform show review.tfplan'],'~ aws_instance.desk\n    tags.Owner = "service-desk"\n- aws_cloudwatch_log_group.audit\n    name = "/desk/audit" -> null\nPlan: 0 to add, 1 to change, 1 to destroy.','Use terraform show with the file name. Stop after inspection.']
  ]},
  debrief:'Hold the release. The planned log group deletion exceeds the ticket. Check the selected workspace, configuration diff and state mapping. Resolve the discrepancy, regenerate the plan and require review of the revised artifact.',
  recall:['Why can a successful terraform validate still precede a dangerous plan?','Validation checks configuration consistency. A plan compares desired and managed resources to expose changes.'],
  ref:['Terraform plan reference','https://developer.hashicorp.com/terraform/cli/commands/plan']
},
{
  id:'vpc-priority',title:'A detour through the wrong link',topic:'AWS VPC',stage:2,
  brief:'An export worker can reach most corporate services. Requests to one subnet take a different path. Reconstruct the route decision for each destination.',
  lesson:[
    'Read the prefix|An IPv4 /16 fixes the first two octets. A /24 fixes three. A /25 fixes one more bit, splitting a /24 into two groups of 128 addresses. For instance, 192.0.2.128/25 contains addresses ending in 128 through 255.',
    'Choose the closest match|With these distinct destination lengths, an AWS VPC route table selects the longest matching prefix. A /24 outranks a /16 when both contain the destination. The default route /0 matches every IPv4 address and wins only when no more specific route matches.',
    'Separate route from reachability|A route selects a target. The target must be healthy and the destination needs a return path. Security groups and network ACLs impose separate checks.'
  ],
  evidence:'Worker subnet route table (selected entries)\n10.0.0.0/16       local\n10.40.0.0/16      tgw-corp\n10.40.12.0/24     pcx-audit\n10.40.12.128/25   eni-inspect\n0.0.0.0/0         nat-egress\nTargets shown as display names.',
  lab:{type:'fields',goal:'Enter the selected target name for each IPv4 destination.',fields:[
    ['10.40.12.201',['eni-inspect'],'201 falls inside the upper half of the /24.'],
    ['10.40.12.127',['pcx-audit'],'127 lies just outside the upper half.'],
    ['10.40.13.201',['tgw-corp'],'The third octet rules out both more specific routes.'],
    ['192.0.2.15',['nat-egress'],'Find the fallback entry.']
  ]},
  debrief:'The /25 steers only the upper half of 10.40.12.0/24 to the inspection interface. Check whether that split is intentional and verify the return path through any stateful middlebox. Removing a specific route could bypass a required control.',
  recall:['Which route wins if /24 and /16 both match a destination?','The /24 because it has the longer matching prefix.'],
  ref:['AWS VPC route priority','https://docs.aws.amazon.com/vpc/latest/userguide/route-tables-priority.html']
},
{
  id:'azure-nsg',title:'Allowed here, denied there',topic:'Azure networking',stage:2,
  brief:'A new HTTPS connection from the build subnet fails. Audit the inbound network security groups on both the destination subnet and the network interface.',
  lesson:[
    'Evaluate a single group|In an Azure network security group, a smaller priority number is evaluated first. The first matching rule decides the flow within that group. A narrower rule does not automatically outrank an earlier broad rule.',
    'Check both locations|For inbound traffic, evaluate the destination subnet group and then the destination network interface group when both exist. Both must permit a new flow. A permit in one group cannot override a deny in the other.',
    'Retest with a new flow|Network security groups track connection state. A changed rule may leave an established connection working. Use a fresh connection and compare the effective rules after the change.'
  ],
  evidence:'New inbound TCP 10.3.4.7:52000 → 10.7.1.4:443\nAll other controls permit this path.\n\nSubnet NSG (priority, effect, source, destination port)\n110 Allow 10.3.4.0/24 443\n200 Deny  10.0.0.0/8  *\n\nNIC NSG\n100 Allow 10.3.4.0/24 80\n160 Deny  10.0.0.0/8  *\n180 Allow 10.3.4.0/24 443',
  lab:{type:'fields',goal:'Trace the rule priorities. Move only the existing NIC HTTPS exception. Use the largest integer priority that places it immediately before the blocking rule.',fields:[
    ['First matching subnet priority',['110'],'The source is in 10.3.4.0/24 and the destination port is 443.'],
    ['First matching NIC priority before the change',['160'],'Skip the port 80 rule. Stop at the first match even if a later allow is more specific.'],
    ['New priority for the NIC HTTPS allow',['159'],'Choose one less than the blocking priority.'],
    ['NIC result for a new connection from 10.3.5.7 to 443 after the change (allow or deny)',['deny','denied'],'The moved exception covers only 10.3.4.0/24. Assess the NIC rules in isolation.']
  ]},
  debrief:'The NIC denial at 160 won before the existing allow at 180. Moving the narrow exception to 159 preserves the broader deny for unrelated clients. Verify with fresh positive and negative connection tests in the authorized test environment.',
  recall:['How do two Azure NSGs on an inbound path combine?','Both the subnet and interface NSGs must allow the new flow.'],
  ref:['Azure network security groups','https://learn.microsoft.com/en-us/azure/virtual-network/network-security-groups-overview']
},
{
  id:'tf-moved',title:'A rename that wants a new bucket',topic:'Terraform',stage:2,
  brief:'A resource block was renamed during cleanup. The bucket name and all provider settings are unchanged, yet the plan proposes a deletion and a creation. Preserve the existing resource mapping.',
  lesson:[
    'Understand addresses|Terraform uses configuration addresses such as `aws_s3_bucket.logs` to track remote objects in state. Changing a local block label changes the address even if the physical bucket name stays the same.',
    'Describe the move|In Terraform 1.1 or newer, a moved block connects the old address in `from` to the new one in `to`. Use unquoted resource references. For example a rename can map `aws_instance.a` to `aws_instance.b`.',
    'Review the result|When the state contains the original mapping, planning can account for the move before evaluating the new configuration. Other argument changes may still require replacement. Confirm the resource ID and read the full plan.'
  ],
  evidence:'State          aws_s3_bucket.logs   → desk-archive-demo\nConfiguration  aws_s3_bucket.audit  → desk-archive-demo\nPlan           1 to add, 0 to change, 1 to destroy',
  lab:{type:'edit',lang:'HCL',goal:'Repair the two address references in this moved block. The current state is the source, and the renamed configuration is the destination.',
    start:'moved {\n  from = aws_s3_bucket.audit\n  to   = aws_s3_bucket.logs\n}',
    solution:'moved {\n  from = aws_s3_bucket.logs\n  to   = aws_s3_bucket.audit\n}',
    checks:[
      ['Use a moved block',/^\s*moved\s*\{[^{}]*\}\s*$/,'Keep a single moved block.'],
      ['Start at the state address',/^\s*from\s*=\s*aws_s3_bucket\.logs\s*$/m,'The old block label was logs.'],
      ['Point at the new label',/^\s*to\s*=\s*aws_s3_bucket\.audit\s*$/m,'Use the new configuration address, without quotes.']
    ]},
  debrief:'Expect a move notice with zero infrastructure changes in this case. Keep the mapping for consumers upgrading from the old address. Verify each workspace separately because their state histories can differ.',
  recall:['Does a moved block guarantee zero infrastructure changes?','No. It remaps an address. Other configuration changes can still cause updates or replacement.'],
  ref:['Terraform resource refactoring','https://developer.hashicorp.com/terraform/language/modules/develop/refactoring']
},
{
  id:'state-writer',title:'Two runners, one state',topic:'Terraform',stage:3,
  brief:'Two CI pipelines target the same backend and workspace. Runner B encounters a state lock while A is still applying changes. Restore a safe deployment sequence after A completes normally.',
  lesson:[
    'Coordinate writers|On a backend with locking, Terraform attempts to prevent concurrent state writers. A lock belongs to an operation on that state. A slow apply may still be making legitimate changes. Disabling locking can turn contention into conflicting state writes.',
    'Check who owns the lock|Compare the lock ID, path, operation and owner with the CI job. Confirm the process status with the owner. A manual unlock is a recovery operation only for your own confirmed orphaned lock after normal unlock fails.',
    'Recompute the plan|A second runner may have planned against an older state snapshot. A successful run can invalidate that plan. Regenerate it against the new state, check overlaps and review the fresh output before applying.'
  ],
  evidence:'Backend     shared · locking enabled\nWorkspace   desk-stage\nRun A       APPLYING   lock 91cd · last event 8s ago\nRun B       WAITING    plan prepared before A started',
  lab:{type:'order',goal:'Sequence the recovery. Prevent any new writers first. The active job will release its own lock.',items:[
    'Pause the waiting job and queue future changes for desk-stage.',
    'Match lock 91cd to run A and confirm the owner is still applying.',
    'Wait for A to finish successfully and confirm the lock released.',
    'Discard B’s old plan and create a fresh plan against the updated state.',
    'Review the new diff, then release B as the sole writer and verify the result.'
  ],hint:'Keep the active owner in control. Any plan produced before its changes must be revisited.'},
  debrief:'Use a CI concurrency key tied to the backend state identity and keep backend locking enabled. If A had failed midway, compare the recorded state with real resources before approving any recovery plan. A lock is coordination, while versioned state backups support recovery.',
  recall:['Why avoid force-unlocking a slow but active apply?','A second writer could race the active operation and damage the state mapping.'],
  ref:['Terraform state locking','https://developer.hashicorp.com/terraform/language/state/locking']
},
{
  id:'sqs-credit',title:'A credit applied twice',topic:'AWS SQS',stage:3,
  brief:'A worker credits a customer’s account and crashes before deleting the SQS message. The duplicate delivery must complete safely across concurrent workers. The account and event ledger share one PostgreSQL database.',
  lesson:[
    'Assume redelivery|A standard SQS queue offers at-least-once delivery. A visibility timeout temporarily hides a received message. A slow or failed worker can see another delivery. Even timely deletion cannot replace application-level duplicate handling.',
    'Choose a stable business key|Use the producer’s credit event ID with its tenant ID. A receipt handle belongs to a delivery attempt. A customer ID alone would incorrectly suppress separate legitimate credits. Enforce uniqueness on the business key.',
    'Make both effects atomic|Insert the event marker and update the balance in one transaction. Only the worker that inserts a new marker may credit the account. A failed update must roll back the marker. Delete the queue message after commit. A duplicate with a conflicting payload requires investigation.'
  ],
  evidence:'credits(tenant_id, event_id, amount) UNIQUE(tenant_id, event_id)\nBalance before event = 100\nEvent acme / ev-42 / +25 arrives twice with identical payload.\nThe first worker commits, then crashes before queue deletion.',
  lab:{type:'order',goal:'Order the handler for one delivery. The transaction branches on whether the insert returned a row. Assume the account exists and payloads match.',items:[
    'Receive the message, validate the payload and extract tenant and event IDs.',
    'Begin a database transaction for this delivery.',
    'Insert the unique credit marker with ON CONFLICT DO NOTHING RETURNING event_id.',
    'Add to the balance only if a row was returned. On duplicate, verify the stored payload.',
    'Commit the successful transaction, including a verified duplicate with no balance change.',
    'Delete this delivery from the queue with its current receipt handle.'
  ],hint:'A crash between commit and queue deletion must leave enough durable evidence for a retry.'},
  debrief:'Both attempts leave the balance at 125. Test a crash before commit, after commit and during simultaneous delivery. External effects such as email require their own delivery design, for example a transactional outbox and a recipient that handles duplicate event IDs.',
  recall:['What must share the transaction to prevent a duplicate credit?','The unique event marker and the balance update.'],
  ref:['Amazon SQS delivery guarantees','https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/standard-queues-at-least-once-delivery.html']
},
{
  id:'rds-read-budget',title:'A standby with no spare reads',topic:'Amazon RDS',stage:4,
  brief:'A PostgreSQL workload on an RDS Multi-AZ DB instance with one standby needs read scaling. Keep read-after-write requests on the primary. Reports can tolerate a small delay.',
  lesson:[
    'Identify the deployment type|A standard RDS Multi-AZ DB instance uses a synchronous standby for availability. The single standby cannot serve application reads. A Multi-AZ DB cluster is a different architecture with readable replicas.',
    'Classify requests by freshness|A separate asynchronous read replica can serve reports while lag is within policy. Reads requiring a just-committed value should stay on the writer here. Monitor lag and stop routing reports to a stale replica when the freshness bound is violated.',
    'Test degraded capacity|Subtract critical work from the primary’s tested safe limit before sending reports back during a replica failure. A simultaneous primary failover also interrupts connections. Clients need bounded reconnection and safe handling of ambiguous writes.'
  ],
  evidence:'Primary safe rate           900 work units/s\nWrites                      300 units/s\nFresh reads                 450 units/s\nDelay-tolerant reports      500 units/s\nEach added read replica     300 units/s\nSteady policy: send all reports to replicas.\nDegraded policy: use primary headroom, then defer excess.',
  lab:{type:'fields',goal:'Use whole units. Assume perfect balancing, fixed costs and no extra replication overhead for this model.',fields:[
    ['Report capacity of the built-in standby (units/s)',['0'],'This is the single-standby DB instance architecture.'],
    ['Minimum added replicas for all steady reports',['2'],'Round 500 divided by 300 up to a whole replica.'],
    ['Available primary headroom after critical work (units/s)',['150'],'Subtract writes and fresh reads from 900.'],
    ['Reports deferred per second with only one added replica healthy',['50'],'Use the one healthy replica and all primary headroom before deferring.'],
    ['Total added replicas needed to lose one with no deferral or report fallback',['3'],'After losing one, the remaining replicas must still handle 500.']
  ]},
  debrief:'Two read replicas handle steady demand. Three provide one spare under the stated assumptions. Measure actual query costs, lag, connection pools and failover behavior before spending on capacity. A working replica can still be too stale for a particular request.',
  recall:['Can the standby of a single-standby RDS Multi-AZ DB instance serve report queries?','No. Use a suitable readable replica or a different deployment type.'],
  ref:['RDS single-standby deployments','https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Concepts.MultiAZSingleStandby.html']
},
{
  id:'azure-recovery',title:'The recovery drill that missed twice',topic:'Azure resilience',stage:4,
  brief:'A regional outage exercise ends with a green health check. The service owner wants evidence that both data loss and user-visible downtime stayed within the agreed limits.',
  lesson:[
    'Define the two clocks|The recovery point objective (RPO) caps acceptable lost history measured in time. Compare the latest consistent recoverable business timestamp with the disruption. The recovery time objective (RTO) caps the duration until the agreed service is restored.',
    'Measure the user journey|This team starts its outage clock at first impact. It stops only when a representative user can sign in and complete a durable ticket write through the public endpoint. Detection, decision, restoration and routing all count.',
    'Check consistency as well as age|The newest copied file might reference a database change that never arrived. Count the newest jointly verified recovery point. Before opening a second writer, fence the former primary and plan reconciliation and failback.'
  ],
  evidence:'Exercise log · UTC · same day\n09:51  latest jointly consistent ticket and attachment checkpoint\n09:59  last attachment replicated independently\n10:00  user impact begins\n10:04  alert received\n10:18  secondary health endpoint green\n10:27  public sign-in and durable write succeed\nTargets: RPO 5 min, RTO 20 min',
  lab:{type:'fields',goal:'Report durations in whole minutes using the service owner’s acceptance criteria.',fields:[
    ['Observed recovery point gap',['9'],'Use the joint checkpoint and the time of disruption.'],
    ['Observed service recovery duration',['27'],'Start at impact and stop at the successful public transaction.'],
    ['Minutes by which the recovery point target was exceeded',['4'],'Compare the gap with five minutes.'],
    ['Minutes that must be removed from the recovery timeline to meet target',['7'],'Subtract the RTO from the measured downtime.']
  ]},
  debrief:'The drill missed both goals. Improve consistent checkpoint freshness by at least four minutes and remove at least seven minutes from the end-to-end recovery path. Retest with a timed failover, data reconciliation and a controlled return to the primary region.',
  recall:['Why can a green recovery endpoint give an optimistic RTO result?','Routing, authentication or a critical write path may still be unavailable to users.'],
  ref:['Microsoft business continuity and recovery','https://learn.microsoft.com/en-us/azure/reliability/concept-business-continuity-high-availability-disaster-recovery']
}
]);

track('data', 'SQL & databases', 'Write PostgreSQL queries, protect data integrity and recover from concurrent or failed changes.', [
{
  id:'sql-queue',title:'The next two tickets',topic:'SQL basics',stage:1,
  brief:'A support queue should show the two oldest open tickets, oldest first. Two arrived at the same second. Fix the query so the display is predictable every time.',
  lesson:[
    'Read a table|A row represents one ticket. Columns store attributes with types. Here id is a unique integer, opened_at is a required timestamp and status is text. SELECT chooses output columns. FROM identifies the table. WHERE keeps rows for which a condition is true.',
    'Sort before taking a slice|Use `ORDER BY opened_at ASC` for earlier timestamps first. The database can return tied rows in either order unless more sort keys break the tie. Use the unique id as a final key. LIMIT caps the result after ordering.',
    "Keep values distinct from names|Text literals use single quotes, as in `status = 'open'`. Unquoted words such as status name columns here. When values come from users, bind parameters through your database driver."
  ],
  evidence:'id  status   opened_at (UTC)\n11  closed   08:00\n17  open     08:45\n12  open     08:45\n18  open     09:10',
  lab:{type:'edit',lang:'SQL',goal:'Keep the projection and table. Select open rows, sort by opened_at then id, both ascending, and limit the result to two. Use one clause per line.',
    start:"SELECT id, opened_at\nFROM tickets\nWHERE status = 'closed'\nORDER BY opened_at DESC\nLIMIT 10;",
    solution:"SELECT id, opened_at\nFROM tickets\nWHERE status = 'open'\nORDER BY opened_at ASC, id ASC\nLIMIT 2;",
    checks:[
      ['Read ticket IDs and opening times',/^\s*select\s+id\s*,\s*opened_at\s+from\s+tickets\s*$/im,'Keep the first two lines.'],
      ['Select the exact lowercase status',/^\s*[Ww][Hh][Ee][Rr][Ee]\s+[Ss][Tt][Aa][Tt][Uu][Ss]\s*=\s*'open'\s*$/m,"Use the text literal 'open'."],
      ['Use id to resolve ties',/^\s*order\s+by\s+opened_at(?:\s+asc)?\s*,\s*id(?:\s+asc)?\s*$/im,'Add id after the timestamp and remove DESC.'],
      ['Return two rows',/\blimit\s+2\s*;?\s*$/i,'End with LIMIT 2.']
    ]},
  debrief:'The correct IDs are 12 and 17, in that order. Verify a tie that crosses the LIMIT boundary, an empty queue and one remaining ticket. For a queue changing during pagination, use the final timestamp and ID as a cursor.',
  recall:['Why include a unique key at the end of ORDER BY before LIMIT?','It breaks remaining ties so the chosen rows are deterministic for a fixed snapshot.'],
  ref:['PostgreSQL LIMIT and ordering','https://www.postgresql.org/docs/current/queries-limit.html']
},
{
  id:'sql-unknown',title:'Four rows, three different counts',topic:'SQL NULL',stage:1,
  brief:'A dashboard calls every ticket resolved because its denominator excludes missing resolution times. Recompute the numbers from the underlying rows.',
  lesson:[
    'Separate zero and unknown|A zero-minute resolution is a recorded observation. NULL means the value is absent. With ordinary SQL comparisons, testing a missing value against a number yields unknown. WHERE discards unknown as well as false.',
    'Choose the denominator|COUNT(*) counts rows. COUNT(column) counts non-NULL values. AVG(column) averages the non-NULL values. Replacing NULL with zero would give an unresolved ticket a duration it never earned.',
    'Ask about absence directly|Use `IS NULL` to test for a missing value. In ordinary PostgreSQL behavior, `column = NULL` cannot return true, even when the column itself is NULL.'
  ],
  evidence:'tickets\nid   minutes_to_resolve\n41   0\n42   NULL\n43   18\n44   12\nThe app records a duration exactly when a ticket is resolved.',
  lab:{type:'fields',goal:'Enter the scalar result of each expression over the entire tickets table. Use standard PostgreSQL NULL behavior.',fields:[
    ['COUNT(*)',['4'],'Count all rows.'],
    ['COUNT(minutes_to_resolve)',['3'],'Include the recorded zero.'],
    ['AVG(minutes_to_resolve)',['10','10.0','10.00'],'Divide the sum by the number of known durations.'],
    ['Rows where minutes_to_resolve = NULL',['0'],'An ordinary comparison with NULL yields unknown.'],
    ['Rows where minutes_to_resolve IS NULL',['1'],'Use the predicate for absence.']
  ]},
  debrief:'Three of four tickets are resolved, for 75% coverage. The mean among those three is 10 minutes. Show coverage alongside the mean so an increasing backlog cannot make the service look faster by disappearing from the calculation.',
  recall:['How does COUNT(column) differ from COUNT(*)?','It skips rows where that column is NULL.'],
  ref:['PostgreSQL aggregate functions','https://www.postgresql.org/docs/current/functions-aggregate.html']
},
{
  id:'sql-guards',title:'Stop invalid ticket imports',topic:'Constraints',stage:1,
  brief:'Two importers now write directly to the same table. Choose database constraints that keep both import paths consistent.',
  lesson:[
    'Protect row identity|A primary key identifies each row and requires a unique, non-NULL value. A table has a single primary key, which may include several columns. Other candidate keys can have UNIQUE constraints.',
    'Protect relationships|A foreign key requires a non-NULL reference to point at an existing parent key in this single-column example. When the relationship is mandatory, add NOT NULL too. Plan the behavior on parent deletion deliberately.',
    'Check individual values|A CHECK constraint rejects false. It can accept unknown, so a range check alone does not make a field required. Combine it with NOT NULL when missing input is invalid.'
  ],
  evidence:'tickets(id, tenant_id, source_id, agent_id, priority, subject)\nagents(id PRIMARY KEY)\nAssume tenant_id, source_id and priority already require values.',
  lab:{type:'match',goal:'Match each independent rule to the PostgreSQL constraint that expresses it.',pairs:[
    ['Make id the required primary identifier','PRIMARY KEY (id)'],
    ['Prevent a repeated source ID within one tenant','UNIQUE (tenant_id, source_id)'],
    ['Allow an unassigned ticket, but validate any assigned agent','FOREIGN KEY (agent_id) REFERENCES agents(id)'],
    ['Allow priority integers from 1 through 5','CHECK (priority BETWEEN 1 AND 5)'],
    ['Reject a missing subject value','NOT NULL on subject']
  ],hint:'Distinguish identity, uniqueness within a pair, existence in another table, range and presence.'},
  debrief:'Try inserting a duplicate pair, a nonexistent agent and an empty string. The empty subject still passes NOT NULL. If blank subjects are invalid, add a separate rule for trimmed content. Review existing violations before applying constraints to a populated table.',
  recall:['Why might CHECK (priority > 0) accept NULL?','The check evaluates to unknown. Use NOT NULL as well if a value is required.'],
  ref:['PostgreSQL constraints','https://www.postgresql.org/docs/current/ddl-constraints.html']
},
{
  id:'sql-outer',title:'Find the missing agents',topic:'SQL joins',stage:2,
  brief:'The workload report hides agents with no open tickets. Keep every agent in the output and show zero when there is no match.',
  lesson:[
    'Choose what survives|A LEFT JOIN keeps each left-side row. When no right-side row satisfies ON, the right columns are filled with NULL. Multiple matches produce multiple result rows for that agent.',
    'Place the predicate carefully|ON controls which right-side rows count as matches. WHERE filters the result after the join. A WHERE test requiring an open ticket removes the unmatched rows because the comparison with NULL is unknown.',
    'Count actual matches|GROUP BY forms one group per agent. COUNT(*) counts the placeholder row for an agent without matches. COUNT(t.id) skips it because an actual ticket ID is required and the placeholder has NULL.'
  ],
  evidence:'agents.id       1, 2, 3\ntickets         id   agent_id   status\n                49       1       open\n                50       1       open\n                51       2       closed\nExpected counts 1 → 2, 2 → 0, 3 → 0',
  lab:{type:'edit',lang:'SQL',goal:'Keep aliases, output name and grouping. Count t.id and move the open filter into ON using AND. Remove WHERE entirely.',
    start:"SELECT a.id, COUNT(*) AS open_count\nFROM agents a\nLEFT JOIN tickets t ON t.agent_id = a.id\nWHERE t.status = 'open'\nGROUP BY a.id;",
    solution:"SELECT a.id, COUNT(t.id) AS open_count\nFROM agents a\nLEFT JOIN tickets t ON t.agent_id = a.id\n  AND t.status = 'open'\nGROUP BY a.id;",
    checks:[
      ['Count a non-null ticket key',/^\s*select\s+a\.id\s*,\s*count\s*\(\s*t\.id\s*\)\s+as\s+open_count\s+from\s+agents\s+a\b/i,'Replace the star with t.id.'],
      ['Preserve agents and match their tickets',/\bleft\s+(?:outer\s+)?join\s+tickets\s+t\s+on\s+t\.agent_id\s*=\s*a\.id\s+and\b/i,'Use AND directly after the agent key comparison.'],
      ['Filter matches before grouping',/\band\s+t\.status\s*=\s*'open'\s+group\s+by\s+a\.id\s*;?\s*$/i,'Place the status condition after AND, then go directly to GROUP BY.'],
      ['Use the stored status spelling',/'open'/,'Text values are case-sensitive here. Use lowercase open.']
    ]},
  debrief:'Agent 2 has only closed tickets and agent 3 has none. Both still need a row. Adding OR t.id IS NULL in the original WHERE would rescue agent 3 but lose agent 2, whose closed ticket already matched on agent_id.',
  recall:['Where should a right-table filter go when unmatched left rows must survive?','In the LEFT JOIN’s ON condition.'],
  ref:['PostgreSQL joined tables','https://www.postgresql.org/docs/current/queries-table-expressions.html']
},
{
  id:'sql-transfer',title:'One seat, two teams',topic:'Transactions',stage:2,
  brief:'Transfer one licensed seat from team 4 to team 9. The destination has a capacity limit. A failed credit must leave the original allocations intact.',
  lesson:[
    'Draw a boundary|A database transaction groups statements into one unit. BEGIN starts the transaction. COMMIT makes its successful changes durable under normal settings. ROLLBACK discards uncommitted changes. Without an explicit transaction, many clients commit each statement separately.',
    'Check affected rows|A guarded UPDATE can affect zero rows without raising an error. Use `RETURNING` or the affected-row count. If a required debit or credit changes anything other than one row, roll back the entire transfer.',
    'Anticipate competing transfers|Lock the two team rows in a consistent order before checking allocations. That reduces deadlocks when another transfer runs in reverse. Keep the transaction short. On an error, release the transaction and handle retries safely.'
  ],
  evidence:'Team   seats   capacity\n4        3         8\n9        6         6\nTotal seats must remain 9. Rehearse the failure path below.',
  lab:{type:'terminal',shell:'psql',steps:[
    ['Start a transaction using BEGIN. Include a semicolon on each SQL statement.',['BEGIN;','begin;'],'BEGIN','Use BEGIN;'],
    ['Lock both rows by ascending id with the statement shown in the hint.',['SELECT * FROM teams WHERE id IN (4, 9) ORDER BY id FOR UPDATE;','select * from teams where id in (4, 9) order by id for update;','SELECT * FROM teams WHERE id IN (4,9) ORDER BY id FOR UPDATE;'],' id | seats | capacity\n  4 |     3 |        8\n  9 |     6 |        6','SELECT * FROM teams WHERE id IN (4, 9) ORDER BY id FOR UPDATE;'],
    ['For this rollback exercise, simulate the application’s guarded debit and credit handler with the provided stored function. Run SELECT move_seat(4, 9);',['SELECT move_seat(4, 9);','SELECT move_seat(4,9);','select move_seat(4, 9);','select move_seat(4,9);'],'NOTICE: debit updated 1 row\nNOTICE: credit updated 0 rows\n move_seat\n false','The sandbox function deliberately leaves failure handling to the caller.'],
    ['Choose the transaction-ending statement that preserves the original total.',['ROLLBACK;','rollback;'],'ROLLBACK','A zero-row credit was a business failure. Undo the uncommitted debit.'],
    ['Verify the total with SELECT SUM(seats) FROM teams;',['SELECT SUM(seats) FROM teams;','select sum(seats) from teams;','SELECT sum(seats) FROM teams;'],' sum\n   9','Use SUM over the seats column of teams.']
  ]},
  debrief:'Team 9 was full. The guarded credit failed without a SQL exception, so the caller had to roll back. A production function could raise an exception when its required row count is wrong. Test insufficient source seats, a full destination and simultaneous transfers.',
  recall:['Does UPDATE affecting zero rows automatically abort a PostgreSQL transaction?','No. Check the row count or RETURNING result and handle the failed business condition.'],
  ref:['PostgreSQL transactions','https://www.postgresql.org/docs/current/tutorial-transactions.html']
},
{
  id:'sql-having',title:'Escalate the right queues',topic:'Aggregation',stage:2,
  brief:'Escalate queues with at least three distinct open tickets. A tag join repeats some ticket IDs. The current report raises false alarms.',
  lesson:[
    'Define what one row means|The view contains one row per ticket and tag pair, including one placeholder for an untagged ticket. A ticket with three tags appears three times. Counting rows therefore measures tag matches as well as work.',
    'Separate the filters|WHERE keeps input rows before grouping. GROUP BY forms a group for each queue. HAVING tests the resulting group. For example, `HAVING COUNT(*) >= 4` retains groups containing four or more input rows.',
    'Count the right entity|Here a ticket ID is unique across the system. Use `COUNT(DISTINCT ticket_id)` in both the output and the threshold. If the report does not need tags, querying the base tickets table can avoid the duplicate rows altogether.'
  ],
  evidence:'queue   ticket_id   status   tag\nA       81          open     wifi\nA       81          open     vpn\nA       82          open     vpn\nA       83          closed   wifi\nB       85          open     mail\nB       86          open     mail\nB       87          open     NULL',
  lab:{type:'edit',lang:'SQL',goal:'Keep the view and aliases. Change both counts to distinct ticket IDs, keep only open rows and make the threshold inclusive at three.',
    start:"SELECT queue, COUNT(*) AS backlog\nFROM ticket_tags_view\nWHERE status = 'open'\nGROUP BY queue\nHAVING COUNT(*) > 3;",
    solution:"SELECT queue, COUNT(DISTINCT ticket_id) AS backlog\nFROM ticket_tags_view\nWHERE status = 'open'\nGROUP BY queue\nHAVING COUNT(DISTINCT ticket_id) >= 3;",
    checks:[
      ['Count unique tickets in output',/^\s*select\s+queue\s*,\s*count\s*\(\s*distinct\s+ticket_id\s*\)\s+as\s+backlog\b/i,'Use DISTINCT ticket_id inside the first COUNT.'],
      ['Preserve the open queue groups',/\bfrom\s+ticket_tags_view\s+where\s+status\s*=\s*'open'\s+group\s+by\s+queue\b/i,'Filter on the status column before GROUP BY.'],
      ['Apply the same unit to the threshold',/\bhaving\s+count\s*\(\s*distinct\s+ticket_id\s*\)\s*>=\s*3\s*;?\s*$/i,'Repeat the distinct count and use >= 3.']
    ]},
  debrief:'Only B qualifies with three distinct open tickets. A has two. Check the report against a version built from base tickets and include queues with repeated tags and no tags in regression tests.',
  recall:['When do WHERE and HAVING filter a grouped query?','WHERE filters input rows. HAVING filters the resulting groups.'],
  ref:['PostgreSQL grouping and HAVING','https://www.postgresql.org/docs/current/queries-table-expressions.html']
},
{
  id:'sql-window',title:'One latest event per device',topic:'Window functions',stage:3,
  brief:'A fleet report must return the most recent event for each device. Two events can share a timestamp, so the larger event ID must win ties.',
  lesson:[
    'Keep the row intact|MAX(seen_at) gives one timestamp per device but loses the other event columns. Joining to that maximum can return two rows on a tie. A window function computes a value for each row while preserving its columns.',
    'Rank within groups|ROW_NUMBER() OVER (PARTITION BY device_id ORDER BY seen_at DESC) starts at one in each device’s partition. Add a unique final sort key to make the ranking deterministic. Here both timestamps and IDs are required.',
    'Filter in the outer query|Window functions are evaluated after WHERE in a query block. Compute the rank inside a common table expression using WITH and filter the resulting rn column outside. The window order alone does not control final display order.'
  ],
  evidence:'device_id  seen_at  event_id  state\na          12:00       9      up\na          12:00      10      down\nb          11:00      12      up\nb          11:20      11      down\nAll events are from the same date.',
  lab:{type:'edit',lang:'SQL',goal:'Patch the window specification and outer rn filter. Keep the CTE name and projection. Select one row per device with the latest time and then highest ID.',
    start:'WITH ranked AS (\n  SELECT device_id, state, event_id,\n    ROW_NUMBER() OVER (\n      ORDER BY event_id DESC\n    ) AS rn\n  FROM events\n)\nSELECT device_id, state, event_id FROM ranked WHERE rn <= 2;',
    solution:'WITH ranked AS (\n  SELECT device_id, state, event_id,\n    ROW_NUMBER() OVER (\n      PARTITION BY device_id\n      ORDER BY seen_at DESC, event_id DESC\n    ) AS rn\n  FROM events\n)\nSELECT device_id, state, event_id FROM ranked WHERE rn = 1;',
    checks:[
      ['Restart numbering per device',/\brow_number\s*\(\s*\)\s+over\s*\(\s*partition\s+by\s+device_id\b/i,'Start the window with PARTITION BY device_id.'],
      ['Rank by time and unique tie-breaker',/\border\s+by\s+seen_at\s+desc\s*,\s*event_id\s+desc\s*\)\s+as\s+rn\b/i,'Order by both fields descending with seen_at first.'],
      ['Keep only the first row outside the window',/\bfrom\s+ranked\s+where\s+rn\s*=\s*1\s*;?\s*$/i,'Filter rn = 1 in the final SELECT.']
    ]},
  debrief:'Devices a and b return events 10 and 11 respectively. Event 12 has a higher ID but an earlier timestamp for b. Decide whether to use device time or trusted ingestion time if clocks can drift.',
  recall:['What does PARTITION BY do to ROW_NUMBER()?','It restarts numbering at one for each group of partition keys.'],
  ref:['PostgreSQL window functions','https://www.postgresql.org/docs/current/tutorial-window.html']
},
{
  id:'sql-index',title:'Twenty rows from ten million',topic:'Indexes',stage:3,
  brief:'A tenant’s ticket page returns only 20 rows but reads millions. Design one B-tree index for the exact filter and ordering, then decide what to measure.',
  lesson:[
    'Start with access patterns|A B-tree orders composite keys from left to right. Equality on the leading tenant key narrows the scan to one range. The remaining keys can deliver that tenant’s rows in the requested order.',
    'Use the LIMIT|An ordered index scan may stop after finding 20 visible matches. Scanning a large table and sorting the matches may still require reading all candidates first. A matching index is useful even when the selected body column requires heap access.',
    'Inspect, then measure|EXPLAIN reports estimated rows and planner costs. EXPLAIN ANALYZE actually runs the statement. For a controlled read benchmark, compare actual rows, loop counts, buffers and timing across tenants. Consider write amplification and storage before adding the index.'
  ],
  evidence:'SELECT id, body FROM tickets\nWHERE tenant_id = 17\nORDER BY opened_at DESC, id DESC LIMIT 20;\n\nLimit → Sort → Seq Scan on tickets\nRows Removed by Filter: 9,920,000\nRows matching tenant: 80,000\nAll three proposed key columns are NOT NULL.',
  lab:{type:'edit',lang:'SQL',goal:'Keep the given index name and table. Place the equality key first in default ascending order. Use explicit DESC on both order keys to enable a forward scan. Use default B-tree syntax.',
    start:'CREATE INDEX tickets_feed\nON tickets (opened_at DESC, tenant_id);',
    solution:'CREATE INDEX tickets_feed\nON tickets (tenant_id, opened_at DESC, id DESC);',
    checks:[
      ['Preserve the target and lead with the filter key',/^\s*create\s+index\s+tickets_feed\s+on\s+tickets\s*\(\s*tenant_id(?:\s+asc)?\s*,/i,'Start the index columns with tenant_id.'],
      ['Match the full sort order',/\btenant_id(?:\s+asc)?\s*,\s*opened_at\s+desc\s*,\s*id\s+desc\s*\)\s*;?\s*$/i,'After tenant_id, mirror both ORDER BY directions for the requested forward scan.']
    ]},
  debrief:'A backward scan of suitable ascending keys can also satisfy this order. The exercise asks for an explicit forward layout. Check for a limited index scan and fewer buffer reads on representative data. On a busy table, assess concurrent index creation and its operational costs before deployment.',
  recall:['Why put tenant_id first for this top-20 query?','Its equality predicate narrows the scan to one ordered range before applying the limit.'],
  ref:['PostgreSQL multicolumn indexes','https://www.postgresql.org/docs/current/indexes-multicolumn.html']
},
{
  id:'sql-write-skew',title:'Nobody left on call',topic:'Isolation',stage:4,
  brief:'Two engineers independently leave a shift. Each transaction sees two active engineers and updates a different row. The business rule requires at least one person on call at all times.',
  lesson:[
    'Recognize write skew|Under snapshot isolation, both transactions can read the same two active rows and each set its own row inactive. They write different rows, so a conflict check limited to simultaneous writes to the same row can miss this violation.',
    'Use one consistency strategy|In this design, every transaction that affects the rule checks it at PostgreSQL SERIALIZABLE isolation. PostgreSQL can abort a transaction when the result would be inconsistent with any serial execution. The application still needs an explicit count check.',
    'Retry the decision|SQLSTATE 40001 identifies a serialization failure. End the failed transaction, use bounded retries with jitter and rerun the entire decision from a fresh snapshot. Replaying only the final UPDATE would reuse stale reasoning. Keep irreversible notifications outside an abortable attempt.'
  ],
  evidence:'Initial on-call set: Jo, Lee\nA reads 2, deactivates Jo and commits.\nB read 2 in the same starting state and tried to deactivate Lee.\nB receives SQLSTATE 40001. No other transactions follow.',
  lab:{type:'order',goal:'Recover transaction B. This application explicitly cleans up failed transactions before backoff and commits read-only business rejections.',items:[
    'Recognize 40001 and end the failed attempt, rolling back if still open.',
    'Check the remaining retry budget and wait for a short randomized delay.',
    'Begin a new SERIALIZABLE transaction for the complete leave request.',
    'Re-read membership and observe that Lee is the sole active engineer.',
    'Reject the change, leave Lee active and commit the read-only decision.',
    'Report the rejected request to Lee after the transaction succeeds.'
  ],hint:'A serialization failure invalidates the original decision. Start again before relying on any counts.'},
  debrief:'A valid serial order can approve only one leave request. Exercise the race with two independent sessions and assert at least one active member remains. Track retry rates and consider serializing on a shared shift row when contention is high.',
  recall:['What should be retried after a PostgreSQL serialization failure?','The entire transaction, including reads and decision logic, with bounded retries.'],
  ref:['PostgreSQL serialization failure handling','https://www.postgresql.org/docs/current/mvcc-serialization-failure-handling.html']
},
{
  id:'sql-pitr',title:'Recover one lost table',topic:'PostgreSQL recovery',stage:4,
  brief:'A mistaken transaction removed historical ticket notes. Later customer writes must survive. Choose a recoverable point and stage a selective repair without rolling the entire live cluster backward.',
  lesson:[
    'Understand the recovery unit|Physical point-in-time recovery restores a base backup and replays a continuous write-ahead log (WAL) sequence to a chosen target. It reconstructs the cluster. Recovering selected rows requires a separate comparison and import step.',
    'Locate a safe target|Use a verified restore point before the damaging commit on the correct timeline. The base backup must permit recovery to that point and every required WAL segment must be available. A newer backup taken after the deletion cannot replay backward.',
    'Reconcile rather than overwrite|Recover to an isolated environment with outbound jobs disabled. Compare primary keys, foreign keys and later edits. Stage only verified lost records, review collisions and rehearse the repair against a recent copy of the live state.'
  ],
  evidence:'Timeline 7 · UTC\n01:00  base backup B1 completed, verified\n09:29  named restore point before_notes_cleanup\n09:30  mistaken deletion committed\n09:40  legitimate notes added and edited\n10:00  base backup B2 completed\nAll WAL required from B1 through 10:00 is archived.',
  lab:{type:'order',goal:'Assemble a selective recovery procedure. Preserve current data and logs before starting the isolated rehearsal.',items:[
    'Contain the faulty job and preserve the live state, audit history and archived WAL.',
    'Verify B1 and required timeline 7 WAL, then restore B1 in isolation.',
    'Replay to before_notes_cleanup and verify the deleted rows are present.',
    'Compare recovered rows with current records and stage only confirmed missing notes.',
    'Rehearse and review the merge, then apply with conflict checks and a rollback plan.',
    'Verify historical notes, later edits and relationships before closing the incident.'
  ],hint:'Start from an earlier base and replay forward. A restored cluster supplies evidence for the merge.'},
  debrief:'B2 already contains the loss. B1 plus WAL recovers the earlier state, and a selective merge preserves valid 09:40 work. Recheck for changes made during the rehearsal, reconcile affected counts and measure recovery time in regular restore drills.',
  recall:['Why can a recent base backup taken after a deletion be unsuitable for PITR?','WAL replay moves forward. The base must allow recovery to a point before the damaging change.'],
  ref:['PostgreSQL continuous archiving and recovery','https://www.postgresql.org/docs/current/continuous-archiving.html']
}
]);

track('design', 'Reliability & design', 'Read telemetry, model bottlenecks and choose failure behavior for distributed services.', [
{
  id:'signal-investigation',title:'Follow one slow ticket',topic:'Observability',stage:1,
  brief:'A customer reports a slow ticket submission at 09:21. The on-call engineer wants to know how widespread it was, which dependency was slow and what happened during the request.',
  lesson:[
    'Start with the scale|A metric is a numeric measurement over time. A counter tracks accumulated events such as requests. A gauge records a value that can rise or fall, such as current queue depth. A histogram groups observations into ranges so you can study a distribution.',
    'Zoom in on an event|A structured log records an event and fields such as service, operation, reason and trace ID. A trace links timed operations called spans across a request. Span relationships help reveal where calls overlap and where one service waits for another.',
    'Connect the views|Use error and latency metrics to find the affected time window. Open a representative trace, then use its trace ID to locate related logs. A sampled trace can explain one failure. Estimating prevalence requires representative measurements.'
  ],
  evidence:'09:21  Trace 4d25 · submit-ticket · 2.8s\nCustomer reports seeing a timeout after submission.',
  lab:{type:'match',goal:'Pick the most direct evidence for each investigation. The counters below include all requests.',pairs:[
    ['Fraction of submissions that failed','Error and total request counter increments'],
    ['Current work waiting for an agent','Queue depth gauge'],
    ['Share of calls completed in 500 ms or less','Latency histogram with a 500 ms bucket and total'],
    ['Downstream call delaying trace 4d25','Parent and child span timeline'],
    ['Exact validation reason recorded for 4d25','Structured log entry with matching trace ID']
  ],hint:'Use aggregates for population questions, a timeline for dependencies and event fields for exact reasons.'},
  debrief:'A timeout at the client does not settle whether the ticket was created. Correlate the request ID with durable application records before retrying. Keep private ticket text and secrets out of telemetry.',
  recall:['What is a span in a distributed trace?','A timed operation with context that links it to the trace and potentially a parent span.'],
  ref:['OpenTelemetry traces','https://opentelemetry.io/docs/concepts/signals/traces/']
},
{
  id:'series-explosion',title:'A million new time series',topic:'Metrics',stage:1,
  brief:'Metrics storage spiked after a new request counter launched. Retain useful endpoint and status breakdowns without creating a separate time series for every request.',
  lesson:[
    'Count combinations|Prometheus identifies a time series by metric name and its label set. Three services, four routes and five status codes produce up to 60 observed combinations for a simple counter, before other labels are added.',
    'Bound every dimension|A path such as /users/82 creates a different label value from /users/83. A route template like /users/{id} groups them. A random request ID can create one new series per request. Put correlation IDs in controlled logs or traces.',
    'Keep diagnostic value|Use labels with stable, limited domains that support an actual decision. Here the team needs service, route template and HTTP status. Measure the number of active series and the creation rate after the change.'
  ],
  evidence:'Route registry    /tickets/{id}\nTelemetry policy  Keep only service, route and status labels.\nThe counter below is an example event in the lab’s JSON format.',
  lab:{type:'json',goal:'Keep the counter name, service and string status. Change route to the exact registry template and remove request_id and user_id from labels.',
    start:{name:'desk_requests_total',labels:{service:'desk',route:'/tickets/421',status:'200',request_id:'r-193',user_id:'u-17'}},
    solution:{name:'desk_requests_total',labels:{service:'desk',route:'/tickets/{id}',status:'200'}},
    hint:'Delete the two identifier properties entirely and replace the numeric path component with {id}.'},
  debrief:'The same counter now groups requests across tickets. If the route is unknown, use a bounded fallback such as unmatched. Check other dimensions too, including labels added by the monitoring system itself.',
  recall:['Why avoid adding a unique request ID to a Prometheus metric?','Each distinct label set creates a separate time series.'],
  ref:['Prometheus metric and label guidance','https://prometheus.io/docs/practices/naming/']
},
{
  id:'latency-tail',title:'Fast for most people',topic:'Latency',stage:1,
  brief:'An engineer reports an average response below 200 ms. Customers still report long waits. Compute the tail of a small request sample and check a 500 ms target.',
  lesson:[
    'Look past the mean|A few very slow calls can coexist with a low average. A latency percentile describes a point in a sorted distribution. A threshold success ratio measures the fraction completing within a stated time.',
    'Specify the estimator|For this exercise, nearest-rank p95 means sort ascending and take item number ceil(0.95 × N), starting at one. In 100 requests the 95th item determines p95. Other tools can interpolate, especially when only histogram buckets are available.',
    'Respect sample size|With very few observations, one request can substantially move the tail. Establish a longer window and separate workload types before drawing conclusions about a service-level objective.'
  ],
  evidence:'20 completed requests, sorted by duration\n100 ms × 18\n600 ms × 1\n1,400 ms × 1\nTarget: at least 95% complete in ≤500 ms.',
  lab:{type:'fields',goal:'Compute each measure using all 20 observations. Enter durations in milliseconds.',fields:[
    ['Mean duration',['190','190 ms','190ms'],'Sum 18 × 100 plus the two slow durations and divide by 20.'],
    ['Nearest-rank p95 duration',['600','600 ms','600ms'],'Find item 19 in the ordered sample.'],
    ['Percentage at or under 500 ms',['90','90%'],'18 of the 20 meet the threshold.'],
    ['Minimum number of slow calls to improve to meet target at fixed volume',['1'],'You need 19 good responses out of 20.']
  ]},
  debrief:'The mean is 190 ms, yet one request in ten misses the target. Drill into the two slow traces and check whether the bottleneck is shared. A low-traffic service may need a longer evaluation window before an alert is useful.',
  recall:['What does nearest-rank p95 select in a sorted sample of 20?','Observation 19, counting from one.'],
  ref:['Google SRE service-level objectives','https://sre.google/sre-book/service-level-objectives/']
},
{
  id:'trace-critical',title:'Two calls running side by side',topic:'Tracing',stage:2,
  brief:'A trace shows over a second of child span durations inside an 800 ms request. Reconstruct the critical path and evaluate two proposed optimizations.',
  lesson:[
    'Align the timeline|Each span covers an interval. Parent spans often include child time. Sibling calls can run at the same time. Adding every duration can double-count substantial parts of the request.',
    'Find the join point|When a handler starts two calls together and waits for both, the slower branch determines when work can continue. Shortening the faster one may free resources without reducing the request’s elapsed time.',
    'Recompute after each change|The critical path can shift. If one branch takes 300 ms and another 200 ms, cutting the first to 100 ms saves only 100 ms at the join. Always hold unrelated stages constant when estimating an isolated change.'
  ],
  evidence:'Trace intervals, milliseconds from start\nroot submit         0–800\n  validate          0–50\n  account          50–550  ┐ both required\n  permissions      50–650  ┘\n  commit          650–760\n  respond         760–800\nAssume the two parallel calls start together and later stages begin immediately.',
  lab:{type:'fields',goal:'Use milliseconds. Evaluate each proposed change independently from the original trace.',fields:[
    ['Sum of all five child durations',['1350','1,350'],'Compute end minus start for each child, then add the five durations.'],
    ['Elapsed time saved if account takes only 100 ms',['0'],'Permissions still finishes at 650.'],
    ['New root duration if permissions drops from 600 to 300 ms',['700'],'The account call would now determine the join. Add the 150 ms tail.'],
    ['Maximum savings from speeding up only permissions',['100'],'How much later than account does permissions finish now?']
  ]},
  debrief:'The account branch caps the benefit of optimizing permissions alone. A trace shows elapsed time, which may include waiting in a pool, queueing and network time. Instrument those phases before assuming a CPU upgrade will help.',
  recall:['What determines the join time for parallel calls that must all finish?','The latest finishing required branch.'],
  ref:['OpenTelemetry span relationships','https://opentelemetry.io/docs/concepts/signals/traces/']
},
{
  id:'cache-herd',title:'One hot key, 500 readers',topic:'Caching',stage:2,
  brief:'Five hundred requests arrive as the same public catalog entry expires. A naive cache-aside implementation sends them all to the database. Design a coalesced refresh for one process.',
  lesson:[
    'Understand cache-aside|On a hit, the application serves a cached value. On a miss, it loads from the source and stores the result with a time to live. When many requests miss together, the resulting load can overwhelm a database sized for normal cache traffic.',
    'Share work per key|Keep an in-flight promise for each key. The first caller owns the load. Followers await its result with bounded deadlines. Register ownership atomically and recheck the cache because a previous loader might have completed after the initial miss.',
    'Plan for failure|Always clear the in-flight entry on completion or error. Bound origin concurrency and choose whether a stale value is acceptable. Public catalog data may tolerate brief staleness. An authorization decision can have much stricter requirements.'
  ],
  evidence:'Model: one process, one key, empty cache, no stale fallback.\nThe second cache check also misses. The origin succeeds.\nPolicy: fill cache before resolving waiters. Clean up after settlement.',
  lab:{type:'order',goal:'Order the successful refresh using the specified policy. Treat ownership registration and finding existing work as one atomic operation.',items:[
    'Read the cache and observe a miss.',
    'Atomically register one owner for this key. Followers join the same promise.',
    'The owner rechecks the cache and confirms the value is still missing.',
    'The owner loads the catalog value once from the database.',
    'Store the value with its expiry and settle the shared promise for waiting readers.',
    'Remove the settled entry in cleanup, including on the error path.'
  ],hint:'Register the owner before the second lookup. Release waiters only after the cache has been filled.'},
  debrief:'The successful burst needs one origin read in this process. Across 20 processes, process-local coalescing can still produce 20 loads. Test cold starts, origin timeouts and memory growth. Randomized expiries help spread different keys across time.',
  recall:['How does request coalescing protect a hot cache key?','Concurrent misses share one in-flight load instead of starting independent origin reads.'],
  ref:['AWS caching strategies','https://aws.amazon.com/builders-library/caching-challenges-and-strategies/']
},
{
  id:'promql-tail',title:'Repair the fleet p95',topic:'PromQL',stage:3,
  brief:'A dashboard averages the p95 from each instance. A lightly used instance now has the same influence as the busiest one. Produce one request-weighted p95 estimate per service from compatible classic histograms.',
  lesson:[
    'Keep the distribution|A percentile is a position in a distribution. Per-instance percentiles throw away the underlying counts. Combining those positions, even with traffic weights, generally cannot reconstruct the percentile of all observations.',
    'Calculate the rates first|Prometheus classic histograms expose cumulative bucket counters labeled le with upper boundaries. Use `rate(metric_bucket[5m])` on each series before summing so individual counter resets remain visible to rate.',
    'Pool buckets, then estimate|Sum rates by service and le to remove instance while preserving each bucket boundary. Give that distribution to `histogram_quantile(0.95, ...)`. Here all instances use compatible buckets including +Inf. Accuracy depends on bucket resolution.'
  ],
  evidence:'desk_seconds_bucket{service="portal",instance="a",le="0.5"}\ndesk_seconds_bucket{service="portal",instance="b",le="0.5"}\nOther boundaries omitted. Same bucket schema on every instance.',
  lab:{type:'edit',lang:'PromQL',goal:'Rewrite this expression using histogram_quantile outside, sum by (service, le) in the middle, and a five-minute rate over the existing bucket counter inside.',
    start:'avg by (service) (\n  histogram_quantile(0.95, rate(desk_seconds_bucket[5m]))\n)',
    solution:'histogram_quantile(0.95,\n  sum by (service, le) (\n    rate(desk_seconds_bucket[5m])\n  )\n)',
    checks:[
      ['Estimate p95 after pooling',/^\s*histogram_quantile\s*\(\s*0?\.95\s*,\s*sum\b/,'Begin with histogram_quantile(0.95, sum ...).'],
      ['Retain service and bucket boundary',/\bsum\s+by\s*\(\s*(?:service\s*,\s*le|le\s*,\s*service)\s*\)\s*\(\s*rate\b/,'Group by service and le only.'],
      ['Apply rate to individual bucket counters',/\brate\s*\(\s*desk_seconds_bucket\[5m\]\s*\)\s*\)\s*\)\s*$/,'Finish with rate(desk_seconds_bucket[5m]) and close the two enclosing calls.']
    ]},
  debrief:'Check the result against a synthetic load with very unequal instance traffic. A value estimated inside a broad bucket can be imprecise. For a fixed threshold objective, add an exact bucket boundary at that threshold and measure its count fraction directly.',
  recall:['What label must survive aggregation for a classic histogram quantile?','le, which marks the cumulative bucket upper boundary.'],
  ref:['Prometheus query functions','https://prometheus.io/docs/prometheus/latest/querying/functions/']
},
{
  id:'queue-pressure',title:'A queue that never catches up',topic:'Capacity',stage:3,
  brief:'An ingest service queues incoming diagnostics for analysis. The burst ends, but new jobs are still arriving. Estimate how much parallelism is needed to clear the backlog on time.',
  lesson:[
    'Measure net change|Over an interval with an existing backlog, queue growth equals arrivals minus completions. If arrivals exceed capacity by 20 jobs per second for 30 seconds, 600 jobs accumulate. A queue absorbs a spike but cannot absorb a permanent capacity shortage.',
    'Reserve room to recover|After the burst, completions must cover new demand plus the required drain rate. Divide the backlog by the recovery deadline in seconds, add normal arrivals, then divide by throughput per worker and round up.',
    'Find the real bottleneck|Workers can saturate downstream storage, connection pools or an external quota. Check the cap before scaling. Measure oldest job age as well as queue depth. The same count can imply very different waits at different service rates.'
  ],
  evidence:'Initial backlog       0\nWorker count          6\nThroughput per worker 10 jobs/s\nBurst arrivals        90 jobs/s for 120 seconds\nNormal arrivals       45 jobs/s after burst\nDownstream limit      100 jobs/s\nDeadline              clear backlog in 90 seconds after burst\nAssume immediate scale-out after the burst and fluid, constant rates.',
  lab:{type:'fields',goal:'Model the burst and recovery. Report whole numbers.',fields:[
    ['Backlog at the end of the burst (jobs)',['3600','3,600'],'Compute (90 − 60) × 120.'],
    ['Time to drain with the original workers (seconds)',['240'],'The six workers have 15 jobs/s left after normal demand.'],
    ['Required total completion rate for the deadline (jobs/s)',['85'],'Add normal demand to backlog divided by 90 seconds.'],
    ['Minimum total workers after burst',['9'],'Round required throughput divided by 10 up.'],
    ['Maximum useful total workers at the downstream limit',['10'],'Divide downstream capacity by one worker’s throughput.']
  ]},
  debrief:'Nine workers provide 90 jobs/s, leaving 45 jobs/s to clear 3,600 jobs in 80 seconds. Only ten seconds of margin remain. Validate worker startup delay, throughput variance and any burst-related retries under a replayed load.',
  recall:['What determines how quickly an existing backlog drains?','Completion capacity minus ongoing arrivals, while that difference is positive.'],
  ref:['Azure queue-based load leveling','https://learn.microsoft.com/en-us/azure/architecture/patterns/queue-based-load-leveling']
},
{
  id:'retry-deadline',title:'A retry storm in three layers',topic:'Resilience',stage:3,
  brief:'A gateway calls a ticket service, which calls a search adapter, which calls a struggling backend. Each caller makes three total attempts. Replace this policy with one bounded retry owner.',
  lesson:[
    'Multiply nested attempts|Each outer attempt can trigger a full set of inner attempts. Two layers making three attempts each can produce nine calls to the deepest service for one original request. This positive feedback can prolong overload.',
    'Budget time end to end|An attempt limit includes the first call. For a worst-case bound, add every attempt timeout, every maximum delay and fixed overhead. Propagate the remaining deadline and cancel work that cannot finish in time.',
    'Retry selectively|The ticket service knows this lookup is safe to repeat. Retry only eligible transient failures within a shared budget. Use capped backoff with jitter to spread retries. If the system is overloaded, suppress retries or shed work according to policy.'
  ],
  evidence:'Single request budget 900 ms · worst-case fixed overhead 100 ms\nEach attempt ≤200 ms · delays capped at 50 ms then 100 ms\nPolicy permits the largest total attempt count up to 3 that fits.\nOnly ticket service may retry. Preserve all other keys and values.',
  lab:{type:'json',goal:'Set maxAttempts for all three callers. Include the initial call in each count. Turn on randomized delay for the retry owner. Ensure the worst case fits 900 ms.',
    start:{gateway:{maxAttempts:3},ticket:{maxAttempts:3,timeoutMs:200,delayCapsMs:[50,100],jitter:false},adapter:{maxAttempts:3}},
    solution:{gateway:{maxAttempts:1},ticket:{maxAttempts:3,timeoutMs:200,delayCapsMs:[50,100],jitter:true},adapter:{maxAttempts:1}},
    hint:'A caller with no retries makes one attempt. Three owner attempts cost 600 ms plus 150 ms of delays and 100 ms overhead.'},
  debrief:'The initial policy described in the ticket permits 27 deepest calls. The revised policy limits them to three, with 850 ms worst-case elapsed time in the model. Test cancellation, retry eligibility and side-effect safety before extending this policy beyond reads.',
  recall:['How many deepest calls can three nested layers make with three attempts each?','Up to 27 if every inner attempt fails and no deadline cuts the chain short.'],
  ref:['AWS timeouts, retries and jitter','https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/']
},
{
  id:'budget-drain',title:'Page on budget burn',topic:'SLOs',stage:4,
  brief:'A team has a 99.9% request-success objective. Build a two-window alert decision for an incident that looks small as a percentage but could quickly exhaust the monthly allowance.',
  lesson:[
    'Define the denominator|A service-level indicator measures the share of good eligible requests. The objective sets a target over a window. For a request-based 99.9% objective, the allowed bad fraction is 0.001. Ten million eligible requests would permit ten thousand bad outcomes.',
    'Normalize the rate|Burn rate divides observed bad fraction by the allowed bad fraction. A rate of one consumes budget at the target pace. With constant traffic and a fresh budget, a sustained rate of ten would exhaust a 30-day allowance in three days.',
    'Pair long and short windows|The longer window shows material cumulative impact. The short one checks whether the problem is still active. This policy pages only if both cross the threshold and the sample minimum is met. Handle missing telemetry and very low traffic separately.'
  ],
  evidence:'30-day target 99.9% successful eligible requests\nPast hour     18,000 bad out of 1,000,000\nPast 5 min     1,200 bad out of    75,000 (included in hour)\nPage when both burn rates exceed 14.4 and each has ≥10,000 requests.\nFor forecasting, assume constant traffic and a full initial budget.',
  lab:{type:'fields',goal:'Compute both burn rates and apply the policy. Forecast using the hourly rate.',fields:[
    ['One-hour burn multiplier',['18','18x','18×'],'Divide 0.018 by the allowed bad fraction 0.001.'],
    ['Five-minute burn multiplier',['16','16x','16×'],'Use 1,200 divided by 75,000, then divide by 0.001.'],
    ['Hours until a full 30-day allowance is consumed at the hourly rate',['40'],'Divide 720 hours by the hourly burn multiplier.'],
    ['Decision (page or hold)',['page'],'Compare each rate to 14.4 after checking both volumes.']
  ]},
  debrief:'Both windows exceed the threshold, so page the owner. The hourly and five-minute counts overlap and must never be added. The 40-hour estimate assumes steady traffic and no prior spend. Use actual remaining budget and projected eligible volume for an operational forecast.',
  recall:['What does a burn rate of 1 mean?','The observed bad fraction equals the allowed bad fraction for the objective.'],
  ref:['Google SRE alerting on SLOs','https://sre.google/workbook/alerting-on-slos/']
},
{
  id:'quorum-placement',title:'A quorum across three zones',topic:'Consensus',stage:4,
  brief:'A control plane depends on a five-voter etcd cluster. A network fault isolates two voters, including the old leader. Determine which side can make progress and whether a proposed sixth voter improves resilience.',
  lesson:[
    'Count voting members|A majority quorum requires floor(N / 2) + 1 votes. Any two majorities overlap. The consensus protocol uses this intersection with term and log rules to preserve committed history. Learners do not count as voting members.',
    'Expect an election|When the old leader loses contact with a majority, it cannot commit new writes alone. A connected majority can elect an eligible leader after the timeout. During election, clients can see timeouts and may need to resolve whether a pending write committed.',
    'Model failure domains|A five-voter cluster split 2, 2, 1 across zones keeps three voters after losing either larger zone. Six voters require four votes, so adding the sixth can increase quorum cost without increasing the total number of simultaneous voter losses tolerated.',
    'Choose consistency deliberately|A minority partition cannot guarantee a fresh linearizable read. An explicitly serializable local etcd read may return stale data. Keep coordination decisions on the consistency path required by the application.'
  ],
  evidence:'Zone A  voters a1 (old leader), a2\nZone B  voters b1, b2\nZone C  voter c1\nPartition: A isolated. B and C remain fully connected.\nAssume healthy disks, eligible majority members and stable connectivity after the split.',
  lab:{type:'fields',goal:'Compute the voting thresholds and identify the side that can eventually commit new writes.',fields:[
    ['Votes required with five members',['3'],'Choose the smallest integer strictly above half.'],
    ['Writable side after election (A or B+C)',['B+C','B + C','B and C','BC'],'Count the voters on each side. The old leader also needs a majority.'],
    ['Votes required after expanding to six voting members',['4'],'Three of six is exactly half.'],
    ['Simultaneous voter failures tolerated at six members',['2'],'Subtract the quorum from membership.'],
    ['Minimum total voters to tolerate three arbitrary voter losses',['7'],'Find the first size where N minus three still reaches a majority.']
  ]},
  debrief:'B and C can elect a leader together. Retain the original membership through a temporary partition and restore connectivity. Verify leader stability and committed application state before resuming dependent changes. Adding voters increases replication traffic, so benchmark write latency as well as fault tolerance.',
  recall:['Why does expanding from five to six voters leave failure tolerance unchanged?','The majority rises from three to four, so both clusters tolerate two voter losses.'],
  ref:['etcd failure modes','https://etcd.io/docs/v3.5/op-guide/failures/']
}
]);
