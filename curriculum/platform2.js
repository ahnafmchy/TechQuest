// Offline incident labs. Command excerpts and named infrastructure are fictional.
casesFor('delivery', [
{
 id:'delivery-shebang', title:'A script works only in the editor', topic:'Git attributes', stage:1,
 brief:'Windows contributors edit a Linux launch script. Running it directly inside the test image fails. Keep the Windows packaging scripts in their existing format.',
 lesson:'The first line of an executable shell script names its interpreter. With Windows line endings, a carriage return can become part of that name on Linux. Git can store normalized text and choose line endings at checkout by file pattern.',
 inspect:[['Build log','COPY scripts /tools\n/tools/start.sh: /bin/sh^M: bad interpreter'],['File survey','start.sh   executable   23 21 2f 62 69 6e 2f 73 68 0d 0a\n/bin/sh    present\n0d = CR    0a = LF'],['Checkout rules','*.cmd text eol=crlf\nNo other attributes. Script already committed with CRLF.']],
 fix:[
  ['Repository rule','*.sh text eol=lf',['* text eol=lf everywhere','A blanket replacement also changes Windows scripts.'],['*.sh -text','Disabling text handling leaves the original bytes alone.']],
  ['Existing script','Renormalize, review and commit the script with the rule',['Change executable mode','The kernel already tries to run this file.'],['Change the editor on one workstation','Other machines still receive the committed CR.']]
 ],
 verify:['Run a clean checkout directly in Linux and check .cmd bytes','Open the file in Windows','Check the script has execute permission'],
 debrief:'A clean checkout exercises both the committed content and the checkout rule. Review the normalization diff separately so real code changes stay visible.',
 recall:['What byte can break a Linux script’s interpreter line after Windows editing?','A carriage return just before the newline.'],
 ref:['Git attributes','https://git-scm.com/docs/gitattributes']
},
{
 id:'delivery-worktree',title:'An urgent patch during a refactor',topic:'Git worktrees',stage:1,
 brief:'Prepare an editable hotfix from what the kiosk actually runs. Keep the current editor, staged changes and untracked fixture exactly where they are.',
 lesson:'A linked worktree has its own working files, HEAD and index. It shares commits and local branch names with the original repository. A new branch can start at a named tag or commit.',
 inspect:[['Deployment receipt','kiosk 4.8.0\ncommit 6a1be87\nunreleased main 4d221fe'],['Current folder','desk/  branch feature/layout\nM  layout.css\n?? sample.png\n../patch does not exist'],['Local tags','v4.8.0  6a1be87\nv4.8.1-rc  4d221fe\nNo branch named fix/kiosk']],
 fix:[
  ['Branch point','v4.8.0',['v4.8.1-rc','This introduces unreleased changes to the reproduction.'],['feature/layout','The feature branch has already diverged from the kiosk.']],
  ['Apply the selected base','git worktree add -b fix/kiosk ../patch BASE',['git switch -c fix/kiosk BASE','Switching reuses the active directory and index.'],['git worktree add --detach ../patch BASE','The patch needs a named branch for handoff. Detached commits lack that branch.']]
 ],
 verify:['Check patch HEAD and branch, then compare both worktree statuses','List the tags again','Check the remote main branch'],
 debrief:'The extra folder lets you test the shipped revision independently. Remove it through Git after the patch is safely recorded and the folder is clean.',
 recall:['What stays separate between linked worktrees?','Each has its own HEAD, index and working directory.'],
 ref:['Git worktree','https://git-scm.com/docs/git-worktree']
},
{
 id:'delivery-preview-dns',title:'The preview cannot reach inventory',topic:'Compose networks',stage:1,
 brief:'The host browser can list inventory. The preview container in the same Compose project gets connection refused. Repair its URL without publishing another port.',
 lesson:'Inside a container, localhost normally refers to that container. Services on a shared Compose network can resolve each other by service name. A host port mapping has a host side and a container side.',
 inspect:[['Compose extract','inventory:\n  ports: ["127.0.0.1:8070:7000"]\npreview:\n  environment: [API=http://localhost:8070]'],['Service logs','inventory: HTTP listening on 0.0.0.0:7000\nGET /items 200 from host\npreview: connect 127.0.0.1:8070 refused'],['Network inventory','project_default  inventory=172.22.0.7  preview=172.22.0.4\nNo static IP reservations. Services recreated daily.']],
 fix:[
  ['API hostname','inventory',['localhost','The preview does not serve inventory locally.'],['172.22.0.7','A recreation can allocate a different address.']],
  ['API port','7000',['8070','This port belongs to the host mapping.'],['80','HTTP can listen on a different port. Nothing here listens on 80.']]
 ],
 verify:['Recreate inventory and fetch /items from preview','Open the host browser on 8070','Resolve the preview service name'],
 debrief:'The internal URL survives a change of container address. Existing connections can still break during replacement, so clients must reconnect and resolve again.',
 recall:['Which side of a Compose port mapping do peers normally use?','The container port on the shared network.'],
 ref:['Compose networking','https://docs.docker.com/compose/how-tos/networking/']
},
{
 id:'delivery-lockfile',title:'Clean installs disagree with a laptop',topic:'npm CI',stage:1,
 brief:'A developer has the approved parser update locally. The release build must use reviewed dependency versions and fail on future drift.',
 lesson:'The manifest declares requested versions. A lockfile records the resolved dependency tree. npm ci checks agreement, removes an existing node_modules directory and installs without rewriting the lock.',
 inspect:[['CI transcript','node 22 · npm 11\nnpm ci → EUSAGE\nInvalid: lock file’s parser@2.3.1 does not satisfy parser@2.4.0'],['Reviewed request','package.json: "parser": "2.4.0"\nUpdate approved for escaped tabs. Do not upgrade other packages.'],['Workstation','npm install completed\npackage-lock.json modified, uncommitted\nnode_modules/parser version 2.4.0']],
 fix:[
  ['Source change','Review and commit the matching lockfile diff',['Restore parser 2.3.1 in the manifest','The older parser still corrupts escaped tabs.'],['Commit node_modules','Installed files can depend on platform and do not reconcile the lock.']],
  ['Build install','npm ci',['npm install and accept changes','A future mismatch could rewrite dependencies during the release.'],['npm update','Allowed ranges can advance beyond reviewed versions.']]
 ],
 verify:['Build a fresh clone, test escaped tabs, then reject a drifted fixture','Check the developer’s installed version','Count lines in the lockfile'],
 debrief:'A reviewed lockfile and a clean install make dependency changes visible. Keep the installer version and tree-shaping options consistent between author and runner.',
 recall:['What happens when npm ci sees incompatible manifest and lock versions?','The install fails without updating the lockfile.'],
 ref:['npm ci','https://docs.npmjs.com/cli/v11/commands/npm-ci/']
}
]);

casesFor('delivery', [
{
 id:'delivery-context',title:'Shared fonts missing from a build',topic:'Docker context',stage:2,
 brief:'A portal now uses fonts from a sibling folder. Fix the build from the repository root and keep 2 GiB of test captures outside the build context.',
 lesson:'The final positional argument to docker build selects the context. Source paths in ordinary COPY instructions start there, regardless of where the Dockerfile lives. A root .dockerignore can filter that context before transfer.',
 inspect:[['Tree','portal/Dockerfile\nportal/src/\nshared/fonts/\ncaptures/\nNo ignore files'],['Build invocation','docker build -f portal/Dockerfile portal\nCOPY shared/fonts/ /fonts/ → not found'],['Other instruction','COPY portal/src/ /app/\nBoth source paths are relative to the repository root.']],
 fix:[
  ['Final build argument','.',['portal','The context excludes shared and lacks a nested portal folder.'],['shared','The source tree for the application disappears.']],
  ['Filter','Repository .dockerignore with captures/',['portal/.dockerignore with captures/','That directory no longer defines the build context.'],['Repository .gitignore with captures/','Git tracking rules do not filter a local Docker context.']]
 ],
 verify:['Build from scratch, load a font and check context transfer size','Check the size of the final image alone','List font files on the host'],
 debrief:'A wider context makes shared inputs available. Filtering the root keeps unrelated files off the builder even if no layer would have copied them.',
 recall:['What determines the base directory of a local Dockerfile COPY source?','The build context root.'],
 ref:['Docker build context','https://docs.docker.com/build/concepts/context/']
},
{
 id:'delivery-bisect',title:'A report broke between two releases',topic:'Git bisect',stage:2,
 brief:'Find the first revision that loses an invoice line. Several older revisions cannot build on this runner. Do not label a build failure as a report regression.',
 lesson:'Git bisect repeatedly narrows a known good and bad range. For git bisect run, exit 0 means good, 125 means untestable, and 1 through 127 except 125 indicate bad. Skipped commits next to a boundary can leave several candidates.',
 inspect:[['Release test','tag r16 → 12 lines, correct\ntag r20 → 11 lines, wrong\nLinear history. Report stays broken after regression.'],['Test helper','compile exits 2 if toolchain unavailable\ncompare-report exits 0 equal, 1 mismatch\nBoth tools held outside worktree'],['Old image','A compatible build image is available for boundary checks. Each run starts without old output.']],
 fix:[
  ['Range','git bisect start r20 r16',['git bisect start r16 r20','The positional order is bad first, then good.'],['git bisect start r20 r19','No evidence yet that r19 was good.']],
  ['Wrapper on compile failure','exit 125',['exit 2','Git would count a missing toolchain as a bad invoice.'],['exit 0','An untested revision could become the good boundary.']]
 ],
 verify:['Rebuild the candidate and parent with compatible tools and compare reports','Check the bad tag once','Pick the earliest skipped revision'],
 debrief:'Only report a single first bad commit when the boundary is confirmed. Save the bisect log and run git bisect reset to leave the session.',
 recall:['Which bisect run exit code marks an untestable revision?','125.'],
 ref:['Git bisect','https://git-scm.com/docs/git-bisect']
},
{
 id:'delivery-matrix',title:'Two support cells are missing',topic:'CI matrix',stage:2,
 brief:'Rebuild nightly compatibility testing for a desktop client. The team wants a result for every supported pair even if the first job fails.',
 lesson:'A matrix runs combinations of axis values. Exclusions match the fields you provide, so a partial exclusion can remove several jobs. Fail-fast determines whether one failure can cancel siblings. It does not decide whether a failure counts.',
 inspect:[['Support sheet','OS = Windows, Linux, macOS\nPython = 3.11, 3.12\nOnly macOS + 3.11 is unsupported.'],['Current strategy','exclude: [{os: macOS}]\nfail-fast: true\ncontinue-on-error: false'],['Run log','Windows 3.11 failed\nLinux 3.12 cancelled\nNo macOS jobs created. Required failures must block release.']],
 fix:[
  ['Matrix exclusion','{os: macOS, python: "3.11"}',['{python: "3.11"}','Windows and Linux still need 3.11 coverage.'],['No exclusions','An unsupported pair now gates the release.']],
  ['Failure handling','fail-fast false, continue-on-error false',['fail-fast false, continue-on-error true','The required failure could leave a green workflow.'],['fail-fast true, continue-on-error false','The first failure can cancel diagnostic runs.']]
 ],
 verify:['Seed one failure and require five results with a failed gate','Check only the number of passing jobs','Run macOS alone with no failure'],
 debrief:'Five supported pairs produce five results. Running the remaining jobs costs time but shows whether a defect spans platforms.',
 recall:['Does turning off matrix fail-fast make a failed job acceptable?','No. It lets sibling jobs finish. Failure tolerance is a separate decision.'],
 ref:['GitHub Actions matrices','https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/run-job-variations']
},
{
 id:'delivery-config-revision',title:'The same image uses two tax tables',topic:'Kubernetes configuration',stage:2,
 brief:'Pods created before lunch quote different totals. Release the approved table without changing the image. A rollback must restore the exact previous mapping.',
 lesson:'ConfigMap values injected into environment variables are read when a container starts. A Deployment revision records the Pod template, including referenced names. It cannot recreate overwritten content behind the same name.',
 inspect:[['Pod comparison','image calc:18 on both\npod-a started 09:10 RATE_SET=west-3\npod-b started 13:20 RATE_SET=west-4'],['Change record','12:30 ConfigMap rates edited in place\nwest-4 approved. Archived west-3 available.'],['Deployment','envFrom: configMapRef: name: rates\nReplicas: 4. No file watcher.']],
 fix:[
  ['Configuration history','Keep separate immutable rates-v3 and rates-v4 maps',['Keep editing rates in place','The previous mapping disappears from the live name.'],['Add a label to rates','Labels do not update process environments or retain old data.']],
  ['Rollout plan','Record a v3 template baseline, then reference v4 in a new revision',['Restart against rates once','A restart aligns today’s values but rollback still reads the mutable name.'],['Scale up two replicas','Existing containers retain their original environments.']]
 ],
 verify:['Compare a fixed basket on every replica, then rehearse undo to v3','Check whether the image changed','Read only the newest ConfigMap'],
 debrief:'A distinct name binds the revision to the intended configuration. Retain referenced maps until rollback and retention windows expire.',
 recall:['When does a running process pick up a ConfigMap change injected through envFrom?','It needs a new container started against the updated configuration.'],
 ref:['Kubernetes ConfigMaps','https://kubernetes.io/docs/concepts/configuration/configmap/']
},
{
 id:'delivery-image-index',title:'The field laptop gets an exec error',topic:'Container platforms',stage:2,
 brief:'Publish one release reference for Linux workstations and ARM laptops. The Go utility is pure Go and the build host can cross-compile. Target machines have no emulation.',
 lesson:'A multi-platform image index maps a tag to platform-specific images. The builder can run on one architecture and emit binaries for another. The manifest and executable must agree.',
 inspect:[['Platform report','Workstation linux/amd64 passes\nLaptop linux/arm64: exec format error\nImage index lists both platforms.'],['Build fragment','FROM --platform=$BUILDPLATFORM golang AS build\nARG TARGETOS TARGETARCH\nRUN GOOS=linux GOARCH=amd64 go build -o /tool ./cmd'],['Binary inspection','amd64 image: ELF x86-64\narm64 image: ELF x86-64\nFinal stage copies only /tool.']],
 fix:[
  ['Compiler target','GOOS=$TARGETOS GOARCH=$TARGETARCH',['GOOS=$BUILDOS GOARCH=$BUILDARCH','Both binaries still follow the builder.'],['GOOS=linux GOARCH=arm64','Native workstation execution now fails.']],
  ['Publication','One index referencing both rebuilt target images',['Push each image separately to the same simple tag','The last single-image push replaces the other tag target.'],['Point both index entries at one binary image','A second platform label does not translate machine code.']]
 ],
 verify:['Pull the release on each native target and run the same fixture','Check both names in the index','Run the compiler on the builder'],
 debrief:'The index handles selection. A native smoke test checks the executable itself and any target-specific runtime dependencies.',
 recall:['Which BuildKit architecture argument describes the requested output?','TARGETARCH. BUILDARCH describes where the builder runs.'],
 ref:['Docker multi-platform builds','https://docs.docker.com/build/building/multi-platform/']
}
]);

casesFor('delivery', [
{
 id:'delivery-mount',title:'The image passes until the demo starts',topic:'Bind mounts',stage:3,
 brief:'Designers edit a theme on the host while a Linux container previews it. Preserve the bundled application and prevent the preview from changing host files.',
 lesson:'A bind mount at a nonempty container path hides image content under that path until the container is recreated without the mount. Host files and container paths can have different layouts. Scope the destination to the smallest replaceable subtree.',
 inspect:[['Image inventory','/srv/public/index.html\n/srv/public/vendor/view.js\n/srv/public/theme/main.css'],['Compose override','volumes: ["./design:/srv/public"]\nHost design/ contains only main.css.'],['HTTP comparison','base: /index.html 200\noverride: /index.html 404, /main.css 200\nCSS is requested at /theme/main.css.']],
 fix:[
  ['Bind ./design at','/srv/public/theme',['/srv/public','The host folder hides vendor files and index.html.'],['/srv/public/theme/main.css','The source is a directory. This path names a file.']],
  ['Mount mode and activation','Read-only, recreate preview',['Read-only, restart existing container','A restart keeps the old mount definition.'],['Read-write, recreate preview','The preview could now modify the designer’s files.']]
 ],
 verify:['Edit host CSS, fetch all three resources and check mount is read-only','Inspect files in a container without the override','Fetch /main.css from the old instance'],
 debrief:'The theme is intentionally replaced while application assets remain part of the image. A read-only bind still reflects host edits.',
 recall:['What happens to image files under a bind mount?','They are hidden by the mounted content for that container.'],
 ref:['Docker bind mounts','https://docs.docker.com/engine/storage/bind-mounts/']
},
{
 id:'delivery-compose-gate',title:'First boot creates an empty dashboard',topic:'Compose dependencies',stage:3,
 brief:'A dashboard caches its schema at startup. On a clean database the service must wait for a successful one-time migration. A failed migration must keep the dashboard offline.',
 lesson:'Compose can order container creation, wait for a dependency’s health check or require a dependency to finish successfully. The right condition depends on whether the dependency should stay running or exit after completing its work.',
 inspect:[['Cold start trace','00 db running\n01 migrate: connection refused, exit 1\n03 dashboard: schema missing\n11 db accepts queries'],['Services','db: long-lived, health check runs SELECT 1\nmigrate: exits 0 only after schema validation\ndashboard: no schema refresh'],['Current dependencies','migrate → db: service_started\ndashboard → migrate: service_started\nSuccessful migration takes 3–90 s.']],
 fix:[
  ['migrate waits for db','service_healthy',['service_started','A database process can exist before it accepts queries.'],['service_completed_successfully','The database is expected to run continuously.']],
  ['dashboard waits for migrate','service_completed_successfully',['service_started','Starting the job gives no assurance about its outcome.'],['service_healthy','The one-time job has no health check and normally exits.']]
 ],
 verify:['Cold-start once with slow DB and once with migration exit 1','Check creation timestamps only','Refresh a dashboard backed by an old database'],
 debrief:'Successful completion gates the first schema read. Startup ordering does not handle an outage later in the day. Runtime reconnect behavior still needs a separate test.',
 recall:['Which Compose dependency condition suits a prerequisite that exits after success?','service_completed_successfully.'],
 ref:['Compose startup order','https://docs.docker.com/compose/how-tos/startup-order/']
},
{
 id:'delivery-scratch',title:'A report worker gets evicted mid-export',topic:'Kubernetes storage',stage:3,
 brief:'Fit a single-container export Pod on an existing node. Reserve the measured peak plus 25% for all local ephemeral storage. Use that exact amount as the request and Pod’s effective ceiling.',
 lesson:'On this cluster, disk-backed emptyDir, writable container layers and container logs all count toward local ephemeral storage. A volume sizeLimit covers just that volume. The scheduler compares requests with available allocatable capacity.',
 inspect:[['Profiler at peak','emptyDir 6 Gi\nwritable layer 1 Gi\ncontainer logs 1 Gi\nPeaks occur together.'],['Node ledger','Unused requested capacity\nnode-a 9 Gi    node-b 11 Gi\nSame CPU and RAM. No other constraints.'],['Eviction record','ephemeral-storage limit 7Gi exceeded\nemptyDir sizeLimit 6Gi\nCluster accounts local storage.']],
 fix:[
  ['ephemeral-storage request and limit','10Gi',['7.5Gi','This adds headroom only to the volume and falls below observed total use.'],['8Gi','This fits the trace but leaves no requested headroom.']],
  ['Scratch cap and eligible node','7.5Gi, node-b',['7.5Gi, node-a','The scheduler must fit the entire 10 Gi request.'],['6Gi, node-b','The scratch directory itself has no margin for a larger run.']]
 ],
 verify:['Replay with 25% growth in each component and inspect usage and events','Check only node free memory','Count completed exports from yesterday'],
 debrief:'The worker needs 10 Gi in total and 7.5 Gi for scratch. Storage enforcement and eviction can lag usage, so monitor growth before it crosses those levels.',
 recall:['Which three local storage consumers can contribute to Pod ephemeral usage?','Disk-backed emptyDir, writable container layers and container logs.'],
 ref:['Kubernetes resource management','https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/']
},
{
 id:'delivery-reserved-pool',title:'The renderer lands on office nodes',topic:'Kubernetes placement',stage:3,
 brief:'Place new rendering Pods only in the dedicated render pool. Keep the analytics reservation intact and allow no exception for nodes marked under repair.',
 lesson:'Taints repel Pods without matching tolerations. A toleration removes that particular barrier but does not attract a Pod. A required node selector can narrow placement to nodes with matching labels.',
 inspect:[['Labels','n1 pool=office\nn2 pool=render\nn3 pool=render\nn4 pool=analytics'],['NoSchedule taints','n1 none\nn2 dedicated=render\nn3 dedicated=render, repair=true\nn4 dedicated=analytics'],['Render template','tolerations: []\nnodeSelector: {}\nAll nodes have sufficient requested resources.']],
 fix:[
  ['Required selector','pool: render',['No selector','The office node is still eligible.'],['dedicated: render','The node inventory has pool labels. A taint does not add a label.']],
  ['NoSchedule toleration','dedicated Equal render',['Exists with no key','This also tolerates the repair taint.'],['repair Equal true','Neither render node accepts this Pod without the dedicated toleration.']]
 ],
 verify:['Observe n2 placement, then simulate n2 unavailable and require Pending','Confirm a Pod runs on any node','Compare free CPU on n1 and n2'],
 debrief:'n2 meets both constraints. The negative test proves the scheduler will wait when the only safe node disappears, which trades availability for the placement requirement.',
 recall:['Can a toleration force placement onto a node pool?','No. Pair it with required labels or node affinity.'],
 ref:['Kubernetes taints and tolerations','https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/']
},
{
 id:'delivery-drain',title:'Maintenance stalls at the second node',topic:'Disruption budgets',stage:3,
 brief:'A four-replica service needs three ready instances during voluntary maintenance. Drain one healthy node at a time. Preserve that floor even when a replica is already unhealthy.',
 lesson:'A PodDisruptionBudget constrains voluntary evictions that use the eviction API. Compare current healthy replicas with desired healthy replicas before requesting another eviction. A replacement may exist without being ready.',
 inspect:[['Drain message','Cannot evict pod as it would violate the disruption budget.\nAll Pods match app=maps.'],['Status','replicas 4\nready 3\nmaps-7 Pending: insufficient memory on remaining nodes'],['Maintenance plan','Minimum three ready.\nSpare node available but cordoned after tests.\nPDB currently minAvailable: 3.']],
 fix:[
  ['Budget','Keep minAvailable: 3',['Set maxUnavailable: 2','Four desired minus two allows only two healthy.'],['Set minAvailable: 4','Even full health leaves no room for the next eviction.']],
  ['Next step','Validate and enable spare, wait for fourth ready and allowance 1',['Directly delete a healthy Pod','Deletion bypasses the eviction protection and cuts ready count to two.'],['Keep retrying the drain','No place exists for the pending replacement.']]
 ],
 verify:['Evict one via the API and trace ready count until allowance recovers','Check whether four Pod objects exist','Confirm the spare accepts SSH'],
 debrief:'The budget protects the service while spare capacity lets the operation progress. A hardware failure can still break the floor independently of this budget.',
 recall:['How many healthy voluntary evictions fit with three healthy and minAvailable three?','Zero until another Pod becomes healthy.'],
 ref:['Kubernetes disruption budgets','https://kubernetes.io/docs/tasks/run-application/configure-pdb/']
},
{
 id:'delivery-backport',title:'A backport drops a rounding rule',topic:'Git conflict resolution',stage:3,
 brief:'Backport only a negative-value fix to a maintenance branch. Preserve its published half-up rounding and its log of the original amount. A cherry-pick has stopped on a conflict.',
 lesson:'During a conflicted cherry-pick, HEAD is the branch receiving the change. The incoming patch can include assumptions from a newer codebase. Recover intent by comparing the incoming revision with its parent and checking the target contract.',
 inspect:[['Original patch','parent: return bankers(raw)\nchange: return bankers(max(0, raw))'],['Maintenance code','audit(raw)\nreturn half_up(raw)\nInputs are exact decimal values.'],['Repository state','On branch maintenance\nCHERRY_PICK_HEAD set\nboth modified: totals.py\nOnly totals.py conflicts.']],
 fix:[
  ['Resolved body','audit(raw) then return half_up(max(0, raw))',['audit(raw) then return bankers(max(0, raw))','Half-even turns 2.5 into 2 instead of the promised 3.'],['Clamp raw before audit and half_up','A negative input would be logged as zero.']],
  ['Complete operation','git add totals.py then git cherry-pick --continue',['git cherry-pick --skip','Skipping omits the only requested patch.'],['git merge --continue','This repository is waiting for the cherry-pick sequencer.']]
 ],
 verify:['Check inputs -2 and 2.5, audit values and one new branch commit','Check a positive whole amount','Confirm the conflict markers disappeared'],
 debrief:'The tests distinguish the clamp, rounding mode and audit contract. Include the original commit reference and conflict decision in the maintenance handoff.',
 recall:['Why compare an incoming commit with its parent during a backport?','The difference isolates what changed from unrelated assumptions in that branch.'],
 ref:['Git cherry-pick','https://git-scm.com/docs/git-cherry-pick']
}
]);

casesFor('delivery', [
{
 id:'delivery-shards',title:'Four green shards produce twelve tests',topic:'Workflow artifacts',stage:4,
 brief:'Assemble auditable test evidence for Windows and Linux, split into two shards per OS. A rerun must never hide a missing result behind a duplicate.',
 lesson:'Parallel jobs run on independent filesystems. Separate uploaded artifacts can contain files with identical paths. A collector that flattens all directories can overwrite evidence, even when every upload succeeded.',
 inspect:[['Job manifest','run 72 attempt 3, all jobs rerun\nwin/a=12 win/b=12 linux/a=12 linux/b=12\nTest IDs repeat across operating systems.'],['Upload receipts','Four unique artifact names for attempt 3.\nEach contains results/junit.xml.\nAttempt 2 is also retained.'],['Collector trace','download every artifact into one folder, overwrite on collision\nread results/junit.xml → 12 passed']],
 fix:[
  ['Download layout','Scope to run and attempt, one directory per OS and shard',['Merge all attempt 3 directories','All four archives still contain the same relative path.'],['Take newest report per OS','This discards one shard on each platform.']],
  ['Completeness gate','Require exact four identities once each, 12 distinct tests per cell',['Accept any 48 passing rows','A duplicated shard could mask an absent one.'],['Deduplicate globally by test ID','Cross-platform coverage disappears because names repeat.']],
  ['Handoff','Publish per-cell results and their combined decision',['Publish the final file only','A reviewer cannot reproduce which shard passed.'],['Collect only successful jobs','Failure evidence is lost when it matters most.']]
 ],
 verify:['Replace linux/b with a second win/b and require a failed gate','Repeat a successful 48-row build','Confirm the archive upload step ran'],
 debrief:'Check provenance before counting results. A complete run has 48 platform-specific observations. The substitution test preserves the row count while exposing a broken evidence chain.',
 recall:['What can a matching total hide in a matrix build?','One shard can be duplicated while another is absent. Check the expected identities.'],
 ref:['GitHub workflow artifacts','https://docs.github.com/en/actions/how-tos/writing-workflows/choosing-what-your-workflow-does/storing-and-sharing-data-from-a-workflow']
},
{
 id:'delivery-spread',title:'A rollout fills only two zones',topic:'Topology spread',stage:4,
 brief:'Place six new gateway replicas across three named zones. During rollout, old replicas must not count toward the new revision’s balance. Wait for missing zones when another placement would violate a skew of one.',
 lesson:'A hard spread constraint compares the incoming count in a domain against the minimum matching count. With fewer eligible domains than minDomains, that minimum becomes zero. Only Pods matching the constraint selector contribute.',
 inspect:[['New gateway counts','A=1  B=1  C=0\nOnly A and B currently have eligible nodes.\nC returns after maintenance.'],['Old revision counts','A=1  B=1  C=4\nBoth revisions app=gateway. New Pods also have release=r9.'],['Template draft','topologyKey: topology.kubernetes.io/zone\nmaxSkew: 1\nEligible nodes have room for all Pods.']],
 fix:[
  ['Matching labels','app=gateway, release=r9',['app=gateway','Old replicas bias the new distribution.'],['release=r8','Incoming r9 Pods do not count toward this selector.']],
  ['Domain rule','minDomains: 3, DoNotSchedule',['minDomains: 2, DoNotSchedule','With two eligible domains the current minimum becomes one, allowing a second Pod.'],['ScheduleAnyway, omit minDomains','A preference allows placement despite the imbalance.']],
  ['Third new Pod now','Pending',['A','Two minus the effective minimum zero exceeds one.'],['B','A tie between eligible nodes does not restore the missing domain.']]
 ],
 verify:['Restore C, observe the next placement there and final counts 2/2/2','Compare old and new counts combined','Confirm one Pod is ready in A'],
 debrief:'The hard constraint intentionally delays progress. When C returns, placing there satisfies the constraint and lets the revision converge evenly.',
 recall:['What minimum is used below minDomains for a hard spread constraint?','Zero, even if every currently eligible domain has matching Pods.'],
 ref:['Kubernetes topology spread','https://kubernetes.io/docs/concepts/scheduling-eviction/topology-spread-constraints/']
},
{
 id:'delivery-scheduled',title:'Warehouse summaries collide at midnight',topic:'Kubernetes CronJobs',stage:4,
 brief:'Run one summary at 00:10 UTC daily. Never replace a still-running report. Skip starts more than 15 minutes late and tolerate a duplicate trigger without publishing two daily files.',
 lesson:'CronJob scheduling is approximate. The concurrency policy applies to Jobs of the same CronJob. A starting deadline controls how late a missed start can be scheduled, independently of how long the resulting Job runs.',
 inspect:[['Old spec','schedule: "10 0 * * *"\ntimeZone omitted\nconcurrencyPolicy: Allow\nController timezone can vary.'],['Drill','Day 1 run still active at next 00:10.\nAlternate drill: scheduler returns at 00:31 after missed start.'],['Publisher','Storage supports atomic create-if-absent.\nEach start has intended business date and unique Pod ID.\nSeveral Pods may retry the same work.']],
 fix:[
  ['Schedule guard','Etc/UTC, Forbid',['Etc/UTC, Replace','A new tick would stop an active report.'],['Controller local time, Forbid','Midnight shifts when the controller timezone changes.']],
  ['Late start policy','startingDeadlineSeconds: 900',['activeDeadlineSeconds: 900','This limits execution time and can interrupt a valid long report.'],['startingDeadlineSeconds: 15','This allows seconds where minutes were intended.']],
  ['Atomic publication key','Warehouse and intended date',['Pod UID','Every retry can publish another file.'],['Warehouse and current completion date','A slow prior run might claim the next day’s slot.']]
 ],
 verify:['Simulate overlap, 21-minute outage and duplicate starts for one date','Run two different dates sequentially','Check the controller clock once'],
 debrief:'A missed tick can still be eligible after the old run ends if within the deadline. The atomic date key guards publication independently of scheduler timing.',
 recall:['Does Forbid guarantee one published output per business day?','No. It controls overlap within a CronJob. Publication still needs a stable key and atomic guard.'],
 ref:['Kubernetes CronJobs','https://kubernetes.io/docs/concepts/workloads/controllers/cron-jobs/']
},
{
 id:'delivery-indexed',title:'One bad tile restarts the whole atlas',topic:'Indexed Jobs',stage:4,
 brief:'Split a 12-tile map build into independently retryable work. Allow two retries per failing tile. Process all healthy tiles even if one fails permanently. Four renderers fit in memory.',
 lesson:'An Indexed Kubernetes Job assigns a completion index from zero through completions minus one. Per-index backoff isolates retry counts. More than one Pod can attempt an index, so output publication still needs a collision rule.',
 inspect:[['Render contract','Tile names 01 through 12.\nOutput directory unique per atlas revision.\nA retry must not replace a completed file.'],['Cluster capabilities','Indexed Jobs with backoffLimitPerIndex supported.\nMemory 16 Gi available, each renderer requests 4 Gi.'],['Fault injection','Tile 04 fails once.\nTile 09 always fails.\nA partial atlas must stay unpublished.']],
 fix:[
  ['Indexed spec','completions 12, parallelism 4, restartPolicy Never',['completions 11, parallelism 4, Never','The last zero-based index would be ten.'],['completions 12, parallelism 12, Never','This asks for 48 Gi of concurrent work, exceeding the plan.']],
  ['Retry policy','backoffLimitPerIndex 2, no failed-index cutoff',['backoffLimit 2 for the whole Job','Tile failures spend a shared retry budget.'],['backoffLimitPerIndex 2, maxFailedIndexes 0','The first terminal tile failure stops remaining work.']],
  ['File ownership','Create once by padded index + 1 within revision',['Use the raw zero-based index','Tile 00 appears and 12 disappears.'],['Name by Pod UID','Duplicate attempts produce multiple files for one tile.']]
 ],
 verify:['Require 11 valid outputs, failed index 8 and a blocked atlas release','Check for four running Pods','Verify the count of Pod attempts alone'],
 debrief:'Tile 04 recovers. Index 8 exhausts its retries. The Job can finish failed with useful completed tiles available for a separate repair workflow.',
 recall:['What tile ID matches completion index 8 when tile IDs start at 01?','09. Indexing starts at zero.'],
 ref:['Kubernetes Jobs','https://kubernetes.io/docs/concepts/workloads/controllers/job/']
},
{
 id:'delivery-cache-branches',title:'Build speed depends on who finished last',topic:'BuildKit cache exports',stage:4,
 brief:'Two branch builds on disposable runners alternate between nine minutes and 40 seconds. Retain each branch’s intermediate build results and let new branches benefit from main. Keep release images separate.',
 lesson:'External cache exports let a fresh builder import prior work. Reusing one cache destination for different exports can overwrite records. The min mode focuses on final image layers, while max includes intermediate stages.',
 inspect:[['Runner trace','09:00 main exports registry cache:shared\n09:01 ui exports registry cache:shared\n09:03 fresh main misses compile stage'],['Build shape','compile stage 8m, runtime stage 40s\nOnly /app/bin is copied into runtime.\nCurrent export mode=min.'],['Constraints','Registry cache backend available.\nOne writer per branch, branches can overlap.\nBuild context and compiler unchanged on main.']],
 fix:[
  ['Export location','Dedicated cache ref per branch',['One shared cache ref, mode max','Concurrent branch histories still overwrite one another.'],['Use the branch release image ref for cache too','A registry cache export must have its own destination.']],
  ['Fresh runner imports','Available branch cache plus main cache',['Branch cache only','A new branch starts with no prior export.'],['Main cache only','Branch-specific changes never benefit from earlier runs.']],
  ['Registry export mode','max',['min','Intermediate compiler layers can be omitted.'],['No external export','The disposable runner loses its local cache.']]
 ],
 verify:['Interleave branches, rebuild unchanged main and compare output against a cold build','Check registry storage use alone','Repeat twice on one persistent runner'],
 debrief:'Max mode spends registry space to reuse expensive stages. Track cache retention separately from the release policy and measure cold-build equivalence.',
 recall:['Why separate external BuildKit cache destinations by branch?','An export can replace the records at its destination. Separate refs retain distinct histories.'],
 ref:['Docker cache backends','https://docs.docker.com/build/cache/backends/']
}
]);

casesFor('cloud', [
{
 id:'cloud-marker',title:'The handbook vanished after cleanup',topic:'S3 versioning',stage:1,
 brief:'Restore the previous public handbook at its original key in a versioned training bucket. Keep all content versions and avoid creating a new copy.',
 lesson:'In an S3 bucket with versioning enabled, a simple delete can place a delete marker at the front of the history. Reads without a version ID then look like a missing object. Version-specific removal acts only on the selected entry.',
 inspect:[['Read result','GET docs/guide.pdf → 404\nx-amz-delete-marker: true'],['History, newest first','m8  marker    10:05 current\nv7  820 KiB   09:40 approved\nv6  812 KiB   08:00 old'],['Release log','Cleanup at 10:05 omitted version ID.\nNo writes since. Versioning enabled.']],
 fix:[
  ['History operation','Remove a specific marker',['Repeat a simple delete','Another marker can hide the handbook.'],['Upload v7 as a new object','This creates another content version despite the recovery constraint.']],
  ['Version ID to remove','m8',['v7','This permanently removes the approved version.'],['v6','This loses retained history and leaves the marker in front.']]
 ],
 verify:['Read the unversioned key, identify v7 and confirm v6 remains','Read v7 by version ID alone','Check the versioning switch'],
 debrief:'Removing the current marker exposes the previous entry. Inspect the full order first because another marker or an unapproved version could sit underneath.',
 recall:['What can make a normal S3 GET return 404 while old versions remain?','A current delete marker.'],
 ref:['Amazon S3 delete markers','https://docs.aws.amazon.com/AmazonS3/latest/userguide/ManagingDelMarkers.html']
},
{
 id:'cloud-owner',title:'The inventory report drops a lab',topic:'Azure tags',stage:1,
 brief:'Restore the owner field used by a weekly inventory export. Do not overwrite existing project codes or a separately approved owner.',
 lesson:'Resource groups organize Azure resources. Tags on a group are independent from tags on its members. Merging selected keys lets a change preserve unrelated values, while replacing the tag collection can discard them.',
 inspect:[['Group','rg-labs   Owner=Training\nNo automatic inheritance policy.'],['Tag-capable resources','vm-a   Project=Atlas\nvm-b   Project=Atlas, Owner=Media\nnic-a  Project=Atlas'],['Export contract','Read Owner directly from each resource.\nUse group owner where missing. Approved exception: vm-b.']],
 fix:[
  ['Scope','vm-a and nic-a',['rg-labs only','The export reads individual resources.'],['All three resources','Assigning the same owner to vm-b erases an approved exception.']],
  ['Update operation','Merge Owner=Training',['Replace all tags with Owner=Training','The Project code would disappear.'],['Merge Owner=Atlas','Atlas is the project name, not its owner.']]
 ],
 verify:['Export all three rows and compare both Owner and Project','Read the group’s tags','Count any resources with at least one tag'],
 debrief:'Two missing fields are filled and the Media exception survives. A one-time repair does not cover new resources. Add a creation-time check for future inventory.',
 recall:['Do Azure group tags automatically appear on resources in that group?','No. Apply them directly or configure an appropriate inheritance policy.'],
 ref:['Azure resource tags','https://learn.microsoft.com/en-us/azure/azure-resource-manager/management/tag-resources']
},
{
 id:'cloud-vars',title:'A preview keeps requesting nine workers',topic:'Terraform inputs',stage:1,
 brief:'The test environment needs four workers from its checked-in variable file. Fix the launcher so future changes to that file also take effect. Keep the shared module default.',
 lesson:'Terraform can receive values from defaults, environment variables, variable files and command-line arguments. For this local CLI run a direct command-line assignment takes precedence over an automatically loaded terraform.tfvars, which in turn overrides the environment.',
 inspect:[['Module','variable "workers" { default = 2 }\ncount = var.workers'],['Directory','terraform.tfvars: workers = 4\nNo auto.tfvars files.\nTF_VAR_workers=3'],['Launcher','terraform plan -var="workers=9" -out=preview\nSaved plan requests 9 workers.']],
 fix:[
  ['Remove the override','Drop -var="workers=9" from launcher',['Set the module default to 4','The command line still wins and the shared default changes.'],['Unset TF_VAR_workers','The explicit value of nine still wins.']],
  ['Review artifact','Generate a new plan from the test directory',['Reuse preview','A saved plan preserves the old decision.'],['Hardcode -var="workers=4"','The launcher would still ignore the next file change.']]
 ],
 verify:['Plan with file values 4 then 5 in a copy and compare counts','Read the module default','Confirm TF_VAR_workers exists'],
 debrief:'Changing a lower-priority source leaves the symptom intact. A two-value test shows the intended source controls the result.',
 recall:['Which wins in a local Terraform CLI run, -var or terraform.tfvars?','An explicit -var argument takes precedence.'],
 ref:['Terraform variable precedence','https://developer.hashicorp.com/terraform/language/values/variables']
},
{
 id:'cloud-subnet',title:'Room for the training fleet',topic:'AWS subnet sizing',stage:1,
 brief:'Choose the smallest standard AWS IPv4 subnet that can hold the lab and its expansion. Record the number of spare addresses after expansion. No customer-owned address ranges are in use.',
 lesson:'A prefix of length p leaves 32 minus p host bits and 2 to that power total addresses. In this AWS subnet the first four and last IPv4 addresses are reserved. Count required addresses, since a device can use more than one.',
 inspect:[['Fleet','18 desktops at one address each\n2 appliances at two addresses each'],['Growth','6 more single-address desktops\nNo other interfaces in this subnet.'],['Available block','10.20.8.0/24 free\nAllocate a single subnet starting at 10.20.8.0.']],
 fix:[
  ['Prefix','/26',['/27','32 total minus five leaves 27 usable. The fleet needs 28.'],['/25','This fits but reserves twice the space of the smallest suitable block.']],
  ['Spare after expansion','31',['36','This counts all 64 addresses as usable.'],['33','Both appliances require a second address.']]
 ],
 verify:['Reconcile 28 assigned, five reserved and 31 free against the block','Check whether 18 desktops fit','Subtract only network and broadcast'],
 debrief:'A /26 contains 64 addresses. After five reservations and 28 planned assignments, 31 remain. Explicit interface counts avoid a one-address capacity miss.',
 recall:['How many addresses are available in a standard AWS IPv4 /27 subnet?','27, after five reservations.'],
 ref:['AWS subnet sizing','https://docs.aws.amazon.com/vpc/latest/userguide/subnet-sizing.html']
}
]);

casesFor('cloud', [
{
 id:'cloud-archive',title:'The restored recording still cannot play',topic:'Azure Blob Archive',stage:2,
 brief:'A review team needs a temporary online copy of a recording. Leave the original archived. Send the readiness signal only when the review app can read data.',
 lesson:'Archive is an offline tier. Rehydration can take hours. Copying to a new online blob can preserve the source, and the destination name may appear before its contents are available.',
 inspect:[['Source properties','media/a14.mov\nblock blob · Archive · 8 GiB\nOriginal must remain in Archive.'],['Review destination','Same account, review/a14.mov\nHot and Cool supported. Request frequent playback.'],['Prior trial','10:02 Copy requested\n10:03 Destination listed, copy pending\n10:04 Player failed to read first chunk.']],
 fix:[
  ['Retrieval','Copy archived source to the new Hot destination',['Set source tier to Hot','This moves the retained original out of Archive.'],['Create another Archive copy','An offline destination cannot serve the player.']],
  ['Ready condition','Copy succeeds, tier online and sample read passes',['Destination listed','A pending copy can already have a visible name.'],['One hour has elapsed','Rehydration time varies with load, size and priority.']]
 ],
 verify:['Read a playback range at destination and check source remains archived','List the review container','Compare the initial request timestamps'],
 debrief:'The review copy has its own lifecycle and consumes online storage. Remove it according to the review policy after use while preserving the original.',
 recall:['Why can an archive rehydration target exist but still be unreadable?','The destination can be listed before the copy becomes available online.'],
 ref:['Azure blob rehydration','https://learn.microsoft.com/en-us/azure/storage/blobs/archive-rehydrate-overview']
},
{
 id:'cloud-fifo',title:'One busy store delays every checkout',topic:'SQS FIFO',stage:2,
 brief:'Keep the producer’s event order within each store while enabling independent stores to progress. Support parallel consumers and preserve distinct changes to the same order.',
 lesson:'A FIFO message group defines a unit of ordering. Different groups can progress independently. A deduplication ID identifies a repeated send of one event during the deduplication interval. These two IDs serve different purposes.',
 inspect:[['Producer trace','store A order 7 event e31 created\nstore A order 8 event e32 created\nstore B order 4 event e33 created\nstore A order 7 event e34 paid'],['Queue mapping','MessageGroupId = chain\nMessageDeduplicationId = order number\nEvents sent within one minute.'],['Worker log','A/e31 processing slowly\nOther workers idle. Receivers take one message per request.\nEvent IDs are globally unique and stable on retries.']],
 fix:[
  ['MessageGroupId','Store ID',['Chain ID','One busy store still blocks the chain.'],['Order ID','Two different orders from A can now complete out of store order.']],
  ['MessageDeduplicationId','Event ID',['Store plus order','The paid event may be suppressed as a repeat of created.'],['Fresh random ID per send','A producer retry appears to be a new event.']]
 ],
 verify:['Delay e31, replay e33 and check B progresses once while A stays ordered','Check only total queue depth','Submit four events from four different stores'],
 debrief:'A hot store still serializes its own work. Consumer-side safeguards matter too, since a processed message may be delivered again after its visibility timeout.',
 recall:['Which SQS FIFO field defines the scope of strict order?','MessageGroupId. Use a separate stable event identity for deduplication.'],
 ref:['Amazon SQS message groups','https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/using-messagegroupid-property.html']
},
{
 id:'cloud-concurrency',title:'The thumbnail worker runs out of slots',topic:'Lambda concurrency',stage:2,
 brief:'Estimate the smallest reserved concurrency that gives the worker 25% headroom above measured steady demand. Avoid exhausting the downstream image processor.',
 lesson:'Average concurrency is roughly arrival rate times average execution time in seconds. A reserved concurrency setting sets aside capacity and caps simultaneous function executions. It does not eliminate initialization work or guarantee a particular latency.',
 inspect:[['Traffic sample','120 requests/s, evenly spaced\nAverage Duration 400 ms\nCurrent reservation 40; throttles increasing.'],['Dependency','One processor slot per invocation for its entire run.\nMaximum 64 slots assigned to thumbnails.'],['Account check','Enough regional concurrency is available for 64.\nAn extra bulk resize job can double incoming traffic.']],
 fix:[
  ['Reserved concurrency','60',['48','This matches the average with no margin.'],['64','This uses the whole allocation instead of the smallest setting with 25% headroom.']],
  ['During bulk resize','Buffer excess work and monitor oldest item age',['Raise reservation to 120','The dependency allows only 64 simultaneous operations.'],['Start all bulk jobs immediately with no pacing','A cap alone does not absorb excess synchronous calls.']]
 ],
 verify:['Replay normal and doubled traffic, inspect throttles, processor load and drain time','Check the function deployment timestamp','Test a single thumbnail'],
 debrief:'120 × 0.4 gives 48 concurrent executions on average. Adding a quarter gives 60. Variable request duration and bursts still require a load test.',
 recall:['How do you estimate average concurrency from rate and duration?','Multiply requests per second by average execution time in seconds.'],
 ref:['AWS Lambda reserved concurrency','https://docs.aws.amazon.com/lambda/latest/dg/configuration-concurrency.html']
},
{
 id:'cloud-blob-dns',title:'One network takes the public route',topic:'Azure Private Link',stage:2,
 brief:'A reporting app in a second virtual network cannot reach a storage account with public access disabled. Keep the normal Blob service hostname and private-only design.',
 lesson:'Private endpoints use DNS to map a normal service name through a private-link alias to an internal address. A private zone needs to be visible from the requesting network. A route to an address does not determine how a name resolves.',
 inspect:[['Endpoint','Storage subresource: blob\nApproved private address: 10.9.1.7\nBoth networks can route to that address.'],['Private DNS','privatelink.blob.core.windows.net\nledgerdemo A 10.9.1.7\nLinks: vnet-build only. Azure-provided DNS on both.'],['Client lookups','ledgerdemo.blob.core.windows.net\nvnet-build → 10.9.1.7\nvnet-report → public address']],
 fix:[
  ['Network change','Link the existing Blob private zone to vnet-report',['Link a file.core.windows.net zone','The app is using Blob storage.'],['Add another route to 10.9.1.7','The client currently resolves a different address.']],
  ['Application target','ledgerdemo.blob.core.windows.net',['10.9.1.7','A bare address loses the expected service hostname for HTTPS.'],['ledgerdemo.file.core.windows.net','This is the Azure Files service.']]
 ],
 verify:['Refresh DNS in vnet-report and read a test blob through the normal name at 10.9.1.7','Test from vnet-build only','Check private endpoint approval alone'],
 debrief:'The zone link repairs name resolution for the affected network. A real blob read also exercises transport and application authorization.',
 recall:['What should a Blob client normally keep using after Private Link setup?','The regular account Blob hostname, with private resolution from the client network.'],
 ref:['Azure private endpoint DNS','https://learn.microsoft.com/en-us/azure/private-link/private-endpoint-dns']
},
{
 id:'cloud-unknown-keys',title:'The first Terraform plan cannot count sites',topic:'Terraform for_each',stage:2,
 brief:'Plan new sites and one monitor per site in a single normal run. Preserve readable monitor addresses even if the provider reassigns site IDs.',
 lesson:'Terraform must know instance keys while building a plan. A map can have known keys and values that remain unknown until apply. References in resource arguments can carry those deferred values and dependency information.',
 inspect:[['Input','sites = { east = {}, west = {} }\nsite.branch uses for_each = var.sites'],['Plan message','monitor.watch for_each = toset([for s in site.branch : s.id])\nInvalid for_each argument: values known only after apply'],['Provider contract','site.id allocated on creation\nmonitor.site_id must be the provider ID\nSite names are permanent logical identifiers.']],
 fix:[
  ['monitor.watch for_each','site.branch',['toset of generated site IDs','Set members become keys. Their values are unknown during planning.'],['Map keyed by a generated timestamp','Keys would be unknown or unstable across runs.']],
  ['monitor.site_id','each.value.id',['each.key','The key is a site name, not the provider ID.'],['site.branch["east"].id','Both monitors would point to east.']]
 ],
 verify:['Inspect two named monitor addresses and match each resolved ID to its site','Run an isolated site apply before every plan','Check only the total resource count'],
 debrief:'Chaining the resource map carries logical identities into the monitor plan. Provider IDs can change without becoming Terraform addresses.',
 recall:['Which part of a Terraform for_each map must be known at plan time?','Its keys. Individual resource attributes in the values can remain unknown.'],
 ref:['Terraform for_each','https://developer.hashicorp.com/terraform/language/meta-arguments/for_each']
}
]);

casesFor('cloud', [
{
 id:'cloud-multipart',title:'An empty landing area keeps growing',topic:'S3 multipart uploads',stage:3,
 brief:'Stop accumulating abandoned raw uploads. Valid transfers sometimes resume after five days. The operations team approved cleanup seven days after initiation for the incoming prefix only.',
 lesson:'Multipart uploads stage parts under an upload ID. The completed object appears after the final assembly request. Incomplete parts consume storage separately from completed objects, so ordinary object expiration targets the wrong population.',
 inspect:[['Inventory','incoming/: 2 completed objects, 40 MiB\narchive/: 900 GiB retained\nStored incomplete parts: 138 GiB'],['Upload listing','incoming/a.mov  u51  initiated 9 days ago\nincoming/b.mov  u52  initiated 3 days ago\narchive/c.mov   u53  initiated 15 days ago'],['Client log','Completion missing after interrupted connections.\nResume metadata retained for five days.']],
 fix:[
  ['Lifecycle action','AbortIncompleteMultipartUpload with DaysAfterInitiation 7',['Expire completed objects after 7 days','This removes valid files and leaves the abandoned parts.'],['AbortIncompleteMultipartUpload after 3 days','Legitimate resumed transfers could lose their staged parts.']],
  ['Filter','Prefix incoming/',['Entire bucket','The archive upload is outside the approved scope.'],['Prefix incoming/*.mov','A prefix filter treats the asterisk literally.']],
  ['Expected eligible ID','u51',['u53','Age qualifies but the key is outside the prefix.'],['u52','Three days have passed since initiation.']]
 ],
 verify:['Inspect pending uploads after lifecycle processing and confirm completed keys still read','Count completed keys immediately','Check storage totals without separating incomplete parts'],
 debrief:'Eligibility does not promise an exact cleanup minute. Robust clients also abort transfers they know will never resume.',
 recall:['What starts the S3 incomplete-upload lifecycle clock?','The multipart upload initiation time.'],
 ref:['S3 multipart lifecycle','https://docs.aws.amazon.com/AmazonS3/latest/userguide/mpu-abort-incomplete-mpu-lifecycle-config.html']
},
{
 id:'cloud-target-check',title:'The router checks the staff login page',topic:'AWS load balancing',stage:3,
 brief:'Restore meaningful target health checks for an internal orders service. A target should qualify only when it can serve orders. The health contract uses an empty response on success.',
 lesson:'An Application Load Balancer performs its own requests using a target group’s configured path, port and success matcher. A real application can redirect normal browser traffic while a dedicated readiness path reports dependency failure.',
 inspect:[['Target group','HTTP traffic-port 8080\nPath /    Success 200\nReason Target.ResponseCodeMismatch, received 302'],['Direct target probes','/ → 302 /login\n/live → 200 even with catalog offline\n/ready → 204 healthy, 503 if catalog unavailable'],['Network trace','Requests reach all three targets on 8080.\nSuccess must mean orders can be accepted.']],
 fix:[
  ['Path','/ready',['/live','The process can respond even when order handling fails.'],['/','A login redirect reveals nothing about catalog availability.']],
  ['HTTP success matcher','204',['200','The healthy readiness handler returns an empty 204.'],['200-399','Redirects would qualify under the wider policy.']],
  ['Port','traffic-port (8080)',['443','HTTPS terminates upstream. No target listener here uses 443.'],['80','The application listens on 8080.']]
 ],
 verify:['Fail one target’s catalog fixture, observe unhealthy transition and recovery, then place a test order','Check the public login redirect','Probe /live on a single healthy target'],
 debrief:'The narrowed check distinguishes dependency loss from process death. Account for the health thresholds before expecting a target state change.',
 recall:['Why can a 200 on a liveness endpoint be insufficient for routing?','It can prove a process is alive while required dependencies are unavailable.'],
 ref:['AWS target group health checks','https://docs.aws.amazon.com/elasticloadbalancing/latest/application/target-group-health-checks.html']
},
{
 id:'cloud-statistics',title:'The dashboard reports a fictional failure rate',topic:'CloudWatch statistics',stage:3,
 brief:'Publish the request-weighted failure percentage across two search pools for a five-minute review. A missing sample must leave the interval flagged as incomplete.',
 lesson:'CloudWatch Sum adds the observations in a period. SampleCount counts the observations themselves. Here each observation is a count covering one minute, so five samples may represent thousands of requests.',
 inspect:[['Complete interval','Pool A: Requests Sum 9000, Failures Sum 90\nPool B: Requests Sum 1000, Failures Sum 70\nEach series SampleCount 5.'],['Old widget','Mean of pool percentages = 4%\nBoth pools weighted equally.\nAlarm above 2%.'],['Publisher contract','Per pool, publish one delta per metric each minute including zero.\nFollowing interval lacks one B failure delta.']],
 fix:[
  ['Expression','100 × total failure Sum / total request Sum',['Average the two failure percentages','The smaller pool receives half of the weight.'],['Divide failure SampleCount by request SampleCount','Both counts are five per pool even when zero requests fail.']],
  ['Complete interval','1.6%, below alarm',['4%, above alarm','This is the average of percentages across unequally sized pools.'],['16%, above alarm','160 failures came from 10,000 requests.']],
  ['Next incomplete interval','Raise a data quality flag and withhold the rate',['Replace missing delta with zero','Zero was an explicit observation. Missing data has unknown magnitude.'],['Reuse the previous rate','A prior five-minute window cannot certify the current one.']]
 ],
 verify:['Replay unequal volumes and remove one required sample to test the flag','Compare the two sample counts only','Replay two pools with identical request volume'],
 debrief:'The fleet-wide measure is below threshold even though one small pool fails 7% of requests. Keep a pool-level diagnostic alongside the overall indicator.',
 recall:['When does SampleCount measure reporting frequency instead of business volume?','When a published sample represents a batch or interval count.'],
 ref:['CloudWatch statistics','https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/Statistics-definitions.html']
},
{
 id:'cloud-retention',title:'The archive rule catches the wrong folder',topic:'Azure Blob lifecycle',stage:3,
 brief:'Move completed raw block blobs to Cool after more than 30 days without modification. Leave staging, similarly named folders and recent reprocessing untouched.',
 lesson:'Azure lifecycle filters use case-sensitive prefixes beginning with the container name. A prefix is a literal string. For a current blob, creation, modification and access can describe different events.',
 inspect:[['Names and ages in days','reports/raw/a.csv      created 50  modified 31\nreports/raw/b.csv      created 55  modified  4\nreports/raw-old/c.csv  created 90  modified 80'],['Other examples','reports/RAW/d.csv     modified 60\nstaging/raw/e.csv     modified 60\nreports/raw/f.csv     modified 30 exactly'],['Current draft','blobTypes: [blockBlob]\nprefixMatch: [reports/raw]\nbaseBlob tierToCool uses creation age.']],
 fix:[
  ['prefixMatch entry','reports/raw/',['reports/raw','This also matches raw-old.'],['raw/','This omits the reports container name.']],
  ['tierToCool condition','daysAfterModificationGreaterThan: 30',['daysAfterCreationGreaterThan: 30','The rewritten b.csv is old by creation but recently changed.'],['daysAfterModificationGreaterThan: 29','A blob at exactly 30 days should stay in place.']],
  ['Eligible at supplied snapshot','a.csv only',['a.csv and b.csv','The reprocessing reset the relevant timestamp.'],['a.csv and f.csv','Exactly 30 does not exceed 30.']]
 ],
 verify:['Evaluate all six fixture names and dates, then inspect tier transitions after a policy pass','Check policy syntax alone','Compare container totals before any evaluation'],
 debrief:'Boundary dates and near-matching paths expose mistakes that a single old file would miss. Lifecycle evaluation is asynchronous, so record the evaluation time.',
 recall:['Why include a trailing slash in a folder-like lifecycle prefix?','It separates the intended path from names sharing only its first characters.'],
 ref:['Azure Blob lifecycle rules','https://learn.microsoft.com/en-us/azure/storage/blobs/lifecycle-management-policy-structure']
},
{
 id:'cloud-subscribers',title:'Analytics steals the receipt printer’s work',topic:'Google Cloud Pub/Sub',stage:3,
 brief:'Every new sale needs a receipt and an analytics update. Split work across three analytics replicas without tripling the intended analytics output. Both functions have independent recovery schedules.',
 lesson:'A topic distributes messages to its subscriptions. Consumers of a single subscription share its work. Each subscription tracks its own outstanding deliveries, and ordinary deliveries can repeat.',
 inspect:[['Graph','sales topic → shared subscription\nreceipt-worker + analytics-1/2/3 all pull shared'],['Observed delivery','s1 receipt ACK\ns2 analytics-1 ACK\ns3 analytics-3 ACK\nEach side is missing sales.'],['Sink details','Outputs support one record per sale ID per function.\nEither function can be down for two hours.\nRetention exceeds that window.']],
 fix:[
  ['Subscription topology','One for receipts, one shared by analytics replicas',['One shared by all workers','An ACK from one function removes the work from the other.'],['One per analytics replica plus receipts','Each replica receives its own copy of the same logical work.']],
  ['Delivery completion','Persist by sale ID in the function’s sink before ACK',['ACK before persisting','A crash can leave no durable output and no retry.'],['Always append and then ACK','A lost ACK can create a second output for the same sale.']],
  ['Cutover','Create subscriptions before publishing the new test batch',['Create subscriptions after sending test sales','New subscriptions do not automatically receive prior history in this lab.'],['Test against the old shared subscription','That tests the obsolete work-sharing topology.']]
 ],
 verify:['Pause analytics, send five sales, resume and require five unique outputs per function after a redelivery','Count topic sends','Require all three analytics workers to see all five sales'],
 debrief:'Independent subscriptions separate recovery and acknowledgment. A local replay ledger is still needed for sales missed before the cutover.',
 recall:['When should Pub/Sub workers share a subscription?','When they are interchangeable consumers dividing the same logical work.'],
 ref:['Google Cloud Pub/Sub model','https://docs.cloud.google.com/pubsub/docs/pubsub-basics']
},
{
 id:'cloud-lock-platform',title:'The field engineer cannot initialize Terraform',topic:'Terraform provider locks',stage:3,
 brief:'A locked provider installs on Linux but fails on Apple silicon. Add support for both machines and Windows x64 without changing the reviewed version. This is a simulated dependency review.',
 lesson:'Terraform tracks selected provider versions and acceptable package checksums in .terraform.lock.hcl. Different operating systems and processor architectures use different packages. A lock generated through a local mirror may cover only one platform.',
 inspect:[['Runner','linux_amd64: initialized from lab mirror\nLock contains only one locally calculated package checksum.'],['Client report','darwin_arm64: package does not match any checksums\nwindows_amd64 joins next week.\nApproved origin publishes all three packages for version 4.2.0.'],['Review rule','Exact version constraint = 4.2.0\nOrigin and signer independently approved.\nUnexplained package differences block release.']],
 fix:[
  ['Lock strategy','terraform providers lock with three explicit -platform flags',['terraform init -upgrade on Linux','A Linux-only upgrade does not establish coverage for the other targets.'],['Remove the shared lockfile','This discards reviewed package selections for everyone.']],
  ['Target set','linux_amd64, darwin_arm64, windows_amd64',['linux_amd64, darwin_amd64, windows_amd64','Intel macOS is a different package from Apple silicon.'],['linux_arm64, darwin_arm64, windows_arm64','Both x64 machines are missing.']],
  ['Review boundary','Check trusted origin, signer and unchanged version before commit',['Accept the first local package checksum','That cannot explain an unexpected package difference.'],['Commit separate unreviewed locks per machine','This breaks the shared review trail.']]
 ],
 verify:['Initialize clean fixtures on all three platforms with a read-only lock and no diff','Reinitialize only the original Linux directory','Compare provider names alone'],
 debrief:'Platform coverage and provider upgrades are separate review decisions. A continuing mismatch needs investigation before rollout.',
 recall:['Which Terraform command prepares provider package checksums for selected platforms?','terraform providers lock with a -platform flag for each target.'],
 ref:['Terraform providers lock','https://developer.hashicorp.com/terraform/cli/commands/providers/lock']
}
]);

casesFor('cloud', [
{
 id:'cloud-partial-batch',title:'A replacement ships before its return',topic:'Lambda and SQS FIFO',stage:4,
 brief:'Repair an ordered, single-group batch consumer. Preserve completed work, keep later changes behind the failed return, and limit the retry set. Assume the failure is recoverable.',
 lesson:'Lambda can accept partial batch failure responses for SQS when the event source mapping enables them. A thrown function error fails the entire batch. For FIFO processing, failure must also protect the order of work that has yet to run.',
 inspect:[['Batch in order','Message ID   event       group\nm1           open        r17\nm2           receive     r17\nm3           inspect     r17\nm4           replace     r17'],['Trace','m1 receipt committed\nm2 validation service timeout\nm3 and m4 have no side effects yet.'],['Current configuration','FunctionResponseTypes: []\nHandler throws on first error.\nDurable receipts keyed by business event already exist.']],
 fix:[
  ['Mapping','Enable ReportBatchItemFailures',['Leave FunctionResponseTypes empty','Partial failure details would not control batch retries.'],['Change to an unordered queue','This removes the sequencing guarantee.']],
  ['Handler after m2 fails','Stop this batch and return a normal failure list',['Throw after returning failure details','A handler that exits with an exception fails the whole batch.'],['Continue processing m3 and m4','Inspection and replacement depend on a successful receipt.']],
  ['itemIdentifier values','m2, m3, m4',['m2 only','Unprocessed later events can be treated as successes.'],['r17','The response needs message IDs, not the shared group ID.']]
 ],
 verify:['Inject the timeout, recover and confirm one ordered effect per event with m1 omitted from the retry list','Check the function returned successfully','Count only replacement records'],
 debrief:'A successful invocation can still report individual failures. The durable receipts protect against other sources of redelivery, including failures after committing work.',
 recall:['Which FIFO SQS entries follow the first error into a partial failure list?','The failed entry and every unprocessed entry in that batch.'],
 ref:['AWS SQS batch error handling','https://docs.aws.amazon.com/lambda/latest/dg/services-sqs-errorhandling.html']
},
{
 id:'cloud-run-memory',title:'A faster image converter runs out of memory',topic:'Cloud Run concurrency',stage:4,
 brief:'Size a new Cloud Run revision for independent photo conversions. Choose the largest safe concurrency under the measured envelope, then estimate the minimum idealized instance count for the sustained load.',
 lesson:'A container instance can receive several requests at once. Fixed memory costs occur once per instance while active requests add overlapping allocations. A concurrency limit bounds admitted requests per instance, but it does not promise that the platform will always fill each slot.',
 inspect:[['Peak profile','Limit 2048 MiB\nBase 320 MiB\nReserve 192 MiB for variation\nEach active request adds 256 MiB.'],['Load model','90 requests/s evenly spaced\nService time 0.4 s at proposed concurrency\nCPU has headroom. No queue in this model.'],['Dependency budget','One live conversion uses one external worker slot.\nUpstream offers at most 42 slots.\nMultiple revisions may overlap.']],
 fix:[
  ['Concurrency per instance','6',['7','Seven active requests add 1792 MiB before base memory.'],['5','This is safe but leaves another full 256 MiB slot unused.']],
  ['Idealized minimum active instances','6',['5','Thirty slots cannot carry the average 36 concurrent requests.'],['15','Dividing requests per second by six omits the 0.4-second duration.']],
  ['Upstream protection','Shared 42-slot admission guard across revisions',['Assume six full instances forever','Autoscaling and rollout overlap change the number of callers.'],['Give each revision its own 42 slots','Two overlapping revisions could exceed the upstream budget.']]
 ],
 verify:['Replay the load through overlapping revisions and chart memory, queue delay and external slot use','Compare only image sizes','Run one conversion per instance'],
 debrief:'The estimate gives six idealized instances at full occupancy. Real scaling, startup delay and uneven traffic can require more instances. Test the shared dependency separately.',
 recall:['How is a memory-based concurrency ceiling estimated?','Subtract fixed memory and reserve from the limit, divide by peak per-request use and round down.'],
 ref:['Cloud Run concurrency','https://docs.cloud.google.com/run/docs/configuring/concurrency']
},
{
 id:'cloud-secondary',title:'An outage dashboard shows tomorrow’s stock as available',topic:'Azure storage redundancy',stage:4,
 brief:'Design a read-only inventory fallback for standard hot block blobs. The primary must tolerate a zone loss and allow secondary-region reads before any failover. Suppress stock claims over five minutes old.',
 lesson:'Zone redundancy protects within a region. Geo-replication to a second region is asynchronous. Read-access variants permit reads from that secondary endpoint, where an older snapshot can still be valid storage data.',
 inspect:[['Support matrix','Region and account support ZRS, RA-GRS, GZRS and RA-GZRS.\nNo archive tier. No failover approved.'],['Fallback drill','Primary unreachable at 16:12 UTC.\nSecondary manifest generated 16:04 UTC.\nAll files for that manifest present.'],['Consumer contract','Stock count age ≤ 5 min. No reservations during fallback.\nDisplay timestamp or unavailable. Retry on a new complete manifest.']],
 fix:[
  ['Replication choice','RA-GZRS',['GZRS','Secondary reads are required before any failover.'],['RA-GRS','This includes secondary reads but lacks primary zone replication.']],
  ['16:12 display','Stock unavailable, last snapshot 16:04',['Show available with 16:12 fetch time','Fetching an older manifest does not update its generation time.'],['Serve the complete count without a label','The complete snapshot is eight minutes old.']],
  ['When a complete 16:11 snapshot appears at 16:13','Show timestamped stock, reservations paused',['Reopen reservations at the secondary','Read access does not authorize writes or establish the writer role.'],['Wait for a primary failover before any display','An eligible complete snapshot now meets the display contract.']]
 ],
 verify:['Replay stale, fresh and incomplete snapshots and require zero reservation writes','Confirm that a secondary GET returns 200','Inspect only the redundancy setting'],
 debrief:'Storage availability and a useful inventory answer are separate checks. A timestamp paired with a complete manifest gives the app enough information to enforce freshness.',
 recall:['Why can a secondary-region storage read return stale inventory?','Geo-replication is asynchronous. Check a complete snapshot and its generation time.'],
 ref:['Azure Storage redundancy','https://learn.microsoft.com/en-us/azure/storage/common/storage-redundancy']
},
{
 id:'cloud-provider-map',title:'The recovery module plans two primary networks',topic:'Terraform provider aliases',stage:4,
 brief:'A reusable Terraform module must read from the primary region and create a copy in recovery. Keep provider configuration in the root. Review a simulated plan with no remote changes.',
 lesson:'Child modules declare the local provider names they use. Aliases need explicit mappings from the caller. In a module providers map, the key is the name inside the child and the value is a configuration available to the parent.',
 inspect:[['Root provider records','aws = us-east-1\naws.dr = us-west-2\nOnly approved copy destination: us-west-2.'],['Child contract','required_providers.aws.configuration_aliases = [aws.replica]\nsource lookup uses default aws\ncopy resource uses provider = aws.replica'],['Current caller','providers = { aws = aws, aws.replica = aws }\nPlan lookup east → create east.\nNo resource applied yet.']],
 fix:[
  ['Child default aws maps to','aws',['aws.dr','The lookup would move away from the source.'],['aws.replica','That local child name has no matching configuration in the parent.']],
  ['Child aws.replica maps to','aws.dr',['aws','The copy would still target the primary.'],['Omit the alias mapping','Aliased configurations are not implicitly inherited.']],
  ['Review guard','Require expected source and destination region identities in plan evidence',['Count one planned create','The incorrect plan also creates just one object.'],['Check that both regions are declared in the root','Declarations alone do not prove the module wiring.']]
 ],
 verify:['Simulate correct and swapped maps and require only east-to-west to pass','Check the resource name contains dr','Run a syntax-only check'],
 debrief:'An alias is local to its module. Test the actual provider bindings so a sensible display name cannot disguise a same-region deployment.',
 recall:['Which side of a module providers map uses the child’s local name?','The key. Its value selects the parent configuration.'],
 ref:['Terraform module provider mappings','https://developer.hashicorp.com/terraform/language/meta-arguments/providers']
},
{
 id:'cloud-empty-page',title:'The export stops at an empty DynamoDB page',topic:'DynamoDB pagination',stage:4,
 brief:'Export all approved claims for one tenant from a fixed dataset. Recovery after an interruption must resume without losing an output. Keep the tenant partition and the approval filter unchanged.',
 lesson:'A Query evaluates a page before applying its filter. The result can include no matching items and still provide a LastEvaluatedKey. The next request passes that complete key as ExclusiveStartKey.',
 inspect:[['Schema','PK tenant, SK claim\nQuery tenant = T4\nFilter status = approved\nOutput supports upsert by tenant and claim.'],['Recorded pages','1 Items=[c01]  LastEvaluatedKey={tenant:T4,claim:c03}\n2 Items=[]     LastEvaluatedKey={tenant:T4,claim:c06}\n3 Items=[c08]  key absent'],['Failure log','Worker stops when Items length is zero.\nCheckpoint currently written before output.\nOutput and checkpoint are separate stores.']],
 fix:[
  ['Loop termination','No continuation key remains',['First empty Items list','Page two is empty while page three has c08.'],['Fewer returned items than requested limit','Filtering can shrink any intermediate page.']],
  ['Resume after page two','ExclusiveStartKey={tenant:T4,claim:c06}',['ExclusiveStartKey={claim:c06}','The partition component of the key is missing.'],['ExclusiveStartKey={tenant:T4,claim:c01}','This is a returned item from page one and repeats evaluated work.']],
  ['Per-page sequence','Upsert outputs, then persist next key or completion',['Store next key, then write output','A crash in between skips the unwritten page.'],['Append rows, then store next key','A crash before checkpoint can duplicate appended rows.']]
 ],
 verify:['Crash after a page write, resume through the empty page and require only c01 and c08 once each','Count only nonempty pages','Check the first response is HTTP 200'],
 debrief:'Idempotent writes tolerate replay between the two stores. This fixture is fixed. A live export also needs a defined consistency boundary for concurrent changes.',
 recall:['What decides whether a filtered DynamoDB Query has finished?','The absence of a continuation key, even if an intermediate Items list is empty.'],
 ref:['DynamoDB Query API','https://docs.aws.amazon.com/amazondynamodb/latest/APIReference/API_Query.html']
}
]);

casesFor('data', [
{
 id:'data-division',title:'A full month of zero completion rates',topic:'SQL arithmetic',stage:1,
 brief:'Repair a PostgreSQL dashboard with integer counters. Show completion as a percentage with two decimal places. Every row in this report has at least one assignment.',
 lesson:'PostgreSQL division between integers discards the fractional part. The type of the operands matters at the point of division. Rounding before scaling can also change the reported percentage.',
 inspect:[['Input','crew   done int   assigned int\nA      2          3\nB      7          8\nC      4          4'],['Current expression','round((done / assigned)::numeric * 100, 2)'],['Output','A 0.00\nB 0.00\nC 100.00\nThe UI prints values verbatim and adds %.']],
 fix:[
  ['Ratio expression','done::numeric / assigned',['(done / assigned)::numeric','The fraction is already lost before conversion.'],['assigned::numeric / done','This inverts the intended ratio.']],
  ['Percentage display','round(100 * ratio, 2)',['100 * round(ratio, 2)','Two thirds becomes 67.00% after early rounding.'],['round(ratio, 2)','The UI does not scale a ratio into percent.']]
 ],
 verify:['Require A 66.67%, B 87.50% and C 100.00%','Retest only C','Check all percentages are nonnegative'],
 debrief:'Converting one operand preserves the fraction. Rounding the final result avoids losing meaningful percentage digits.',
 recall:['Why can casting after integer division be too late?','The fractional part was discarded during division.'],
 ref:['PostgreSQL arithmetic','https://www.postgresql.org/docs/current/functions-math.html']
},
{
 id:'data-like',title:'The asset search returns the wrong lab',topic:'SQL pattern matching',stage:1,
 brief:'Find every case-sensitive asset code beginning with the literal prefix LAB_ in PostgreSQL. Include a bare LAB_ code and all longer suffixes.',
 lesson:'In a LIKE pattern, an underscore matches one character and a percent sign matches zero or more. An explicit escape character makes the following wildcard literal. LIKE matches the whole value.',
 inspect:[['Fixture','1 LAB_A\n2 LABX9\n3 LAB_\n4 lab_A\n5 LAB_001\n6 XLAB_A'],['Current query',"WHERE code LIKE 'LAB_%'\nRows 1, 2, 3, 5"],['Environment','Default case-sensitive text comparison.\nUse ESCAPE \'!\' in this exercise.']],
 fix:[
  ['Operator','LIKE',['ILIKE','The lowercase lab_A would qualify too.'],['=','Equality would treat the pattern markers as ordinary text.']],
  ['Pattern with ESCAPE \'!\'',"'LAB!_%'",["'LAB_%'",'X can match the unescaped underscore.'],["'%LAB!_%'",'The leading percent admits XLAB_A.']]
 ],
 verify:['Require exactly IDs 1, 3 and 5','Check that LAB_A still appears','Count only rows with long suffixes'],
 debrief:'Escaping only the underscore keeps the suffix flexible. The bare prefix exercises the zero-character case for the final percent.',
 recall:['Which LIKE wildcard consumes exactly one character?','An unescaped underscore.'],
 ref:['PostgreSQL pattern matching','https://www.postgresql.org/docs/current/functions-matching.html']
},
{
 id:'data-time-window',title:'The midnight scan appears twice',topic:'SQL time ranges',stage:1,
 brief:'Build adjacent hourly UTC extracts. A scan at exactly the hour belongs to the new file. Capture every timestamp even if precision changes.',
 lesson:'BETWEEN includes both bounds. A half-open interval includes its start and excludes its end. Adjacent intervals can then share a boundary value without sharing a row.',
 inspect:[['Scans, UTC','a 08:59:59.999999\nb 09:00:00\nc 09:59:59.999999\nd 10:00:00'],['Old predicate','scanned_at BETWEEN start_at AND end_at\n09:00 extract and 10:00 extract both include d.'],['Parameters','start_at = 09:00:00 UTC\nend_at   = 10:00:00 UTC\nTimestamp comparisons use the same date.']],
 fix:[
  ['Lower boundary','scanned_at >= start_at',['scanned_at > start_at','Scan b falls between extracts if the previous hour excludes its end.'],['scanned_at >= start_at - 1 second','The previous hour’s scan a is repeated.']],
  ['Upper boundary','scanned_at < end_at',['scanned_at <= end_at','Scan d is repeated in both files.'],['scanned_at <= end_at - 1 millisecond','Scan c occurs later than this artificial cutoff.']]
 ],
 verify:['Reconcile adjacent files with a once, b and c together, and d once in the next hour','Check whether the 09:00 file is nonempty','Use only whole-minute samples'],
 debrief:'The 09:00 extract contains b and c. The same expression works at second, millisecond or microsecond precision without guessing the last representable instant.',
 recall:['Which operators describe a half-open timestamp range including the start?','Use >= for the start and < for the end.'],
 ref:['PostgreSQL comparison predicates','https://www.postgresql.org/docs/current/functions-comparison.html']
},
{
 id:'data-bag',title:'Two identical scans count as one',topic:'SQL set operations',stage:1,
 brief:'Combine two scanner feeds for a raw throughput report. Every line is a physical observation, including identical repeats. Keep its source visible in the export.',
 lesson:'UNION removes duplicate result rows, including repeats within one input. UNION ALL preserves multiplicity. Columns are aligned by position, and a constant source value can travel with each row.',
 inspect:[['North feed','sku | units\nP4  | 2\nP4  | 2'],['South feed','units | sku\n2     | P4\n1     | B8'],['Report contract','source text, sku text, units integer\nNo deduplication at this stage.\nOriginal expression projected sku and units with UNION.']],
 fix:[
  ['Combination','UNION ALL',['UNION','Two identical North rows collapse even with source labels.'],['INTERSECT ALL','This keeps common rows instead of concatenating feeds.']],
  ['Projection order','Source literal, sku, units on each side',['Source literal then physical column order','South places integers where the combined report expects SKU text.'],['sku, units on each side','This loses source attribution required by the export.']]
 ],
 verify:['Reconcile North 2 rows, South 2 rows and 7 units overall','Check that P4 exists','Compare distinct SKU count alone'],
 debrief:'Three P4 observations contribute six units. Removing duplicates would change physical throughput. A later reconciliation layer can use real scan IDs if available.',
 recall:['Which SQL set operator concatenates result rows without removing duplicates?','UNION ALL.'],
 ref:['PostgreSQL set operations','https://www.postgresql.org/docs/current/queries-union.html']
}
]);

casesFor('data', [
{
 id:'data-multiplication',title:'A customer appears to pay three times',topic:'SQL join cardinality',stage:2,
 brief:'Produce one row per invoice with independent totals for charges and payments, including invoices with no payments. Equal amounts on different lines are valid.',
 lesson:'Joining two detail tables on the same parent creates every matching pair. Aggregating after that join can count each detail repeatedly. Decide what one row represents before joining intermediate results.',
 inspect:[['Charges','invoice | line | cents\nA       | 1    | 400\nA       | 2    | 400\nA       | 3    | 200\nB       | 1    | 700'],['Payments','invoice | receipt | cents\nA       | p1      | 300\nA       | p2      | 500'],['Current report','Invoices LEFT JOIN charges LEFT JOIN payments\nGroup by invoice\nA: 6 joined rows, 2000 charged, 2400 paid']],
 fix:[
  ['Before joining','Sum each detail table separately by invoice',['Use SUM(DISTINCT cents) on each side','The second legitimate 400 charge disappears.'],['Group the paired details by invoice only','Every repeated line still contributes to the sum.']],
  ['Attach totals','Left join both summaries to invoices and default missing totals to zero',['Inner join both summaries','B has no payment row and disappears.'],['Start from the payment summary','No row from that starting set represents B.']]
 ],
 verify:['Check A shows 1000 charged, 800 paid and B shows 700 charged, 0 paid','Compare number of invoice rows alone','Test one invoice with one line and one receipt'],
 debrief:'A now has one row in each summary. Check the reported totals against each raw detail table separately before publishing.',
 recall:['What row count can a join produce from three charges and two payments for one invoice?','Six matching pairs before aggregation.'],
 ref:['PostgreSQL joined tables','https://www.postgresql.org/docs/current/queries-table-expressions.html']
},
{
 id:'data-no-opportunity',title:'No attempts looks like a perfect score',topic:'Conditional SQL',stage:2,
 brief:'Show a numeric pass ratio and separate text label. A group with zero attempts is unmeasured, while a group that failed every attempt has a measured ratio of zero.',
 lesson:'NULLIF returns NULL when its two inputs compare equal. Arithmetic involving NULL normally yields NULL. COALESCE picks the first non-null value, which can be useful for display but can change the meaning of a measure.',
 inspect:[['Counts','pool  passes  attempts\nM     0       0\nN     0       4\nP     3       4'],['Current code','COALESCE(passes::numeric / NULLIF(attempts, 0), 1) AS ratio'],['Report rule','Numeric charts exclude unmeasured groups.\nText badge is “No attempts” or “Measured”.\nCounters are required and nonnegative.']],
 fix:[
  ['Ratio','passes::numeric / NULLIF(attempts, 0)',['COALESCE(passes::numeric / NULLIF(attempts, 0), 0)','This merges unmeasured groups with measured failures.'],['passes::numeric / GREATEST(attempts, 1)','This invents a trial for M.']],
  ['No attempts badge condition','attempts = 0',['passes = 0','N had four attempts and still qualifies for a score.'],['ratio = NULL','Ordinary equality against NULL cannot produce true.']]
 ],
 verify:['Check M null, N 0, P 0.75 and only M labeled No attempts','Inspect the positive group alone','Ensure all chart values are between zero and one'],
 debrief:'The chart now has two observations, and the badge explains why M is absent. Substituting a number would change downstream averages.',
 recall:['Why use NULLIF(denominator, 0) in a ratio?','It yields a null result for an undefined ratio while preserving real zeros in the numerator.'],
 ref:['PostgreSQL conditional expressions','https://www.postgresql.org/docs/current/functions-conditional.html']
},
{
 id:'data-filter',title:'The overnight report drops quiet teams',topic:'Aggregate FILTER',stage:2,
 brief:'Return total jobs, failed jobs and known retry seconds spent on failures for every team appearing in the input. Keep teams with only successful jobs.',
 lesson:'WHERE removes rows before grouping. FILTER on one aggregate limits its inputs while the other aggregates can still see the full group. SUM over no qualifying values returns NULL.',
 inspect:[['Jobs','team  status  retry_seconds\nA     failed  9\nA     ok      2\nA     failed  0\nB     ok      7'],['Old query',"SELECT team, count(*), sum(retry_seconds)\nFROM jobs WHERE status='failed' GROUP BY team"],['Contract','Every job counts in total.\nA failure with no retries still counts as a failure.\nretry_seconds is NOT NULL. Empty failure sum displays 0.']],
 fix:[
  ['Failure count alongside count(*)',"count(*) FILTER (WHERE status='failed')",["count(*) FILTER (WHERE retry_seconds > 0)",'A successful job can have retries and a failure can have none.'],["Keep WHERE status='failed' on the full query",'Team B disappears and the total excludes successful jobs.']],
  ['Retry sum',"COALESCE(sum(retry_seconds) FILTER (WHERE status='failed'), 0)",['sum(retry_seconds)','Successful jobs add their retry time to the failure cost.'],["sum(retry_seconds) FILTER (WHERE status='failed')",'B receives NULL instead of the required zero.']]
 ],
 verify:['Require A (3,2,9) and B (1,0,0)','Compare only the fleet failure count','Check that A reports some retry time'],
 debrief:'Filters let each measure state its own scope without changing the team population. The zero default is appropriate because every recorded duration is known.',
 recall:['How does an aggregate FILTER differ from query WHERE?','It restricts inputs to that aggregate while preserving rows for other measures.'],
 ref:['PostgreSQL aggregate expressions','https://www.postgresql.org/docs/current/sql-expressions.html']
},
{
 id:'data-local-date',title:'The night shift loses an hour of orders',topic:'PostgreSQL time zones',stage:2,
 brief:'Build a New York business-day report from timestamptz events. The runner uses UTC. The report date crosses the spring clock change, and the next day must not overlap.',
 lesson:'Local midnight represents an instant only when paired with a time zone. In PostgreSQL a timestamp without time zone AT TIME ZONE a named zone gives the corresponding instant. Convert both local calendar boundaries independently.',
 inspect:[['Calendar fixture','Local date 2025-03-09\nAmerica/New_York offsets at midnight:\nMar 9 UTC−05:00, Mar 10 UTC−04:00'],['Event sample, UTC','a Mar 09 04:59\nb Mar 09 05:00\nc Mar 10 03:59\nd Mar 10 04:00'],['Old plan','Start at local midnight converted to UTC.\nEnd at start + 24 hours.\nInclude start, exclude end.']],
 fix:[
  ['Boundary construction','Convert both local midnights using America/New_York',['Apply UTC−05 to both dates','The next midnight uses a different offset.'],['Cast event directly to date in the UTC session','This groups by the runner’s day.']],
  ['UTC interval','Mar 09 05:00 to Mar 10 04:00',['Mar 09 05:00 to Mar 10 05:00','This takes the first hour of the next local day.'],['Mar 09 04:00 to Mar 10 04:00','The start falls in the preceding local evening.']]
 ],
 verify:['Require b and c only, with d assigned to the next date','Check whether the report covers 24 hours','Check one order at local noon'],
 debrief:'The business day contains 23 elapsed hours. The same boundary construction handles longer autumn days without hardcoded offsets.',
 recall:['Why can adding 24 hours to local midnight miss the next local midnight?','The zone’s UTC offset can change during the day.'],
 ref:['PostgreSQL time zone conversion','https://www.postgresql.org/docs/current/functions-datetime.html']
},
{
 id:'data-upsert',title:'A delayed batch rolls the meter backward',topic:'PostgreSQL upserts',stage:2,
 brief:'Keep the highest sequence for each meter. Ignore identical replays and reject equal-sequence conflicts for investigation. A batch can include multiple readings for one meter.',
 lesson:'INSERT ON CONFLICT DO UPDATE cannot update the same target row twice in a single statement. Reduce the source to one candidate per key. The update WHERE clause can compare the proposed EXCLUDED row with the current target.',
 inspect:[['Current target','meter primary key, seq, value\nA  8  100\nB  6  80'],['Staged input','A  7  95\nB  8  85\nB  9  88\nC  1  12\nC  1  12'],['Import rules','One writer in this lab.\nCompare equal sequences with each other and stored records before merge.\nSequence order is numeric.']],
 fix:[
  ['Preparation','Flag conflicting ties, collapse identical repeats, choose greatest seq per meter',['Submit all rows to one upsert','B and C can affect one target row more than once.'],['Use DISTINCT across all columns only','Distinct B readings remain in the same statement.']],
  ['Conflict update guard','WHERE EXCLUDED.seq > meters.seq',['WHERE EXCLUDED.value > meters.value','A newer reading may legitimately be smaller.'],['Always update on conflict','A’s late sequence 7 would replace 8.']]
 ],
 verify:['Replay in reverse, then inject C/1/13 and require review with A8, B9, C1 unchanged','Confirm row count is three','Check only the last input record'],
 debrief:'The final values are A 100, B 88 and C 12. A tie with inconsistent data must stay visible instead of being settled by input order.',
 recall:['Why reduce a batch before a PostgreSQL upsert?','A single ON CONFLICT DO UPDATE statement cannot affect one target row twice.'],
 ref:['PostgreSQL INSERT','https://www.postgresql.org/docs/current/sql-insert.html']
}
]);

casesFor('data', [
{
 id:'data-cycle',title:'The dependency map never finishes',topic:'Recursive SQL',stage:3,
 brief:'Find every distinct simple path from build A to its downstream packages in PostgreSQL. Report cyclic data separately. Two routes to the same package both matter.',
 lesson:'A recursive CTE feeds the previous step into the next. UNION deduplicates whole rows, so growing path or depth fields can make every turn around a cycle look new. Cycle detection needs to compare node identity along the current path.',
 inspect:[['Edges','A → B    A → C\nB → D    C → D\nD → B'],['Current rows','node | depth | path\nB  1  A,B\nD  2  A,B,D\nB  3  A,B,D,B\nD  4  A,B,D,B,D'],['Output rules','The anchor includes A.\nKeep one row per nonempty path beyond A.\nA cycle-closing step is diagnostic only.']],
 fix:[
  ['Recursive guard','CYCLE node SET is_cycle USING route',['Replace UNION ALL with UNION only','Depth and path differ on every loop.'],['Stop at depth 2','A,C,D,B is a valid path with three edges.']],
  ['Report shape','Filter out cycle rows and anchor, retain path identity',['Group by node and keep one path','Both B and D have valid alternative routes.'],['Include flagged cycle rows as normal paths','Those paths repeat a node and violate the output rule.']]
 ],
 verify:['Expect five normal paths, two ending at D, and separate flagged cycle closures','Check the query stops after a LIMIT','Count only distinct package names'],
 debrief:'The valid paths are A–B, A–C, A–B–D, A–C–D and A–C–D–B. A path-specific check preserves the longer legitimate visit to B.',
 recall:['Why can UNION fail to stop recursion on a graph cycle?','It compares complete rows. Changing depth or path makes repeated nodes look distinct.'],
 ref:['PostgreSQL recursive queries','https://www.postgresql.org/docs/current/queries-with.html']
},
{
 id:'data-frame',title:'Two deposits share a timestamp',topic:'Window frames',stage:3,
 brief:'Show the running balance after each posting and the closing balance of its account on every line. The journal assigns a unique posting sequence within a timestamp.',
 lesson:'An ordered window’s default frame ends at the current row’s last peer. Peers tie on every ordering expression. A ROWS frame can end at the current physical row, while a different frame can cover the entire partition.',
 inspect:[['Journal, initial balance zero','account  time   seq  delta\nA        10:00   1   +30\nA        10:00   2   −10\nA        10:01   3    +5\nB        10:00   1    +4'],['Old window','sum(delta) OVER (PARTITION BY account ORDER BY time)\nA running: 20,20,25'],['UI contract','Running sorted by time, then seq.\nClosing is sum of all account postings in this extract.']],
 fix:[
  ['Running after PARTITION BY account','ORDER BY time, seq ROWS UNBOUNDED PRECEDING',['ORDER BY time ROWS UNBOUNDED PRECEDING','The two tied postings can be processed in either order.'],['ORDER BY time RANGE UNBOUNDED PRECEDING','Both 10:00 peers share the same cumulative sum.']],
  ['Closing sum window','OVER (PARTITION BY account)',['OVER ()','This combines A and B into 29.'],['Reuse the running frame','Early rows would show incomplete closing balances.']]
 ],
 verify:['Check A running 30,20,25 and closing 25 throughout, with B closing 4','Compare only final A balance','Sort only by account and inspect row count'],
 debrief:'A unique order determines which posting comes first. An unordered partition-wide sum gives each row the same account total.',
 recall:['What rows count as peers for an ordered SQL window?','Rows tied on all expressions in that window’s ORDER BY.'],
 ref:['PostgreSQL window functions','https://www.postgresql.org/docs/current/functions-window.html']
},
{
 id:'data-snapshot',title:'A desktop editor retries forever',topic:'SQLite WAL',stage:3,
 brief:'A local scheduling app uses two SQLite connections. Save edits without overwriting a colleague’s intervening change. Keep the database available while the operator thinks.',
 lesson:'In WAL mode a read transaction sees a stable snapshot. If a different writer commits, escalating the old snapshot to a writer can fail with SQLITE_BUSY_SNAPSHOT. Waiting inside that same transaction cannot make its view current.',
 inspect:[['Timeline','A BEGIN, reads slot=free version=8\nB reserves slot, commits version=9\nA attempts UPDATE → SQLITE_BUSY_SNAPSHOT'],['Retry log','A sleeps, reruns UPDATE in same transaction\nAttempt 9 still SQLITE_BUSY_SNAPSHOT'],['Interaction','User may keep an edit form open 20 min.\nEach edit holds its original version.\nAvailability decisions must use current data.']],
 fix:[
  ['Recover A','Roll back, start fresh and reread slot',['Increase sleep inside the old read transaction','The snapshot remains fixed.'],['Blindly replay the saved value in a new transaction','The confirmed reservation could be overwritten.']],
  ['Future save','Short BEGIN IMMEDIATE at save, compare original version, reject mismatch',['Hold BEGIN IMMEDIATE while the form is open','One user would reserve the writer for up to 20 minutes.'],['Check free status only when opening the form','A reservation can land while the user edits.']]
 ],
 verify:['Replay the two-connection race, preserve version 9 and surface a conflict to A','Increase the busy timeout and count retries','Test saving on a fresh empty database'],
 debrief:'A refresh tells A the slot is already reserved. A short write transaction can still encounter a busy writer, so apply bounded retries around the complete save operation.',
 recall:['What must change after SQLITE_BUSY_SNAPSHOT before a stale reader can write?','End that snapshot and start a new transaction using current state.'],
 ref:['SQLite isolation','https://sqlite.org/isolation.html']
},
{
 id:'data-json-types',title:'A clear instruction disappears in JSON',topic:'PostgreSQL JSONB',stage:3,
 brief:'Apply notification patches. Missing means preserve, explicit JSON null means clear, and a JSON boolean means set. Reject any other type, including text that looks like a boolean.',
 lesson:'For jsonb objects, the question mark operator checks whether a top-level key exists. Arrow extraction preserves JSON type while double-arrow extracts text. SQL NULL and the JSON null value carry different information.',
 inspect:[['Four payloads','A {}\nB {"notify":null}\nC {"notify":false}\nD {"notify":"false"}'],['Old query',"patch->>'notify'\nA SQL NULL\nB SQL NULL\nC false\nD false"],['Schema','patch jsonb NOT NULL, validated as object\nProfile setting permits true, false or cleared.']],
 fix:[
  ['First branch',"WHEN NOT (patch ? 'notify') THEN preserve",["WHEN patch->>'notify' IS NULL THEN preserve",'B is a deliberate clear operation.'],["WHEN patch = '{}'::jsonb THEN clear",'An empty patch should change nothing.']],
  ['Type check on present keys',"jsonb_typeof(patch->'notify')",["CAST(patch->>'notify' AS boolean)",'The string in D would be accepted as a boolean.'],["length(patch->>'notify')",'C and D have identical extracted text.']],
  ['Allowed present types','null → clear, boolean → set',['null → preserve, string → set','This loses a clear and accepts a string.'],['boolean → set, all others → clear','A malformed patch could wipe a user preference.']]
 ],
 verify:['Check A preserves, B clears, C sets false, D rejects and an unrelated key preserves','Compare only extracted text','Test only a true boolean'],
 debrief:'Checking existence and type before conversion keeps three valid operations separate. Invalid input is visible instead of silently changing a setting.',
 recall:['Why can JSONB text extraction be unsafe for patch semantics?','It can collapse missing and null, and erase the difference between boolean false and text false.'],
 ref:['PostgreSQL JSON functions','https://www.postgresql.org/docs/current/functions-json.html']
},
{
 id:'data-correlated',title:'A tiny estimate leads to a huge join',topic:'Planner statistics',stage:3,
 brief:'Explain a 100-fold row estimate error on a PostgreSQL warehouse filter. Correct the planner’s information without forcing a join type. The data model guarantees each depot belongs to one region.',
 lesson:'Without joint information a planner may estimate several filters as though they were independent. Extended statistics can describe functional dependencies among columns of the same table. Creating a statistics object declares what to collect, and ANALYZE collects it.',
 inspect:[['Table sample','10,000,000 rows\nregion R7 covers 1%\ndepot D31 covers 0.1%\nEvery D31 record belongs to R7.'],['Plan fragment',"Filter: depot='D31' AND region='R7'\nEstimated rows=100   actual rows=10000\nSingle-column estimates accurate."],['Change record','Recent ANALYZE completed.\nNo extended statistics on depot and region.\nThe equality filters use constants.']],
 fix:[
  ['Statistics object','CREATE STATISTICS depot_region (dependencies) ON depot, region FROM shipments',['Collect only more region histogram bins','The individual region estimate is already accurate.'],['Create a statistic on depot and shipment ID','This omits the correlated region predicate.']],
  ['After definition','ANALYZE shipments, then compare estimated and actual rows',['Restart the SQL client','This does not collect joint statistics.'],['Disable nested loops globally','Other queries may suffer and the estimate remains wrong.']]
 ],
 verify:['Measure the filter estimate and join time on several compatible depot and region pairs','Require a specific join operator','Check only that a statistics object exists'],
 debrief:'Multiplying 1% by 0.1% predicts 100 rows. The region adds no selectivity for D31, so 10,000 is the relevant scale. Statistics remain estimates and need refreshes.',
 recall:['Which step populates a newly defined PostgreSQL statistics object?','ANALYZE on the underlying table.'],
 ref:['PostgreSQL planner statistics','https://www.postgresql.org/docs/current/planner-stats.html']
},
{
 id:'data-fk-pool',title:'Only one importer admits orphan rows',topic:'SQLite foreign keys',stage:3,
 brief:'A desktop importer and viewer share a SQLite file. The viewer rejects unknown parent keys. The importer silently accepts them. Keep valid rows and identify historical violations for review.',
 lesson:'SQLite foreign key enforcement is a connection setting. Changing it in the middle of a transaction has no effect. Enabling future enforcement does not retroactively resolve existing orphaned rows.',
 inspect:[['Schema','PRAGMA foreign_key_list(lines)\nreceipt_id REFERENCES receipts(id)\nBoth applications open exactly the same file.'],['Import trace','new connection, foreign_keys=0\nBEGIN\nPRAGMA foreign_keys=ON\nPRAGMA foreign_keys → 0\nINSERT orphan succeeds'],['Viewer','foreign_keys=1\nINSERT receipt_id=999 → FOREIGN KEY constraint failed\nHistorical receipt_id=875 has no matching parent.']],
 fix:[
  ['Connection setup','Set and confirm PRAGMA foreign_keys=ON before BEGIN on every connection',['Set it once in the viewer','Importer connections have independent settings.'],['Set it just before COMMIT','The transaction is already active, so the change is ineffective.']],
  ['Historical audit','Run PRAGMA foreign_key_check and reconcile identified rows',['Run PRAGMA integrity_check alone','Structural integrity checks do not report foreign key violations.'],['Trust all old rows after enabling enforcement','The missing parent for 875 is still missing.']]
 ],
 verify:['Open a new importer, test valid and invalid lines and confirm the old 875 violation is reported','Read the schema once','Test a valid receipt only in the viewer'],
 debrief:'Initialize connections before processing any import. Resolve old violations against a trusted receipt source and repeat the audit before calling the file clean.',
 recall:['When should a SQLite application enable foreign key enforcement?','On each connection before starting its transaction.'],
 ref:['SQLite foreign key support','https://sqlite.org/foreignkeys.html']
}
]);

casesFor('data', [
{
 id:'data-skip',title:'One locked job freezes six dispatchers',topic:'PostgreSQL job claiming',stage:4,
 brief:'Dispatch the oldest currently available job to each worker without waiting behind another claim. Work runs for minutes outside the transaction. A late worker must never complete a replacement worker’s lease.',
 lesson:'FOR UPDATE SKIP LOCKED skips rows another transaction already holds. It suits a work queue where a temporarily incomplete view is acceptable. Row locks end with the transaction, so ownership afterward requires durable state.',
 inspect:[['Queue by age','id  state    lock\n11  ready    worker A inside claim\n12  ready    none\n13  ready    none'],['Worker B','SELECT id FROM jobs WHERE state = \'ready\' ORDER BY created_at, id LIMIT 1\nNo ownership recorded until execution ends.'],['Lease model','Each claim advances generation and records a deadline.\nAn expired claim may be reassigned.\nCompletion must match the current active claim.']],
 fix:[
  ['Claim read','Ordered LIMIT 1 FOR UPDATE SKIP LOCKED',['Ordered LIMIT 1 FOR UPDATE','B waits behind 11 instead of claiming 12.'],['Ordered LIMIT 1 without a row lock','A and B can choose the same ready row.']],
  ['Before releasing lock','Set running, bump generation and store deadline, then commit',['Commit then mark running later','A second dispatcher can claim the row in the gap.'],['Hold the transaction through all external work','Minutes of work keep locks open against the stated contract.']],
  ['Completion predicate','ID, running state, matching generation and unexpired lease',['ID alone','A retired worker can overwrite its replacement.'],['ID and running state','The replacement is also running under the same ID.']]
 ],
 verify:['Hold 11, claim 12, reassign after expiry and require the old completion to affect zero rows','Check dispatch time on an idle table','Confirm all job IDs are unique'],
 debrief:'The queue trades strict age order for progress under contention. A generation guard protects the queue record. Downstream side effects need their own replay safeguards.',
 recall:['Why persist ownership before releasing a claim transaction?','The row lock disappears at commit. A durable claim keeps other workers from immediately taking the same job.'],
 ref:['PostgreSQL SELECT locking','https://www.postgresql.org/docs/current/sql-select.html']
},
{
 id:'data-concurrent-index',title:'The migration says the index already exists',topic:'Online indexing',stage:4,
 brief:'Complete a nonunique PostgreSQL index build on a busy, unpartitioned event table. A failed run left a catalog object. Writers must remain active and no constraint depends on this standalone index.',
 lesson:'CREATE INDEX CONCURRENTLY uses multiple phases so ordinary writes can continue. A failure may leave an invalid index that still costs maintenance work. IF NOT EXISTS checks for a name and does not prove the existing index is usable or equivalent.',
 inspect:[['Migration log','CREATE INDEX CONCURRENTLY events_kind ON events(kind)\nCancelled during validation\nRetry with IF NOT EXISTS → relation already exists, skipping'],['Catalog','events_kind   indisvalid=false   indisunique=false\nNo constraint dependencies.\nTarget definition: btree on events(kind).'],['Runner','By default wraps migrations in BEGIN / COMMIT.\nStandalone maintenance steps supported.\nLocal clone has space for rebuild.']],
 fix:[
  ['Repair strategy','Confirm invalid object, drop it concurrently and rebuild concurrently',['Repeat CREATE INDEX IF NOT EXISTS','The invalid object still owns the name.'],['Use ordinary CREATE INDEX for the replacement','A standard build blocks writes for its duration.']],
  ['Runner mode','Separate standalone commands outside transaction blocks',['One transaction for drop and create','Concurrent index commands here cannot run inside that block.'],['A savepoint around each command','A savepoint is still inside the outer transaction.']],
  ['Acceptance','Validate definition and indisvalid, then measure representative reads and writes',['Require every query to use the index','A broad query may correctly favor a table scan.'],['Check name presence only','The original broken state passes this check.']]
 ],
 verify:['Rehearse cancellation and repair on a local clone under write load, then inspect catalog and plans','Check only the migration log exit code','Measure reads after stopping all writers'],
 debrief:'Concurrent builds trade a longer, multi-phase operation for write availability. Monitor long transactions, space and build progress, and verify catalog state after interruptions.',
 recall:['Can CREATE INDEX IF NOT EXISTS prove an existing index is valid?','No. Inspect its catalog validity and definition.'],
 ref:['PostgreSQL concurrent indexes','https://www.postgresql.org/docs/current/sql-createindex.html']
},
{
 id:'data-replica-key',title:'New rows replicate but corrections fail',topic:'Logical replication',stage:4,
 brief:'A PostgreSQL publication carries inserts, updates and deletes. Enable correct row matching for corrections using the existing compact business key on both sides. Keep the wide payload out of the row identity.',
 lesson:'Logical replication must identify the old row when applying updates and deletes. DEFAULT normally uses the primary key. A suitable unique index can be designated instead. An insert does not need to identify an old row.',
 inspect:[['Publisher error','cannot update table "readings" because it does not have a replica identity and publishes updates\nNo primary key. Replica identity DEFAULT.'],['Matching indexes at both sites','reading_key  UNIQUE (site, seq), immediate, nonpartial, both NOT NULL\nrecent_key   UNIQUE (site, seq) WHERE active\nsite_only    nonunique (site)'],['Data shape','site M seq 7 and site N seq 7 both exist.\nPayload averages 64 KiB. Subscriber schemas already aligned.']],
 fix:[
  ['Row identity','REPLICA IDENTITY USING INDEX reading_key',['REPLICA IDENTITY FULL','This identifies a row with the full old row including the wide payload.'],['REPLICA IDENTITY USING INDEX recent_key','A partial index cannot identify every published row.']],
  ['Target setup','Configure compatible site and seq identity on subscriber and publisher',['Set only subscriber identity','The publisher still rejects updates with no identity.'],['Identify subscriber rows by seq alone','M and N share sequence 7.']],
  ['Functional probe','Correct M/7 and remove a separate disposable test row',['Insert another row only','Inserts already worked before this repair.'],['Compare total row counts only','A wrong-row correction could preserve the count.']]
 ],
 verify:['Wait for apply, compare both site values and verify only the test deletion reached the subscriber','Check the replication connection is open','Count published columns'],
 debrief:'A compact identity is useful only when unique for all rows. Review the subscriber separately because schema and index changes do not automatically follow ordinary logical row replication.',
 recall:['Why can a published table accept inserts but reject updates?','Updates need a usable replica identity to locate the old row on the subscriber.'],
 ref:['PostgreSQL replica identity','https://www.postgresql.org/docs/current/logical-replication-publication.html']
},
{
 id:'data-attach',title:'A monthly partition misses the change window',topic:'PostgreSQL partitions',stage:4,
 brief:'Attach a preloaded April table to a range-partitioned event ledger. Avoid a full validation scan during the brief attach window, including a scan of the large DEFAULT partition.',
 lesson:'A matching validated CHECK can prove that a candidate fits the range before ATTACH PARTITION. PostgreSQL must also prove that an existing default partition has no rows in that range. Range partition bounds include the lower bound and exclude the upper.',
 inspect:[['Parent','PARTITION BY RANGE (event_day)\nevent_day date NOT NULL\nApril 2026 is missing. ledger_other is DEFAULT.'],['Staging','ledger_april schema matches parent\n90 million rows\nSmallest 2026-04-01, largest 2026-04-30\nNo range constraints.'],['Default audit','ledger_other has 300 million rows. No April rows.\nApril ingestion paused during preparation and attach.\nOther writes continue.']],
 fix:[
  ['Validated candidate check','day >= Apr 1 AND day < May 1',['day BETWEEN Apr 1 AND May 1','This permits a May 1 row outside the partition.'],['day >= Apr 1','This permits any later month.']],
  ['Validated DEFAULT check','day < Apr 1 OR day >= May 1',['day < Apr 1 AND day >= May 1','No date can satisfy both inequalities at once.'],['No check because the audit was clean','An external audit does not establish a catalog constraint.']],
  ['Timing','Validate both checks before attach, then attach FROM Apr 1 TO May 1',['Leave both checks NOT VALID at attach','Unvalidated historical data may still need scanning.'],['Attach FROM Apr 1 TO Apr 30','April 30 would be excluded.']]
 ],
 verify:['Route March 31, April 1, April 30 and May 1 in a clone and inspect attach lock duration','Count April rows only','Check the partition appears by name'],
 debrief:'The scans happen earlier under a planned validation step. The final operation still needs locks, so test contention and use a bounded change window.',
 recall:['Why prepare a CHECK on the default partition before attaching a range?','It can prove that the default contains no rows belonging to the incoming partition.'],
 ref:['PostgreSQL partition maintenance','https://www.postgresql.org/docs/current/ddl-partitioning.html']
},
{
 id:'data-wal-copy',title:'The portable backup opens with yesterday’s sales',topic:'SQLite online backups',stage:4,
 brief:'Build a portable backup from a live WAL-mode SQLite checkout system. Operators cannot stop the writer. Publish one restorable snapshot with a defensible record of which committed sales it includes.',
 lesson:'In WAL mode recent committed data can reside in a separate write-ahead log until checkpointing. An online backup reads through SQLite and produces a consistent destination. Concurrent commits mean the exact recovery boundary should be measured in that destination.',
 inspect:[['Current copy','Filesystem copies register.db only at 18:00\nregister.db-wal contains recent frames.\nRestored file opens, last sale 902.'],['Journal invariant','Committed sales append contiguous IDs starting at 1.\n18:00 before backup starts: max=935\n18:01 after completion: max=943'],['Backup contract','Local disk, one portable output, no writer outage.\nPublish only after verification. Previous snapshot must survive a failed run.']],
 fix:[
  ['Snapshot method','SQLite online backup into a new local database',['Copy the main file and WAL in separate unsynchronized reads','The two files can reflect different points in a checkpoint.'],['Copy only register.db after observing a commit','The commit can still be in WAL.']],
  ['Acceptance test','Isolated open, integrity check and contiguous IDs ending from 935 through 943',['Require exactly 943','Commits may have landed after the captured snapshot.'],['Accept any file that opens','The stale 902 copy also opens.']],
  ['Publication','Close verified portable snapshot, record its max ID and atomically replace on same filesystem',['Write directly over the previous backup','An interrupted write could erase the only usable copy.'],['Label it with the live maximum after completion','That can claim a later boundary than the snapshot contains.']]
 ],
 verify:['Restore with source unavailable, reconcile snapshot IDs and interrupt a second run before replacement','Count files near the live database','Compare only the old and new file sizes'],
 debrief:'The manifest should describe what was restored. The live maximum is a useful bound, while the restored data determines the exact recovery point.',
 recall:['Why can a raw copy of a live SQLite main file miss committed rows?','Recent commits may still reside in the write-ahead log.'],
 ref:['SQLite Online Backup API','https://sqlite.org/backup.html']
}
]);

casesFor('design', [
{
 id:'design-synthetic',title:'A green site sells no tickets',topic:'Synthetic checks',stage:1,
 brief:'Detect a broken seat picker from outside the ticket service. Probes must never hold a seat or record a sale. Avoid paging for a genuinely sold-out event.',
 lesson:'A black-box probe checks a behavior visible to a user. A successful HTTP response can still contain the wrong content. A known fixture gives the probe a predictable result to compare against.',
 inspect:[['Status board','GET / 200\nGET /health 200\nBooking volume 0 since 11:40'],['Guest session','GET /events/demo-7/seats 200\nContent-Type: text/html\nBody: maintenance page'],['Test contract','demo-7 always has synthetic seat D4.\nGET seats returns JSON and never reserves.\nReal performances can sell out.']],
 fix:[
  ['Probe route','Guest GET /events/demo-7/seats',['GET /health','This endpoint stays green during the seat-picker failure.'],['POST a hold on a real performance','This can temporarily remove a customer’s seat.']],
  ['Pass condition','HTTP 200, valid seat schema and D4 present',['Any 2xx response','The maintenance page currently qualifies.'],['At least one seat in the top selling show','A real sold-out performance would trigger a false incident.']]
 ],
 verify:['Replay a maintenance page, then the valid fixture while a real event is sold out','Check that the probe receives bytes','Confirm only the homepage is green'],
 debrief:'The fixture identifies a broken read path without consuming inventory. A separate controlled exercise would be needed to assess payment or reservation behavior.',
 recall:['What makes a synthetic availability check useful beyond HTTP status?','A known expected result that exercises an actual user operation.'],
 ref:['Google SRE monitoring','https://sre.google/sre-book/monitoring-distributed-systems/']
},
{
 id:'design-elapsed',title:'An operation finishes before it starts',topic:'Clock selection',stage:1,
 brief:'A desktop performance chart reports negative durations after time synchronization. Keep UTC timestamps for the support team and record reliable durations on Windows, macOS and Linux.',
 lesson:'Wall clocks represent calendar time and can jump when corrected. A monotonic clock is designed for measuring elapsed intervals. Its reference point is arbitrary, so compare readings from the same clock for one operation.',
 inspect:[['Wall time','Start 12:00:04.500 UTC\nEnd   12:00:02.750 UTC\nClock adjusted backward 2 seconds.'],['Python timer sample','monotonic_ns start 8,000,000,000\nmonotonic_ns end   8,250,000,000'],['Output contract','started_at UTC\nelapsed_ms includes time waiting for I/O\nBoth endpoints measured in the same process.']],
 fix:[
  ['Duration clock','time.monotonic_ns()',['time.time_ns()','More digits do not prevent wall-clock corrections.'],['time.process_time_ns()','CPU time excludes time spent waiting for I/O.']],
  ['Export fields','UTC start and 250 ms',['UTC start and 1,750 ms','Taking the absolute wall-clock difference still includes the correction.'],['Monotonic start as a date and 250 ms','An arbitrary timer origin cannot be interpreted as a UTC timestamp.']]
 ],
 verify:['Inject a wall-clock jump during a known wait and compare elapsed and UTC fields','Sort exported timestamps','Time a CPU-only loop with no clock correction'],
 debrief:'250 million nanoseconds is 250 milliseconds. The support team gets a meaningful timestamp for correlation and a separate elapsed measurement for profiling.',
 recall:['Which clock property matters when system time can jump backward?','Use a monotonic clock for elapsed duration.'],
 ref:['Python clocks','https://docs.python.org/3/library/time.html']
},
{
 id:'design-gauge',title:'The active-room chart never falls',topic:'Metric types',stage:1,
 brief:'An online classroom dashboard needs current active rooms and the rate of successful room starts. Closing a class should immediately change the active-room count.',
 lesson:'A counter tracks cumulative events and normally increases until a restart. A gauge records a value that can move either way. A rate over a counter describes events per time, which differs from the current population.',
 inspect:[['Event stream','09:00 room A starts\n09:01 room B starts\n09:02 room A ends\n09:03 room C starts'],['Old panel','Active rooms = room_starts_total\nLatest value 3. No restarts.'],['Registry','Authoritative open rooms at 09:03: B,C\nFailed start attempts excluded.']],
 fix:[
  ['Current rooms','Gauge from open-room registry',['Counter incremented on start','Closed rooms never leave this cumulative total.'],['Gauge from room starts in last minute','A long-running class can be active without a recent start.']],
  ['Start traffic','Rate of room_starts_total',['Rate of current active rooms','Simultaneous starts and closures can cancel out.'],['Cumulative counter value alone','The total does not specify events per second.']]
 ],
 verify:['Replay the stream, observe active 1,2,1,2 and final start total 3','Check only the first room start','Count currently connected students'],
 debrief:'A gauge rebuilt from the registry can recover after a missed close event. The counter tracks demand independently of how long rooms stay open.',
 recall:['Which metric type fits the number of sessions currently open?','A gauge, since sessions can open and close.'],
 ref:['Prometheus metric types','https://prometheus.io/docs/concepts/metric_types/']
},
{
 id:'design-freshness',title:'The timetable is old but every scrape succeeds',topic:'Data freshness',stage:1,
 brief:'Warn dispatchers when the newest complete timetable is more than 15 minutes old. The dashboard must also identify a publisher that has never delivered any timetable.',
 lesson:'Scrape time tells you when the collector received a measurement. Source timestamps describe when business data was produced. Exporting the timestamp of the last successful complete update lets a monitor calculate age even if no new update arrives.',
 inspect:[['Now','12:30 UTC\nLast successful scrape 12:29:55\nExporter up=1'],['Publisher history','12:09 complete timetable generated\n12:21 partial upload, failed validation\n12:28 exporter restarted'],['Contract','Warn if age > 900 seconds.\nA missing success timestamp means unknown, never healthy by default.']],
 fix:[
  ['Freshness anchor','Generation time of last complete timetable',['Most recent scrape','Scrapes can succeed while data stops changing.'],['Start time of latest upload','The 12:21 upload failed validation.']],
  ['Current result','1260 seconds old, warn',['540 seconds old, healthy','This measures the failed upload.'],['120 seconds old, healthy','The exporter restart did not refresh a timetable.']],
  ['Absent timestamp','Flag unknown source freshness',['Use current time','A missing publisher would look perfectly fresh.'],['Leave the last green badge','The display can stay green indefinitely without evidence.']]
 ],
 verify:['Freeze updates across the threshold, remove the timestamp and then restore a fresh complete timetable','Restart only the exporter','Check whether a new scrape succeeds'],
 debrief:'A separate missing-data signal covers a first run or lost instrumentation. An exporter restart should recover the persisted success timestamp from the published timetable.',
 recall:['Why publish a last-success timestamp instead of a cached age?','A monitor can recompute age continuously when the source stops updating.'],
 ref:['Prometheus instrumentation','https://prometheus.io/docs/practices/instrumentation/']
}
]);

casesFor('design', [
{
 id:'design-vary',title:'The French menu appears in English',topic:'HTTP cache variants',stage:2,
 brief:'Serve two public menu translations through one URL. Keep shared caching for five minutes. A browser’s language preference should select the correct representation on a warm cache.',
 lesson:'An HTTP cache can use request headers named by Vary when deciding whether a stored response matches a new request. Content-Language describes a response. It does not tell a cache which incoming header selected it.',
 inspect:[['Exchange','GET /menu Accept-Language: en → MISS English\nGET /menu Accept-Language: fr → HIT English'],['Origin direct','Same URL with fr → French, Content-Language: fr\nSame URL with en → English, Content-Language: en'],['Cache contract','Cache-Control: public, max-age=300\nNo Vary sent. Cache honors Vary. No other selection inputs.']],
 fix:[
  ['Add response header','Vary: Accept-Language',['Vary: Content-Language','The client sends Accept-Language to select the response.'],['Content-Language: fr on every response','This relabels English content and leaves the cache key unchanged.']],
  ['Old entries','Expire or invalidate the old /menu variants before retesting',['Leave warm entries and test immediately','A still-fresh entry without Vary can mask the origin change.'],['Set no-store permanently','This abandons the required shared caching.']]
 ],
 verify:['Warm en then fr and reverse the order, checking each body and repeat hits','Fetch only from the origin','Check the status code of a warm request'],
 debrief:'Both variants now reuse the correct content. Many equally valid preference strings can fragment a cache, so measure hit rates before adding more dimensions.',
 recall:['Which response header names request fields that affect cache selection?','Vary.'],
 ref:['RFC 9111 HTTP caching','https://www.rfc-editor.org/rfc/rfc9111.html']
},
{
 id:'design-reset',title:'The fleet rate spikes after a restart',topic:'PromQL counters',stage:2,
 brief:'Report requests per second across workers for each service. A single worker restarts while another continues normally. Keep the result stable under partial resets.',
 lesson:'Prometheus rate detects resets in an individual counter series and estimates a per-second rate over the window. If counters are combined before that step, a drop can look like a reset of the entire fleet or be hidden by another worker’s increase.',
 inspect:[['Raw snapshots','time    worker A    worker B\n10:00      950         6000\n10:01       10         6060\n10:02       70         6120'],['Current rule','fleet_total = sum by (service) (requests_total)\nPanel: rate(fleet_total[5m])'],['Event log','A restarted at 10:01. B did not restart.\nCounter labels service, worker. No duplicate scrapes.']],
 fix:[
  ['Expression','sum by (service) (rate(requests_total[5m]))',['rate(fleet_total[5m])','The combined counter lost the identity of the restarting worker.'],['sum by (service) (delta(requests_total[5m]))','Raw deltas can be negative after restarts and are not per-second rates.']],
  ['Corroboration','Inspect resets(requests_total[5m]) by worker',['Compare only the latest total','An endpoint alone hides the reset.'],['Replace every falling sample with zero','This discards valid counts accumulated since restart.']]
 ],
 verify:['Replay one reset under steady load and reconcile with an independent request log','Check only a no-restart interval','Restart all workers together'],
 debrief:'Rate first preserves reset handling for each worker. Scrapes may miss traffic immediately before a restart, so use an independent count to bound any gap.',
 recall:['Why apply rate before summing counters across workers?','Each worker’s resets need to be visible to the rate calculation.'],
 ref:['Prometheus rate and resets','https://prometheus.io/docs/prometheus/latest/querying/functions/']
},
{
 id:'design-notifications',title:'A switch outage sends forty pages',topic:'Alertmanager',stage:2,
 brief:'Combine notifications for equal symptoms at one site. When a site outage is confirmed, suppress its derivative host-down pages. Keep independent sites and their unrelated faults visible.',
 lesson:'Grouping combines related alerts into one notification. Inhibition suspends notifications for matching target alerts while a source alert is firing. Matching labels determine the boundary between affected and unaffected systems.',
 inspect:[['Alert set','SiteDown site=east\nHostDown site=east host=e01…e40\nHostDown site=west host=w09\nDiskFull site=east host=e04'],['Routing','One on-call receiver.\nAll shown alerts have nonempty site labels.\nCurrent grouping includes host.'],['Response rules','East site outage explains HostDown only.\nThe east disk alert still needs action.']],
 fix:[
  ['Group by','site, alertname',['site, alertname, host','Each host remains its own notification group.'],['alertname only','Similar symptoms at unrelated sites get combined.']],
  ['Inhibition','SiteDown → HostDown, equal site',['SiteDown → HostDown, no equality','An east outage also suppresses the west host.'],['SiteDown → every east alert','DiskFull is independent of host reachability.']],
  ['After site recovery','Allow still-firing host alerts through',['Permanently silence all east hosts','Persisting individual failures become invisible.'],['Auto-resolve every host condition','A recovered switch does not establish that every host recovered.']]
 ],
 verify:['Replay both sites and disk fault, clear SiteDown and check lingering host notifications resume','Count how many email messages disappeared','Check only that SiteDown reached the receiver'],
 debrief:'The site page, west host alert and east disk alert remain actionable. Suppressed alerts can still be inspected while the parent outage is active.',
 recall:['How does inhibition differ from notification grouping?','Inhibition suppresses matching notifications while another alert is active. Grouping bundles related alerts.'],
 ref:['Prometheus Alertmanager','https://prometheus.io/docs/alerting/latest/alertmanager/']
},
{
 id:'design-bucket',title:'A morning burst consumes the whole allowance',topic:'Token buckets',stage:2,
 brief:'Model a local request gate that admits up to twelve calls at once after idle time and six calls per second over time. Excess requests are immediately declined and do not enter a queue.',
 lesson:'A token bucket has a refill rate and a maximum stored balance. Each accepted request spends a token. Time adds tokens only up to the capacity, so an arbitrarily long idle period cannot buy an unlimited burst.',
 inspect:[['Simulation rules','One token per request. Continuous refill. Bucket initially full.\nNo other clients or retries.'],['Arrivals','t=0.0s  10 calls simultaneously\nt=0.5s   8 calls simultaneously\nt=1.5s   9 calls simultaneously'],['Contract','At most 12 immediate calls after idle.\nSustained refill 6 tokens each second.']],
 fix:[
  ['Capacity and refill','12 tokens, 6/s',['6 tokens, 12/s','This halves the allowed initial burst and doubles sustained intake.'],['18 tokens, 6/s','After a long idle the burst exceeds the limit.']],
  ['Accepted at t=0.5','5',['3','Two tokens remained after the first burst.'],['8','Only three new tokens arrived alongside the two remaining.']],
  ['Total declined over trace','6',['3','Three more requests exceed the six tokens available at 1.5 seconds.'],['9','A full second elapses between the final two bursts, allowing six new tokens.']]
 ],
 verify:['Replay the three bursts and add a long idle followed by 13 requests, expecting 12 accepted','Measure only a steady stream of one request per second','Sum requests without timestamps'],
 debrief:'The trace accepts 10, then 5, then 6. The idle test verifies the storage cap separately from the refill rate. Real gateways may enforce approximate limits.',
 recall:['Which token bucket parameter controls the largest immediate burst after idle?','The bucket capacity.'],
 ref:['AWS token bucket throttling','https://docs.aws.amazon.com/apigateway/latest/developerguide/api-gateway-request-throttling.html']
},
{
 id:'design-occupancy',title:'The worker pool is blamed for waiting upstream',topic:'Little’s law',stage:2,
 brief:'Estimate the average number of waiting requests and busy workers in a stable print preview service. Decide whether a reported 80 simultaneous requests really means 80 rendering slots are needed.',
 lesson:'In a stable system, average work in a stage equals average throughput times average time in that stage. Use seconds with requests per second. Include queue time only when measuring the population that includes that queue.',
 inspect:[['Measured interval','200 completed previews/s, no drops\nArrivals match completions over a long interval.'],['Timing means','Admission wait 150 ms\nActive rendering 250 ms\nOne worker per active render. No other stages.'],['Pool','60 rendering slots\nAdmission can hold requests even with idle workers.\nFront-end mean in-flight requests 80.']],
 fix:[
  ['Mean waiting population','30',['50','That uses the rendering time, not the waiting interval.'],['80','That includes both stages.']],
  ['Mean occupied render slots','50',['80','Requests waiting before admission have no worker assigned.'],['60','The configured maximum is not measured occupancy.']],
  ['Next measurement','Compare admission delays with worker occupancy over time',['Buy exactly 80 workers from the front-end mean','The front-end observation includes queued requests.'],['Treat the average as a peak bound','Bursts can exceed average occupancy even in a stable interval.']]
 ],
 verify:['Reconcile average queue and active gauges with 30 + 50 and inspect burst intervals separately','Compare only maximum slot count','Use p99 render duration in place of the mean'],
 debrief:'The numbers reconcile with 80 total requests and 50 busy workers on average. Ten spare slots on average do not rule out brief saturation or a separate admission bottleneck.',
 recall:['How do you estimate average work in progress for a stable stage?','Multiply that stage’s throughput by its mean time per item.'],
 ref:['AWS concurrency calculations','https://docs.aws.amazon.com/lambda/latest/dg/lambda-concurrency.html']
}
]);

casesFor('design', [
{
 id:'design-breaker',title:'A recovering service gets flooded again',topic:'Circuit breakers',stage:3,
 brief:'Tune a shipping quote client. Repeated provider failures should suppress calls for 30 seconds, then allow one recovery probe at a time. Bad customer input must not take quotes offline for everyone.',
 lesson:'A closed circuit allows ordinary requests. An open circuit blocks calls to a failing dependency. Half-open admits limited trials to decide whether the dependency can safely handle normal traffic again.',
 inspect:[['Lab policy','Open after three consecutive provider failures.\nIgnore validation errors. Close after two successful recovery probes.\nAny failed recovery probe reopens for 30s.'],['Request log','00s timeout\n01s HTTP 400 invalid postal code\n02s HTTP 503\n04s timeout\n05s 100 queued requests'],['Recovery fixture','At 34s provider can handle one request.\nProbe one succeeds, probe two times out at 36s.']],
 fix:[
  ['Open transition','At 04s, ignore the 400',['At 02s, count the 400','A validation failure is unrelated to provider availability.'],['Stay closed because the 400 resets failures','This policy excludes validation outcomes entirely.']],
  ['At 34s','Half-open with one probe in flight',['Release all waiting callers','A recovering provider can handle only one request.'],['Wait for an ordinary success while blocking every call','Nothing can demonstrate recovery without a probe.']],
  ['After the second probe fails','Open again until 66s',['Close after the first success','Two successful probes are required.'],['Allow the next probe immediately','This skips the renewed 30-second cooldown.']]
 ],
 verify:['Replay with a fake clock and assert no provider calls during both open intervals and one concurrent probe at most','Check the final UI error text','Send only valid postal codes after recovery'],
 debrief:'The breaker limits work sent to a failing service. Tell callers when a quote is unavailable, and keep the recovery probes small enough to avoid triggering a second failure.',
 recall:['What does half-open protect against?','A surge of ordinary traffic before a dependency has demonstrated recovery.'],
 ref:['Azure circuit breaker pattern','https://learn.microsoft.com/en-us/azure/architecture/patterns/circuit-breaker']
},
{
 id:'design-bulkhead',title:'A slow preview blocks checkout',topic:'Bulkheads',stage:3,
 brief:'Partition a fixed connection pool so optional image previews cannot starve checkout. Reserve the minimum checkout capacity including 20% headroom and give the remaining capacity to previews.',
 lesson:'A bulkhead separates limited resources so failure in one workload has a bounded impact on another. Per-workload queues matter too. A shared unbounded wait line can exhaust the application even when connection counts are capped.',
 inspect:[['Shared pool','40 outgoing connections total\nOne connection per active operation\nDuring a preview stall: 39 preview, 1 checkout.'],['Sizing data','Checkout target 100/s with 200 ms mean connection hold.\nUse average occupancy × 1.20 for this drill.'],['Product rules','Preview can use a placeholder after 50 ms waiting.\nCheckout must retain its own admission path.\nNo borrowing across pools.']],
 fix:[
  ['Checkout / preview connections','24 / 16',['20 / 20','Twenty meets average demand without margin.'],['30 / 10','Checkout is over-reserved and previews lose six permitted slots.']],
  ['Admission queues','Separate bounded queues, expire waiting previews after 50 ms',['One shared worker queue','Waiting previews can occupy all dispatchers before checkout reaches its pool.'],['Unlimited independent preview queue','A long stall can exhaust memory with waiting work.']],
  ['Overload behavior','Render a placeholder on preview timeout',['Borrow checkout slots','Preview can consume the capacity the policy protected.'],['Retry previews immediately on expiry','Expired work returns to the same overloaded queue.']]
 ],
 verify:['Freeze preview responses and measure checkout completion, queue bounds and placeholder latency','Load each path separately','Check total connections remain below 40'],
 debrief:'At 100 operations per second and 0.2 seconds per connection, mean occupancy is 20. Four extra slots supply the margin. Isolation can leave capacity idle when only one workload is busy.',
 recall:['Why separate admission queues as well as connection pools?','A shared queue or dispatcher can still let one blocked workload starve another.'],
 ref:['Azure bulkhead pattern','https://learn.microsoft.com/en-us/azure/architecture/patterns/bulkhead']
},
{
 id:'design-context',title:'A receipt trace becomes three unrelated trees',topic:'OpenTelemetry',stage:3,
 brief:'Join an API call, its queue publish and a single-message receipt worker into one trace. A worker thread handles many unrelated orders. No context may leak between them.',
 lesson:'Trace context carries the trace identity and current parent across process boundaries. A producer injects context into a carrier such as message metadata. A consumer extracts it, creates its own span and limits the active context to that operation.',
 inspect:[['Gateway trace','trace T1\nAPI span A → publish span P\nRecorded outgoing metadata: order_id=84 only'],['Worker trace','order 84 process span W starts trace T2\norder 85 sometimes inherits W\nWorker pool reuses threads.'],['Lab contract','One message per processing span.\nBoth clients support the same trace propagator.\nParent required: the matching publish span.']],
 fix:[
  ['Outgoing carrier','Inject active publish context into each message’s metadata',['Copy order_id into trace ID','A business key does not encode the trace parent or flags.'],['Inject API context before the publish span starts','The process would miss the required publish parent.']],
  ['Consumer span','Extract message context and start a new child span',['Start a fresh root at the worker','The trace still splits at the queue.'],['Reuse P as the worker span ID','Distinct operations need distinct span identities.']],
  ['Worker cleanup','End span and restore prior context even on failure',['Restore context only on success','A failed message can contaminate the next task.'],['Keep the last extracted context as thread default','Unrelated work can inherit an obsolete parent.']]
 ],
 verify:['Process two unrelated messages on the same thread with the first failing, then inspect both parent chains','Count received messages','Check whether both logs include an order number'],
 debrief:'Order 84 now forms A → P → W inside T1. For a batch of unrelated incoming messages, multiple span links may describe causality better than one parent.',
 recall:['What two propagation operations cross a queue boundary?','Inject the producer context into the message carrier and extract it on receipt.'],
 ref:['OpenTelemetry context propagation','https://opentelemetry.io/docs/concepts/context-propagation/']
},
{
 id:'design-autoscale',title:'A CPU request edit changes replica count',topic:'Horizontal autoscaling',stage:3,
 brief:'Predict two recommendations from a Kubernetes CPU utilization autoscaler. Load and observed CPU usage stay unchanged. Explain why increasing a request for scheduling can alter scaling behavior.',
 lesson:'CPU utilization is measured against requested CPU. In the simplified complete-metric case, desired replicas are the current count times current utilization divided by target utilization, rounded up. Apply the configured bounds afterward.',
 inspect:[['Workload','6 ready Pods, one container each\nEach uses 300m CPU\nOld request 400m, proposed request 800m'],['HPA','target averageUtilization 50%\nminReplicas 5, maxReplicas 12'],['Simulation','Compare independent snapshots at six replicas.\nAll metrics present. No stabilization delay or rate cap.\nBoth ratios outside tolerance.']],
 fix:[
  ['Old utilization and recommendation','75%, 9 replicas',['50%, 6 replicas','The actual 300m is three quarters of the 400m request.'],['75%, 8 replicas','Six times 75 divided by 50 equals nine.']],
  ['Proposed utilization and bounded recommendation','37.5%, 5 replicas',['37.5%, 4 replicas','Round 4.5 up, then respect the minimum of five.'],['75%, 9 replicas','The larger request halves the utilization percentage.']],
  ['Review decision','Replay throughput, saturation and latency at the lower replica count',['Approve because reported utilization fell','Changing the denominator did not reduce absolute work.'],['Remove requests entirely','The utilization metric would lack its required denominator.']]
 ],
 verify:['Compare controlled snapshots and then observe a live-model feedback cycle after load redistributes','Compare only CPU limits','Check that maxReplicas remains 12'],
 debrief:'The two recommendations describe snapshots. Once the replica count changes, per-Pod load can change too. Review scheduling requests and autoscaling policy together.',
 recall:['What is the denominator for CPU utilization in a resource-based Kubernetes HPA?','Requested CPU for the relevant containers.'],
 ref:['Kubernetes HPA algorithm','https://kubernetes.io/docs/concepts/workloads/autoscaling/horizontal-pod-autoscale/']
},
{
 id:'design-partitions',title:'Four extra consumers do no work',topic:'Kafka partitions',stage:3,
 brief:'Remove sustained consumer lag without breaking per-account order. The partition count must remain four. A hot store contains many independent accounts and no account exceeds 20 messages per second.',
 lesson:'Within one ordinary Kafka consumer group, a partition has a single assigned consumer at a time. Keys can keep related records in partition order. Parallelism depends on both partition count and how keys distribute traffic.',
 inspect:[['Partition arrivals per second','p0 180   p1 40   p2 40   p3 40\nCapacity per assigned consumer 100/s.\nOne consumer per partition, four more idle.'],['Producer','Current key store_id.\nAccount IDs globally unique.\nReplay by account key gives p0 80, p1 75, p2 70, p3 75 per second.'],['Cutover contract','A short publish pause is available.\nOld and new events for an account must never be processed out of order.']],
 fix:[
  ['Existing lag growth','80 messages/s on p0',['0 because fleet capacity is 400/s','Unused capacity on p1–p3 cannot process p0 directly.'],['180 messages/s on p0','Its consumer still completes 100 per second.']],
  ['New partition key','account_id',['Fresh random per event','The same account can arrive on different partitions.'],['store_id with eight more consumers','The hot partition still has only one assigned consumer in the group.']],
  ['Transition','Pause publication, drain and checkpoint old partitions, switch key, resume',['Switch keys while old records are queued','New records can overtake old ones on another partition.'],['Start another consumer group on old data','A separate group would read its own copy of the stream.']]
 ],
 verify:['Replay skewed traffic across the cutover and check per-account sequences and lag on all four partitions','Compare group member count','Measure only aggregate consumer throughput'],
 debrief:'The replay suggests a maximum partition arrival rate of 80/s, below the measured 100/s capacity. Monitor skew because future account traffic can change the distribution.',
 recall:['Why do extra group members become idle when partitions are occupied?','A partition is assigned to one consumer within that ordinary consumer group at a time.'],
 ref:['Apache Kafka introduction','https://kafka.apache.org/41/getting-started/introduction/']
},
{
 id:'design-tail',title:'Error traces lose their successful parents',topic:'Trace sampling',stage:3,
 brief:'Keep complete traces that contain any error. All spans arrive within eight seconds of the first span. Size a tail sampler for a 10-second decision wait with 25% extra active-trace capacity.',
 lesson:'Head sampling can discard data before the final outcome is known. Tail sampling waits for more of the trace before deciding. The deciding collector needs the related spans together and enough memory to hold undecided traces.',
 inspect:[['Traffic','400 new traces/s, steady\n10-second wait after first span\nOne sampler holds this entire stream for sizing.'],['Current pipeline','Applications keep 10% at trace start.\nForwarder spreads individual spans round-robin across collectors.\nCollector keeps traces with error spans.'],['Target','All error traces retained with parent context.\nIndependent capacity limit measured in active traces, not individual spans.']],
 fix:[
  ['Application capture','Forward every trace to the sampling tier',['Keep only 10% at the head','Some failures never reach the tail sampling decision.'],['Forward only spans marked error','The successful parent operations disappear.']],
  ['Routing to decision workers','Route consistently by trace ID',['Round-robin individual spans','Parts of the same trace can reach different decision workers.'],['Route by originating service','A distributed trace often crosses several services.']],
  ['Active trace capacity','5000',['4000','This covers the base ten-second wait without the required margin.'],['400','This stores only one second of arrivals.']]
 ],
 verify:['Inject late errors at eight seconds and check complete parent chains and sampler evictions under load','Count exported error spans only','Check that one fast successful trace is dropped'],
 debrief:'The model holds 4,000 undecided traces plus 1,000 spare. Actual memory depends on the number and size of spans, so validate bytes and late arrivals before deployment.',
 recall:['Why route by trace ID before distributed tail sampling?','One decision worker needs the related spans to evaluate and retain a complete trace.'],
 ref:['OpenTelemetry sampling','https://opentelemetry.io/docs/concepts/sampling/']
}
]);

casesFor('design', [
{
 id:'design-load-model',title:'The busiest test sends fewer requests',topic:'Load testing',stage:4,
 brief:'Recreate a ticket launch against a local simulator with 80 independent arrivals per second for 60 seconds. During the slowdown requests take 1.5 seconds. Prevent the generator itself from hiding missed work.',
 lesson:'In a closed model each virtual user waits for its previous iteration to finish. When the service slows, arrivals also slow. An open model schedules arrivals independently, but still needs enough available users to start the requested work.',
 inspect:[['Original trial','40 users, one request per iteration, no pause\nBaseline 0.5 s → about 80 starts/s\nSlow period 1.5 s → about 27 starts/s'],['Generator budget','Preallocate for worst measured occupancy plus 20%.\nOne in-flight iteration per virtual user.\nLocal generator supports 160 users.'],['Acceptance','Exactly 4800 scheduled starts, no dropped iterations.\nRecord completions after the minute until in-flight work drains.']],
 fix:[
  ['k6 workload model','constant-arrival-rate, 80 per second',['constant-vus, 40 users','This reproduces the original feedback loop.'],['constant-vus, 120 users','At the fast baseline this can generate about 240 starts per second.']],
  ['Minimum preallocated users with margin','144',['96','This applies 20% to requests per second without accounting for duration.'],['120','This covers the slow occupancy but has no spare users.']],
  ['Trial validation','Reconcile scheduled starts, actual starts, drops and eventual outcomes',['Measure only successful response times','Requests that never started disappear from the graph.'],['Count responses received by second 60 only','Some correctly started iterations finish after the arrival window.']]
 ],
 verify:['Slow the simulator mid-run and require 80 starts/s, zero drops and 4800 eventual outcomes','Check the latency chart improves when service slows','Run only the fast baseline'],
 debrief:'80 × 1.5 gives 120 busy users. The 24-user margin helps the generator absorb timing variation. A failed load delivery invalidates conclusions about the target rate.',
 recall:['What can a closed load model hide during a slowdown?','Waiting users generate fewer new arrivals, reducing offered pressure just as latency rises.'],
 ref:['Grafana k6 workload models','https://grafana.com/docs/k6/latest/using-k6/scenarios/concepts/open-vs-closed/']
},
{
 id:'design-watermark',title:'A late scanner changes the hourly count',topic:'Event-time windows',stage:4,
 brief:'A parcel dashboard publishes an initial ten-minute count and accepts corrections for three minutes of watermark progress. Keep a visible audit of events that arrive after the window is retired.',
 lesson:'Event time describes when a parcel was scanned. A watermark represents estimated progress through event time. Late-data handling depends on the watermark when a record arrives. Accumulating panes emit the updated total again after an accepted correction.',
 inspect:[['Lab policy','Window [10:00,10:10)\nInitial output when watermark reaches 10:10.\nAccept late scans until watermark reaches 10:13, then audit separately.\nEmit after each accepted late scan.'],['Trace','A event 10:02, B event 10:09 received before initial output\nC event 10:08 arrives at watermark 10:11\nD event 10:07 arrives at watermark 10:14\nE event 10:10 arrives before initial output'],['Sink','One current count per site and window.\nAccumulating pane revisions increase monotonically.\nLate audit is separate from the live count.']],
 fix:[
  ['Window assignment','By event time, E belongs to the next window',['By arrival clock','C would be assigned to the wrong business window.'],['Include E in the first window','The first window excludes its ending instant.']],
  ['Emissions and audit','Initial 2, correction 3, audit D',['Initial 2, correction 4','D arrives after retirement.'],['Initial 3, correction 4','This includes the 10:10 boundary in the wrong window.']],
  ['Sink operation','Replace by site and window only for newer revisions',['Add each accumulating pane to the total','The first two scans would contribute twice.'],['Keep the first pane forever','The accepted correction never reaches the dashboard.']]
 ],
 verify:['Replay the initial pane after correction and verify live count 3, D audited and E in next window','Count all physical events together','Check only the initial pane'],
 debrief:'The sink has a current answer without adding repeated totals. An audit path makes the cost of a short lateness window measurable.',
 recall:['Why should an accumulating correction usually replace the prior pane?','It already includes earlier accepted events in the same window.'],
 ref:['Apache Beam programming guide','https://beam.apache.org/documentation/programming-guide/']
},
{
 id:'design-fence',title:'A paused leader overwrites the new schedule',topic:'Fencing tokens',stage:4,
 brief:'Two schedulers share an expiring lease for each campus. An old request arrives after the new leader has already committed. Reject stale writes even when a network delay outlasts the lease.',
 lesson:'A fencing token is an increasing generation issued when leadership changes. A protected store can remember the largest accepted generation and check it when mutating state. Checking only at the client leaves a gap between that check and the actual write.',
 inspect:[['Timeline','A holds campus N generation 41 and sends revision R1. Network delays it.\nB acquires 42 and commits R2.\nR1 arrives after R2.'],['Store contract','Atomic conditional update available per campus.\nMultiple writes per generation allowed with strictly increasing sequence.\nThe last accepted pair for N is (42,3).'],['Candidate writes','N (41,99) delayed old leader\nN (42,4) new update\nN (42,3) duplicate\nS has independent generation 7.']],
 fix:[
  ['Ordering key','Per-campus (generation, sequence), generation first',['Sequence alone','Old sequence 99 could defeat current sequence 3.'],['One global generation across campuses','A high generation on N can block valid changes on S.']],
  ['Enforcement','Atomically compare and advance the stored pair with the write',['Check lease at sender before sending','A message can be delayed after the check.'],['Read the pair, then write without a condition','Two writers can race between the separate operations.']],
  ['Accepted N update','(42,4) only',['(41,99) and (42,4)','Generation 41 has already been superseded.'],['Both generation 42 writes','The pair (42,3) has already been committed.']]
 ],
 verify:['Delay A through B’s commit, replay B’s last pair and confirm N advances only to (42,4) while S remains independent','Check that only one process believes it is leader','Test requests arriving strictly in order'],
 debrief:'The resource rejects old generations after observing the newer one. A fencing token alone does not tell the resource that an unseen newer lease exists.',
 recall:['Where must a fencing check happen to reject a delayed stale write?','At the protected resource, atomically with the state change.'],
 ref:['Hazelcast FencedLock','https://docs.hazelcast.com/hazelcast/latest/data-structures/fencedlock']
},
{
 id:'design-compensate',title:'The final leg of a trip is unavailable',topic:'Compensating transactions',stage:4,
 brief:'A trip workflow reserved rail and lodging before the ferry failed permanently. Unwind only this trip. A hotel cancellation reply was lost and the rail provider is temporarily unreachable.',
 lesson:'A compensating action reverses a particular business effect. Restoring an old shared snapshot can erase concurrent work. A durable workflow records each step and resumes unfinished reversals, which must tolerate repeated attempts.',
 inspect:[['Trip T8 ledger','rail R71 confirmed\nhotel H22 confirmed\nferry rejected before reservation\nHotel cancel operation T8-H sent, reply timed out.'],['Provider rules','Hotel supports lookup by cancellation operation ID and repeat with same ID.\nRail accepts cancel by reservation ID with stable request key.\nNo dependency between cancellations.'],['Concurrent activity','Another trip T9 booked the same hotel class after T8.\nRail support escalation after three failed attempts.\nNo whole-provider rollback allowed.']],
 fix:[
  ['Hotel recovery','Look up T8-H and reuse that key if cancellation is still required',['Send a fresh cancellation operation blindly','The original may already have succeeded.'],['Restore the room count from before T8','That count ignores T9’s legitimate booking.']],
  ['Rail and ferry','Cancel R71 with a stable key, no ferry reversal',['Cancel every reservation for the travel date','Other trips would be affected.'],['Send an invented ferry cancellation','The rejected step created no reservation to reverse.']],
  ['Workflow status','Persist per-step outcomes, escalate rail after three failures, remain pending until reconciled',['Mark trip fully unwound when requests are sent','The rail reservation could still be active.'],['Repeat every reversal from scratch after a crash','Completed operations would be retried without checking prior outcomes.']]
 ],
 verify:['Lose the hotel reply, restart mid-recovery and verify T9 survives, H22 cancels once and rail remains tracked','Check the ferry rejection message','Check only the local trip status'],
 debrief:'Compensation is a workflow with its own failure modes. Record outstanding obligations explicitly and close only when each provider outcome is known.',
 recall:['Why avoid restoring an old shared snapshot during compensation?','It can undo other valid changes that occurred after the original action.'],
 ref:['Azure compensating transactions','https://learn.microsoft.com/en-us/azure/architecture/patterns/compensating-transaction']
},
{
 id:'design-drain',title:'A routine replacement cuts off live uploads',topic:'Graceful shutdown',stage:4,
 brief:'Plan the shortest whole-second Pod termination budget meeting the measured drain schedule plus five seconds of margin. Preserve accepted uploads and stop accepting new work after routing converges.',
 lesson:'For this single-container Pod the termination grace clock starts before the preStop hook. The normal termination signal follows the hook. Time spent waiting in the hook therefore reduces the remaining time for application shutdown.',
 inspect:[['Measured timeline','t=0 preStop marks draining, starts route withdrawal\nOld routes can send new uploads for 8 s.\nHook waits 8 s while app serves stragglers.\nAt TERM stop new admissions.'],['Application','A final accepted upload can take another 24 s.\nAfter all complete, flush takes 3 s.\nRequired margin 5 s. No sidecars.'],['Current events','terminationGracePeriodSeconds: 30\nLast request arrives near t=8\nContainer killed around t=30; truncated file.']],
 fix:[
  ['Application TERM handler','Stop new admissions, finish accepted work, flush then exit',['Exit when TERM arrives','An accepted upload may still have 24 seconds remaining.'],['Keep admitting until all uploads finish','Continued arrivals can prevent the drain from ending.']],
  ['Grace period','40 seconds',['32 seconds','This omits the flush and five-second margin.'],['35 seconds','This fits the measured work with no margin.']],
  ['Acceptance boundary','Measure final successful admission and completed response per upload',['Use only endpoint removal time','Existing or delayed routes can still send requests.'],['Use only Pod deletion time','A fast exit can mask aborted work.']]
 ],
 verify:['Send an upload just before second 8, try another after TERM and confirm first completes, second is declined and flush finishes before timeout','Delete an idle Pod','Confirm a replacement is ready'],
 debrief:'The measured worst path is 8 + 24 + 3 seconds plus five seconds of margin. Recheck the bound when routing delays or upload limits change.',
 recall:['Does Kubernetes normally grant a fresh full grace period after preStop?','No. Hook time uses the same termination grace budget.'],
 ref:['Kubernetes Pod termination','https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/']
}
]);

projects.push(
{
 id:'delivery-kit',path:'delivery',title:'Build a reproducible offline installation kit',duration:'4 weeks · 26–34 hours',
 requires:['delivery-shebang','delivery-matrix','delivery-image-index','delivery-shards','delivery-cache-branches'],
 brief:'Field technicians receive an offline diagnostic bundle for three platforms. Build a local packaging command and a separate acceptance checker with Python’s standard library. Treat launcher text as a fixture, never executable code. Distinguish a simulated platform check from a native run.',
 evidence:'release=7.4 run=17 attempt=2\ntarget         entry          bytes (interpret escapes)\nwindows_amd64  run.cmd        @echo off\\necho ready\\n\ndarwin_arm64   run.sh         #!/bin/sh\\r\\necho ready\\r\\n\nlinux_amd64    run.sh         #!/bin/sh\\necho ready\\n\nshared         help.txt       Kit 7.4\\nCafé\\n\nexclude        scratch.log    NOT_FOR_KIT\\n\nRequired checks per platform: layout, text, manifest, roundtrip\nShards: A=layout,text  B=manifest,roundtrip',
 milestones:[
  {
   title:'Write the compatibility contract',
   task:'Create a fixture loader and support manifest. Decode only the displayed line endings. Encode text as UTF-8. Normalize Windows launcher lines to CRLF and all other files to LF.',
   proof:'Print escaped byte samples, expected filenames and normalized target names for all three bundles.',
   rubric:['The matrix has exactly three distinct targets.','The two shell launchers normalize to identical bytes.','Café survives decoding and re-encoding.']
  },
  {
   title:'Package deterministic archives',
   task:'Produce one ZIP per target with its launcher, help.txt and a manifest listing target, release and the two payload lengths. Control member order, timestamps and archive metadata.',
   proof:'Build twice from different temporary folders with shuffled inputs and different modification times. Compare archive bytes.',
   rubric:['Each archive contains exactly three unique relative paths.','Both builds are byte-identical per target.','Neither scratch.log nor its marker appears in any extracted content.']
  },
  {
   title:'Build an independent inspector',
   task:'Read finished archives without invoking the packager. Evaluate the four named checks against the original contract. Include a negative fixture for each check.',
   proof:'Show failures for an extra file, an incorrect line ending, a wrong platform field and altered help text of equal byte length.',
   rubric:['All twelve baseline checks pass.','Each faulty copy trips the intended check.','The inspector never executes launcher content.']
  },
  {
   title:'Separate the test shards',
   task:'Run the two shards per target as isolated local processes. Save JSON results under unique run, attempt, platform and shard directories. Capture a process failure before it can write results.',
   proof:'Submit a directory listing and evidence of one interrupted worker followed by a complete new attempt.',
   rubric:['The healthy attempt has six reports.','Each report names its two expected checks exactly once.','An interrupted shard leaves its attempt incomplete.']
  },
  {
   title:'Gate the combined result',
   task:'Create an acceptance command that verifies expected identities before counting passes. Record rejection reasons for missing, repeated, stale and failed evidence. Require every expected check to pass.',
   proof:'Substitute an older successful report for a failed one, then replace a missing Linux B with a second Windows B.',
   rubric:['Both substitutions fail despite twelve apparent results.','A genuine failure blocks acceptance.','A complete single attempt passes regardless of arrival order.']
  },
  {
   title:'Rehearse the field handoff',
   task:'Run everything from a clean local folder. Write an operator guide covering rebuild, evidence inspection and native smoke tests still owed for platforms unavailable to you.',
   proof:'Export the guide, acceptance report, commands and a change log for a patch to help.txt.',
   rubric:['One documented command rebuilds and evaluates the kit.','The patch updates every target’s help content.','Native observations and fixture-based checks are labeled separately.']
  }
 ],
 twist:'A second Windows launcher arrives as RUN.CMD while run.cmd is still present. Linux test jobs accept both names. Show how to reject the ambiguous bundle before archive creation.',
 review:'Check target-specific filename rules before writing the ZIP. Preserve both source names in the rejection record, leave the prior bundle intact and rerun every affected shard after correction.'
},
{
 id:'cloud-lab-planner',path:'cloud',title:'Build a local planner for classroom networks',duration:'4 weeks · 28–36 hours',
 requires:['cloud-subnet','cloud-vars','cloud-unknown-keys','cloud-provider-map','cloud-lock-platform'],
 brief:'A training team needs repeatable VPC subnet plans for short courses. Build a local declarative planner, state simulator and change reviewer using Python and JSON. Model the stated AWS address rules without credentials, provider downloads or network calls.',
 evidence:'Pool 10.46.0.0/24 in primary region. Five reserved IPv4 addresses per subnet.\nname   desktops   dual-address appliances   extra addresses   zone\naudio  18         2                         6                 a\ncad    24         1                         1                 b\nvideo  46         3                         8                 a\nUse one subnet per course. Prefixes /28 through /24.\nAssign by descending block size, then name. Use lowest aligned fit.\nExisting reservation 10.46.0.224/27. No overlap. Revision 11.\nEvery subnet needs one monitor referencing its generated subnet ID.',
 milestones:[
  {
   title:'Validate the request',
   task:'Build a parser with explicit units and required fields. Use permanent course names as logical keys. Reject duplicate names, unsupported zones, negative counts and fractional devices.',
   proof:'Provide normalized JSON and four failing input tests. Show address demand separately from the hardware count.',
   rubric:['Audio requires 28 addresses.','CAD requires 27 and video requires 60.','Rejected inputs leave revision 11 unchanged.']
  },
  {
   title:'Allocate aligned networks',
   task:'Use integer address arithmetic or Python ipaddress to find the smallest suitable block for each course. Reserve existing ranges before allocation. Report remaining assignable capacity inside each new block.',
   proof:'Export a placement table and a test that reverses the input order.',
   rubric:['Video uses 10.46.0.0/25, audio uses 10.46.0.128/26.','CAD takes 10.46.0.192/27 with zero spare assignable addresses.','All four blocks are disjoint and input order has no effect.']
  },
  {
   title:'Separate planning from generated IDs',
   task:'Build a change graph with one subnet and monitor per course. Give the monitor a reference to its own pending subnet. Resolve IDs only inside a simulated execution step.',
   proof:'Submit the pre-execution plan and resulting state with one unique generated ID per subnet.',
   rubric:['The initial plan contains three subnet and three monitor creates.','Every monitor resolves to the correct course.','Planning again against the new state produces no changes.']
  },
  {
   title:'Guard the target and revision',
   task:'Add primary and recovery profiles to the simulator. Record planned profile, state revision and request content. Refuse to execute when any differs from the approved plan.',
   proof:'Try an accidental recovery profile, a changed input file and an unrelated reservation added after review.',
   rubric:['All three stale or misdirected plans fail.','Each refusal identifies the conflicting field.','Rejected work leaves the current state byte-for-byte unchanged.']
  },
  {
   title:'Handle exhaustion and interrupted writes',
   task:'Increase CAD by one desktop. Forbid changes to live assignments or the reservation. Model a separate interrupted save using a temporary file and atomic replacement in the same directory.',
   proof:'Explain the new prefix demand and show both failure transcripts alongside the last usable state.',
   rubric:['CAD now needs 28 usable addresses and at least a /26.','The exhausted pool produces a blocked plan without silent relocation.','The interrupted write leaves a parseable prior revision.']
  },
  {
   title:'Deliver a repeatable review',
   task:'Document a single local replay command and generate a reviewer summary with region, zone, changes, address margins, state revision and outstanding decisions.',
   proof:'Run from a clean folder twice. Supply test counts and compare the two summaries after excluding explicit execution IDs.',
   rubric:['A clean replay reproduces all baseline assignments.','The reviewer sees the exhausted-course warning.','The guide explains how a rejected plan is regenerated and reviewed.']
  }
 ],
 twist:'A new reservation of 10.46.0.64/26 is discovered inside the planned video range before the first simulated apply. Recompute from revision 12 with both reservations fixed.',
 review:'Reject the revision 11 plan. Neither aligned /25 remains entirely available. Report fragmentation and the need for a revised pool or approved reservation change without generating a partial deployment.'
}
);

projects.push(
{
 id:'data-history',path:'data',title:'Reconstruct a year of equipment assignments',duration:'5 weeks · 30–40 hours',
 requires:['data-time-window','data-multiplication','data-frame','data-fk-pool','data-wal-copy'],
 brief:'A college wants printer usage attributed to the department that owned each machine when it printed. Build a local SQLite warehouse with Python, reproducible historical corrections, audit reports and a tested restore procedure. Use only the fictional identifiers below.',
 evidence:'assignment_id,printer,department,start_utc,end_utc\na1,P1,Arts,2025-01-01,2025-07-01\na2,P1,Media,2025-07-01,\na3,P2,Arts,2025-02-01,2025-12-01\n\njob_id,printer,instant_utc,pages\nj1,P1,2025-06-30T23:59:59Z,20\nj2,P1,2025-07-01T00:00:00Z,7\nj3,P1,2025-07-01T00:00:00Z,7\nj4,P2,2025-01-31T11:00:00Z,9\nj5,P2,2025-11-30T20:00:00Z,6\nj6,P2,2025-12-01T00:00:00Z,11\nj3,P1,2025-07-01T00:00:00Z,7\n\nDates mean midnight UTC. Blank end means open. Ends are exclusive.',
 milestones:[
  {
   title:'Create a constrained import',
   task:'Load raw rows into staging before normalizing UTC timestamps and enforcing keys and positive page counts. Keep original line numbers. Deduplicate exact job replays and isolate conflicting repeats.',
   proof:'Show the baseline counts and an extra import with a second j2 carrying 8 pages.',
   rubric:['Seven job lines produce six distinct jobs.','The six valid jobs total 60 pages.','The conflicting j2 triggers a documented review without rewriting its earlier value.']
  },
  {
   title:'Validate the assignment timeline',
   task:'Build a query that identifies overlapping intervals for the same printer, including open intervals. Reject invalid ranges before publishing. Track gaps separately from overlaps.',
   proof:'Inject a P1 interval spanning June 29 through July 2 and a second open interval. Compare with the unmodified timeline.',
   rubric:['Adjacent a1 and a2 do not overlap.','Both injected defects are detected.','An unassigned time for P2 remains representable.']
  },
  {
   title:'Attribute by event time',
   task:'Join each job to a matching printer and time range. Preserve unknown ownership as a separate category. Produce monthly and annual totals and prove no join multiplied a job.',
   proof:'Submit per-job attribution and a reconciliation between raw accepted pages and all reporting categories.',
   rubric:['Arts receives 26 pages and Media 14.','The 20 unassigned pages belong to j4 and j6.','Both July jobs remain separate despite equal timestamps and sizes.']
  },
  {
   title:'Apply a late ownership correction',
   task:'In one transaction move the P1 transfer to July 2. Record the previous and new assignment boundaries and the affected job IDs. Inject a failure after the first boundary edit.',
   proof:'Show the rollback report followed by the successful before-and-after comparison.',
   rubric:['A failed edit leaves the original ownership intact.','Only j2 and j3 change departments.','Corrected totals are Arts 40, Media 0 and unassigned 20.']
  },
  {
   title:'Measure at scale',
   task:'Generate at least 100,000 synthetic jobs with a fixed seed in a separate database. Compare query plans and timings before and after an index designed for your report filters.',
   proof:'Provide the generator, result reconciliation, query plans and median times from five runs per configuration.',
   rubric:['The generated input is reproducible.','Both versions return identical attribution totals.','The analysis explains the measured read and storage tradeoff even if speed does not improve.']
  },
  {
   title:'Prove a portable restore',
   task:'Back up the corrected fixture through SQLite’s online backup facility. Restore in a separate folder without the original files. Rebuild both reports from the restored database.',
   proof:'Document the recovery command, integrity checks and comparison with the corrected report and audit history.',
   rubric:['The restored database passes integrity and foreign key checks.','All 60 pages and the transfer correction reconcile.','A second import of the original jobs adds no new usage.']
  }
 ],
 twist:'A late record assigns P2 to Music from January 1 through February 1, 2025. Run the correction workflow again and report which historic monthly report must be reissued.',
 review:'Only j4 moves, adding nine January pages to Music. The eleven December pages remain unassigned. Retain the previous report revision and explain why the adjacent February boundary does not create an overlap.'
},
{
 id:'design-lanes',path:'design',title:'Stress-test a festival reservation service',duration:'5 weeks · 30–42 hours',
 requires:['design-gauge','design-bucket','design-occupancy','design-bulkhead','design-load-model'],
 brief:'Build an offline discrete-event simulator for a festival launch. A shared worker pool serves reservations and optional image previews. Compare a shared pool with protected lanes under identical demand, then defend a release decision using measured outcomes. A local script with a simulated integer clock is enough.',
 evidence:'Generate one batch at each whole second t=0 through t=59.\nReservations: 4 per batch, service time 1 s.\nPreviews: 3 per batch, service time 1 s unless started at 20 <= t < 40, then 5 s.\nTotal slots 10. A job holds one slot until completion.\nAt each tick finish work, append arrivals, then dispatch. Drain after t=59.\nShared baseline: FIFO, reservations before previews in each new batch.\nProtected design: 5 slots per lane, no borrowing. FIFO within each lane.\nReservation goal: at least 99% complete within 2 s from arrival. No lost reservations.\nPreview fallback variant: replace a preview with a placeholder after 2 s waiting, before dispatch.',
 milestones:[
  {
   title:'Create a fixed arrival trace',
   task:'Generate unique IDs, arrival times and kinds without consulting worker state. Store the trace as a reusable fixture. Add a fast-only mode for calibration.',
   proof:'Show the first, middle and last batches and reconcile scheduled arrivals by kind.',
   rubric:['There are 240 reservations and 180 previews.','No job ID repeats.','Arrival timestamps remain identical when service slows.']
  },
  {
   title:'Implement the event loop',
   task:'Record arrival, start and finish for each job. Enforce the slot limit and event ordering. Keep draining until all accepted jobs finish. Write assertions for impossible states.',
   proof:'Show a hand trace of three ticks plus the entire fast-only result.',
   rubric:['Fast-only mode finishes 420 jobs by t=60.','No tick exceeds ten occupied slots.','Every fast-only request has elapsed time one second.']
  },
  {
   title:'Measure shared-pool interference',
   task:'Activate the five-second preview stall. Chart queue depth, occupied slots and wait time by kind. Compute reservation success using all scheduled reservations as the denominator.',
   proof:'Show ticks around the slowdown and recovery, the worst reservation delay and the exact number missing the target.',
   rubric:['Preview duration depends on start time.','At least one reservation misses the two-second target.','All 420 jobs eventually reconcile in the baseline.']
  },
  {
   title:'Isolate reservations',
   task:'Implement protected lanes under the same arrival trace. Compare reservation outcomes and preview cost. Count unused slots when one lane waits and the other has room.',
   proof:'Submit a table with success fraction, maximum queue depth per lane, final completion time and idle capacity.',
   rubric:['All 240 reservations finish within one second.','No preview uses a reserved slot.','The comparison quantifies a cost of isolation.']
  },
  {
   title:'Bound the optional queue',
   task:'Add the preview fallback to protected lanes. Record placeholder decisions as a separate outcome. Test exactly one and two seconds of waiting and never cancel work already running.',
   proof:'Trace a placeholder decision and reconcile all previews against completed work plus fallbacks.',
   rubric:['No preview starts after waiting two seconds or more.','All 180 previews have exactly one terminal outcome.','Reservation results remain unchanged.']
  },
  {
   title:'Write the release review',
   task:'Generate a repeatable report for all three designs. Add two sensitivity runs with different slowdown lengths. Include a small regression suite and explain which assumptions need a real load test.',
   proof:'Provide a replay command, a chart or table, and an approval or hold recommendation tied to the stated goal.',
   rubric:['The release decision uses the 99% and no-loss requirements.','Every configuration reports scheduled demand and terminal outcomes.','Both sensitivity runs are reproducible from recorded parameters.']
  }
 ],
 twist:'During seconds 25 through 34 inclusive, reservations instead arrive eight per second. Keep ten total slots. Find the smallest fixed reservation allocation that meets the original goal while retaining at least one preview slot.',
 review:'Sweep allocations and report failures as counts and fractions over 280 reservations. Seven reservation slots accumulate ten waiting jobs by the end of the burst. Eight allow every reservation to start immediately. Quantify the extra preview fallbacks before recommending the change.'
}
);
