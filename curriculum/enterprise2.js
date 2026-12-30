// Independent incident simulations. All people, inventory and event records are fictional.
casesFor('systems', [
{
 id:'systems-extension',title:'A spreadsheet opens as a report',topic:'Windows defaults',stage:1,
 brief:'An analyst double-clicks a daily export and gets a read-only report viewer. Restore the usual editing workflow for this profile. Keep the viewer for archived reports.',
 lesson:'Windows associates a file extension with a default application. Opening a file from inside another program can test compatibility before changing the default. A renamed file keeps its original bytes.',
 inspect:[['Explorer details','Today.csv   CSV File\nArchive.pdf   PDF File'],['Open with','Today.csv → Grid: 42 rows, edit OK\nToday.csv → Reader: text preview'],['Default apps','.csv   Reader\n.xlsx  Grid\n.pdf   Reader']],
 fix:[
 ['File association','.csv',['.xlsx','This mapping already opens workbooks correctly.'],['.pdf','This changes the archive workflow.']],
 ['Default app','Grid',['Reader','Reader opens the preview again.'],['Notes','Text editing loses the requested table view.']]
 ],
 verify:['Double-click both samples and test an edit on a CSV copy','Launch Grid from Start','Check the extension of a workbook'],
 debrief:'The edit test isolated the association from the document. Save the test separately because a CSV export cannot retain every spreadsheet feature.',
 recall:['What does opening the same file in a second app isolate?','Whether a suitable app can handle its contents independently of the default association.'],
 ref:['Microsoft • Default apps','https://support.microsoft.com/en-us/windows/apps/change-default-apps-in-windows']
},
{
 id:'systems-layout',title:'The wrong letters return in one document',topic:'macOS input',stage:1,
 brief:'On a shared Mac, switching back to a coding worksheet changes what two keys type. Keep both keyboard layouts installed and let the student change layouts manually.',
 lesson:'The input source maps physical keys to characters. macOS can remember the input source used in a document and switch when that document becomes active. Keyboard Viewer shows the current mapping.',
 inspect:[['Typing test','Same key positions\nNotes → a q\nWorksheet → q a'],['Keyboard Viewer','ABC: a q\nFrench: q a\nBoth sources installed'],['Text Input','Automatically switch to a document’s input source: On\nCorrect spelling automatically: Off']],
 fix:[
 ['Source for the worksheet','ABC',['French','The mapped positions stay reversed.'],['Add another French layout','A second mapping adds a choice without selecting the required one.']],
 ['Switch policy','Turn off document switching',['Enable spelling correction','Key positions change before spelling checks.'],['Remove French','Language class still needs this source.']]
 ],
 verify:['Switch windows twice, type a q and test manual French input','Check the Caps Lock light','Open the worksheet without typing'],
 debrief:'The symptom followed document focus. A manual switch now lasts across windows until the student changes sources again.',
 recall:['Which Mac tool shows how a layout maps the physical keys?','Keyboard Viewer for the active input source.'],
 ref:['Apple • Input Sources settings','https://support.apple.com/guide/mac-help/mchl84525d76/mac']
},
{
 id:'systems-binary',title:'The build machine reports an old version',topic:'Linux shell',stage:1,
 brief:'A Linux training job needs Atlas 4.2. Older labs share the account and depend on 3.8. Pin only this job to the installed stable release.',
 lesson:'Bash searches PATH directories in order for an external command without a slash. An absolute executable path selects one file directly. The launcher may supply a different PATH from an interactive shell.',
 inspect:[['Job transcript','PATH=/usr/bin:/opt/atlas/bin\natlas --version → 3.8'],['Package list','/usr/bin/atlas 3.8\n/opt/atlas/bin/atlas 4.2\n/opt/preview/atlas 4.3-rc'],['Launch points','lab-old → inherited PATH\nlab-new → editable command\nShell profile → interactive users']],
 fix:[
 ['Executable','/opt/atlas/bin/atlas',['atlas','The first PATH match is still 3.8.'],['/opt/preview/atlas','A release candidate is outside the required version.']],
 ['Change location','lab-new command',['Shared PATH order','Older jobs may pick the new binary.'],['Interactive shell profile','The launcher never reads this file.']]
 ],
 verify:['Run both jobs and compare the two version lines','List installed files','Reopen a terminal and check PATH'],
 debrief:'The absolute path makes selection explicit. Record the dependency so the next package move includes a launcher update.',
 recall:['When does Bash search PATH for an external program?','When the command name contains no slash. A path with a slash selects a location directly.'],
 ref:['Linux manual • Bash command search','https://man7.org/linux/man-pages/man1/bash.1.html']
},
{
 id:'systems-restore',title:'Recover an earlier cut of a video',topic:'Time Machine',stage:1,
 brief:'A student saved over the approved cut at 14:10. Recover the latest approved file on their Mac while keeping the new edit available for tomorrow.',
 lesson:'A backup represents the file at the backup time. Identify when the desired version first existed and when it changed again. Time Machine restores to the original location, so plan for the current name first.',
 inspect:[['Approval','13:42 captions corrected\n13:48 approved, 03m18s\n14:10 recut, 02m55s'],['Backups','13:30 Cut.mov\n14:00 Cut.mov\n14:30 Cut.mov'],['Current project','Cut.mov   02m55s\nDrafts/   empty\nBoth versions fit locally']],
 fix:[
 ['Backup','14:00',['13:30','This copy predates the caption fix.'],['14:30','The overwrite was already included.']],
 ['Before restore','Save and verify a copy in Drafts',['Replace the only current file','Tomorrow’s edit could be lost.'],['Rename the containing project','The original restore path becomes harder to reconcile and the edit has no safety copy.']]
 ],
 verify:['Play both cuts and check captions and lengths with the student','Check backup completion','Count files in the project root'],
 debrief:'The 14:00 snapshot falls inside the approved interval. The separate working copy gives the editor both versions even if a restore replaces the existing name.',
 recall:['Which two times bound a useful restore point for an overwritten file?','The last wanted save and the next unwanted change.'],
 ref:['Apple • Restore backed-up items','https://support.apple.com/guide/mac-help/restore-files-mh11422/mac']
}
]);

casesFor('systems', [
{
 id:'systems-spool',title:'Labels arrive at the old loading bay',topic:'CUPS',stage:2,
 brief:'The Linux warehouse queue accepts labels after a printer swap, but Bay B receives none. Four pending jobs contain addresses. Keep those jobs held until dispatch signs off.',
 lesson:'A CUPS destination has a friendly name and a device URI. The name can stay the same after a hardware swap. Compare the URI with the endpoint advertised by the intended printer and keep testing separate from customer work.',
 inspect:[['Queue report','BayB → ipp://p7.local/ipp/print\nJobs 211–214 held individually'],['Rack card','Bay A serial 507 host p7.local\nBay B serial 608 host p8.local'],['Discovery','608: IPP service resource /ipp/print\n608: management resource /admin\nNew test jobs permitted']],
 fix:[
 ['BayB device URI','ipp://p8.local/ipp/print',['ipp://p7.local/ipp/print','This host prints at Bay A.'],['ipp://p8.local/admin','The administration endpoint does not take jobs.']],
 ['Pilot job','Submit a synthetic label to BayB',['Release job 211','Dispatch has not cleared customer data.'],['Use p8’s built-in test','This bypasses the workstation queue.']]
 ],
 verify:['Match the test ID at Bay B and confirm four jobs still held','Check that BayB accepts jobs','Open the printer management page'],
 debrief:'A successful enqueue only proved acceptance. Dispatch should reconcile earlier deliveries before deciding which held labels still need printing.',
 recall:['Which CUPS field tells you where a named queue sends jobs?','The device URI. Check both its host and resource path.'],
 ref:['OpenPrinting • CUPS administration','https://www.cups.org/doc/admin.html']
},
{
 id:'systems-action',title:'The task runs but reads yesterday’s rules',topic:'Windows tasks',stage:2,
 brief:'A nightly Windows job exits successfully with obsolete shipping rates. An interactive run works. Keep the scheduled account, trigger and relative data paths.',
 lesson:'The executable location and current working directory are independent. A relative name such as rates.csv starts at the working directory. Task Scheduler can set that directory separately for an executable action.',
 inspect:[['Task export','Program C:\\Ship\\bin\\quote.exe\nStart in C:\\Ship\\legacy\nArguments --config rates.csv'],['File inventory','bin\\quote.exe   v5\nlegacy\\rates.csv   R12\nlive\\rates.csv   R14'],['Interactive test','cwd C:\\Ship\\live\nv5 --config rates.csv → R14\nTask account can read all three folders']],
 fix:[
 ['Start in','C:\\Ship\\live',['C:\\Ship\\bin','The executable folder has no rate file.'],['C:\\Ship','The root has no rates.csv.']],
 ['Arguments','--config rates.csv',['--config live\\rates.csv','This resolves to live\\live\\rates.csv.'],['--config ..\\legacy\\rates.csv','The explicit detour still selects R12.']]
 ],
 verify:['Start from Task Scheduler and compare R14 totals to the approved example','Double-click the program','Check the task exit code alone'],
 debrief:'The wrong file was valid, which explains the successful exit. Log the resolved input path and rules revision with every future run.',
 recall:['What anchors relative file names for a scheduled executable?','Its effective current working directory, set by the action’s Start in field.'],
 ref:['Microsoft • Task working directory','https://learn.microsoft.com/en-us/windows/win32/taskschd/taskschedulerschema-workingdirectory-exectype-element']
},
{
 id:'systems-openfile',title:'Space stays flat after log rotation',topic:'Linux files',stage:2,
 brief:'A training server needs 6 GiB back before the next exercise. Rotated logs have already left the directory. The audit stream must keep running.',
 lesson:'A directory entry gives a file a name. Removing its last name still leaves its data allocated while processes hold open descriptors. A documented log reopen can close an old descriptor without stopping service.',
 inspect:[['Capacity','/var free 1 GiB\nVisible logs total 180 MiB'],['Open file report','PID 81 auditd  80 MiB current\nPID 92 catalog  8 GiB (deleted) links=0\nPID 17 ingest 120 MiB current'],['Service handbook','catalog: reload reopens logs\nrefresh: rereads prices only\nOnly PID 92 holds old file']],
 fix:[
 ['Target','catalog / PID 92',['auditd / PID 81','The audit stream holds a small live file.'],['ingest / PID 17','Its live log cannot supply the missing space.']],
 ['Operation','Request documented reload',['Refresh prices','The old descriptor stays open.'],['Rotate the visible log again','The unnamed file is still owned by the writer.']]
 ],
 verify:['Confirm the old descriptor closed, free space rose and new logs arrive','Check that the directory looks small','Confirm prices refreshed'],
 debrief:'The last close releases the old allocation. A second holder would have delayed reclamation. Check writer support before adding a reopen step to rotation.',
 recall:['Why can disk usage stay high when a deleted log no longer appears in a directory?','A running process can still hold its data open.'],
 ref:['Linux manual • unlink','https://man7.org/linux/man-pages/man2/unlink.2.html']
},
{
 id:'systems-volume',title:'A media drive must visit two labs',topic:'Disk Utility',stage:2,
 brief:'Move a single 9 GiB training video between a Mac and a Windows PC. Both stations need native write access. Only an approved blank device may be prepared.',
 lesson:'A filesystem determines which names and file sizes fit. This lab supports native read/write on both machines for FAT32 and exFAT. Its FAT32 limit is just under 4 GiB per file. Formatting replaces a volume’s contents.',
 inspect:[['Intake','T4 128 GiB approved blank\nT9 256 GiB camera originals'],['Disk Utility','disk3 external serial T9\n disk3s1 MEDIA\ndisk4 external serial T4\n disk4s1 EMPTY'],['Compatibility','APFS → Mac only here\nFAT32 → both stations\nexFAT → both stations']],
 fix:[
 ['Volume','disk4s1',['disk3s1','The camera originals would be at risk.'],['Internal project volume','The change ticket covers the blank external volume only.']],
 ['Format','exFAT',['APFS','The Windows station cannot write this volume.'],['FAT32','There is ample total space but one 9 GiB file cannot fit.']]
 ],
 verify:['Copy the full video, compare both reads and write a test file from each OS','Check the free capacity','Play a short preview on the Mac'],
 debrief:'Match a stable serial number to the current disk listing before any format. Keep the source until both computers can use the transfer copy.',
 recall:['Why can a large copy fail on an almost empty FAT32 drive?','The individual file size limit can be smaller than the available space.'],
 ref:['Apple • Disk Utility file formats','https://support.apple.com/guide/disk-utility/file-system-formats-dsku19ed921c/mac']
},
{
 id:'systems-arm',title:'The scanner app launches but finds no device',topic:'Windows on Arm',stage:2,
 brief:'A Windows 11 Arm laptop needs the existing scanning workflow. Choose components from the approved offline catalog. The application preset format must stay at version 6.',
 lesson:'A Windows application and its kernel driver run at different layers. An emulated x64 application may launch on Arm while its x64 driver cannot load. Driver selection must also match the device model.',
 inspect:[['Hardware','CPU ARM64\nUSB device S-82\nCable test OK'],['Installer history','Scan 6 x64 launches, imports presets\nS-82 x64 kernel driver incompatible'],['Approved catalog','D1 S-82 x64\nD2 S-82 Arm64, supports Scan 6\nD3 S-28 Arm64\nScan 7 Arm64 uses presets v7 only']],
 fix:[
 ['Driver package','D2',['D1','The CPU architecture is incompatible with this kernel driver.'],['D3','Right architecture, different scanner.']],
 ['Front end','Keep Scan 6',['Move to Scan 7','The current preset library cannot load.'],['Install only the driver','This leaves no preset-driven scanning workflow on a clean build.']]
 ],
 verify:['Confirm driver load and scan a target using an existing v6 preset','Check that Scan opens','Check USB power'],
 debrief:'The supported pair preserves the preset library. Track the app build and the driver architecture separately in future fleet checks.',
 recall:['Why can an emulated desktop app open while its device remains unavailable?','Kernel drivers need native platform support and a matching device model.'],
 ref:['Microsoft • Emulation on Arm','https://learn.microsoft.com/en-us/windows/arm/apps-on-arm-x86-emulation']
}
]);

casesFor('systems', [
{
 id:'systems-redirect',title:'Drive R disappears at sign-out',topic:'Windows services',stage:3,
 brief:'A reporting service needs unattended read access to one branch. Engineers can browse R: after sign-in. Preserve the dedicated account and the read-only policy.',
 lesson:'A Windows drive mapping belongs to a logon context. A service starts in its own context, even when a human can browse the files. A UNC path names the server and share independently of the desktop mapping.',
 inspect:[['Desktop','R: → \\\\fs2\\Reports\\East\nR:\\Daily.csv opens'],['Service','Account LAB\\svc_digest\nInput R:\\Daily.csv\nBoot test: path not found'],['Permission check','svc_digest effective access\nReports\\East read\nReports\\West denied\nArchive\\East read, frozen 2023']],
 fix:[
 ['Input','\\\\fs2\\Reports\\East\\Daily.csv',['\\\\fs2\\Archive\\East\\Daily.csv','The archive is readable but obsolete.'],['R:\\Daily.csv','Desktop drive mappings cannot be assumed at service start.']],
 ['Execution context','Keep svc_digest at boot',['Wait for desktop logon','This adds a user dependency without sharing the service context.'],['Use the interactive engineer account','This exceeds the approved access and couples reporting to staff changes.']]
 ],
 verify:['Run without a desktop session, read today’s East file and confirm West remains denied','Browse R: as the engineer','Check that fs2 answers ping'],
 debrief:'The service already had effective access. Naming the resource directly removes the dependency on a particular desktop session while keeping the original permissions.',
 recall:['Why does a drive letter visible in Explorer fail inside a service?','The service has a separate logon context. Use an authorized UNC path.'],
 ref:['Microsoft • Redirected drives','https://learn.microsoft.com/en-us/windows/win32/services/services-and-redirected-drives']
},
{
 id:'systems-watches',title:'The live editor stalls at 490 projects',topic:'Linux limits',stage:3,
 brief:'Size the smallest approved soft descriptor limit for one Linux editor service. Preserve its existing hard limit and leave other services alone.',
 lesson:'Each open file or socket consumes a descriptor. EMFILE points to the process limit, while system-wide exhaustion is a different condition. An epoll-based application can handle higher descriptor numbers if the rest of its libraries also support them.',
 inspect:[['Failure','editor[508]: open → EMFILE\n/proc/508/limits: open files soft=1024 hard=4096'],['Capacity test','600 projects × 2 descriptors\n64 fixed descriptors\nReserve 25% above total\nVendor tested epoll build to 4096'],['Options','Approved soft values 1536, 2048, 4096\nsystemd syntax soft:hard\nInteractive shell soft=8192']],
 fix:[
 ['LimitNOFILE','2048:4096',['1536:4096','1,264 × 1.25 needs 1,580 descriptors.'],['4096:4096','This grants more than the smallest approved step.']],
 ['Activation','Service override, daemon reload and controlled restart',['Change the login shell limit','The running service does not inherit this shell.'],['Reload unit definitions only','The existing process keeps its former limit.']]
 ],
 verify:['Read the new process limits and load 600 projects through open and close cycles','Inspect shell ulimit','Count host memory pages'],
 debrief:'The 2,048 setting clears the 1,580 target. Watch for a rising count after projects close. A leak can consume the new headroom too.',
 recall:['What should close-cycle testing show after raising a descriptor limit?','Descriptor use falls toward baseline after work finishes, ruling out steady accumulation.'],
 ref:['systemd • Execution limits','https://man7.org/linux/man-pages/man5/systemd.exec.5.html']
},
{
 id:'systems-calendar',title:'Sleeping kiosks skip the midnight refresh',topic:'systemd timers',stage:3,
 brief:'A fleet powers down overnight. Refresh once after a missed midnight event and spread activation attempts over up to 12 minutes. Keep the UTC schedule for machines that stay awake.',
 lesson:'A calendar timer can remember its last trigger and catch up on a missed event at activation. A randomized delay distributes load. Timer accuracy adds its own scheduling window, so include that allowance in the budget.',
 inspect:[['Existing timer','OnCalendar=*-*-* 00:00:00 UTC\nPersistent=false\nRandomizedDelaySec=0'],['Trial','Power off 22:00 → boot 08:00\nNext run 00:00 tomorrow\nRefresh duration 35s'],['Timing rule','Max configured delay + accuracy ≤720s\nAccuracySec=1s fixed\nChoose widest eligible whole-minute spread']],
 fix:[
 ['Schedule','Calendar + Persistent=true',['Calendar + Persistent=false','The missed midnight trigger is forgotten.'],['OnBootSec=30s only','Always-on machines lose the daily refresh.']],
 ['RandomizedDelaySec','11min',['12min','720 seconds plus the accuracy allowance exceeds the budget.'],['1min','This fits but concentrates starts into a narrower interval than required.']]
 ],
 verify:['Simulate two missed nights, observe one catch-up and check the next UTC trigger','Compare service runtime','Check an always-on kiosk once'],
 debrief:'A persistent calendar timer coalesces missed activations. It does not replay every missed night. Eleven minutes leaves room for the configured accuracy window.',
 recall:['How many catch-up activations does a persistent calendar timer request after several missed periods?','One when the timer becomes active again, subject to its timing settings.'],
 ref:['systemd • Timer units','https://man7.org/linux/man-pages/man5/systemd.timer.5.html']
},
{
 id:'systems-cases',title:'Two icons collapse into one on the Mac',topic:'APFS',stage:3,
 brief:'An art team must preserve exact upstream filenames for a Linux build. Stage the tree locally on the Mac without touching its startup volume or changing the build manifest.',
 lesson:'A case-preserving filesystem can display the original capitalization while matching upper and lower case as the same name. A case-sensitive volume can store distinct names that differ only by letter case.',
 inspect:[['Source manifest','icons/Help.svg  3 KiB\nicons/help.svg  8 KiB\nicons/exit.svg  5 KiB'],['Workspace','Main → APFS, case-insensitive\nLab → APFS (Case-sensitive)\nTransfer → exFAT, case-insensitive'],['Copy report','Main/icons: replaced Help.svg\nSource archive still intact\nManifest uses both names']],
 fix:[
 ['Workspace','Lab',['Main','The two help entries still collide.'],['Transfer','This volume also compares names without case here.']],
 ['Rebuild source','Extract the original archive into an empty tree',['Move the existing Main tree','One distinct icon was already overwritten.'],['Normalize all names to lowercase','Two paths would share one name and the existing manifest breaks.']]
 ],
 verify:['Compare every original path and byte size, then build both icon variants','Count top-level folders','Open the larger icon'],
 debrief:'Changing volumes cannot bring back a file already replaced during extraction. A clean extraction from the preserved source restores both names. Flag similar collisions before packaging for mixed fleets.',
 recall:['How do case preservation and case sensitivity differ?','Preservation retains spelling. Sensitivity determines whether differently capitalized names identify distinct entries.'],
 ref:['Apple • APFS format options','https://support.apple.com/guide/disk-utility/file-system-formats-dsku19ed921c/mac']
},
{
 id:'systems-longpath',title:'The last project folder never exports',topic:'Windows paths',stage:3,
 brief:'A legacy Windows export utility rejects deeply nested output. Preserve the required relative folder tree and allow a 12-character temporary suffix. Choose the shortest approved local staging path.',
 lesson:'A legacy application can retain its own path limit even when Windows allows longer paths for compatible apps. Measure the complete path the application creates during a save, including the staging root and temporary suffix.',
 inspect:[['Error trace','LegacyPack 3\nMaximum full path 259 visible characters\nTemporary output rejected'],['Manifest','Longest relative path 236 characters\nNo leading separator\nTemporary suffix adds 12'],['Local roots','C:\\Staging\\Q\\  13 characters\nC:\\Temp\\  8 characters, unapproved\nD:\\Build\\  9 characters, approved\nC:\\Staging\\Q\\ approved']],
 fix:[
 ['Root','D:\\Build\\',['C:\\Staging\\Q\\','13 + 236 + 12 gives 261 characters.'],['C:\\Temp\\','The path fits but this folder lacks approval.']],
 ['Maximum relative path check','238 characters',['250 characters','This ignores the suffix during the temporary write.'],['259 characters','This ignores both the root and the temporary suffix.']]
 ],
 verify:['Complete a 238-character test and reject 239 before writing temporary files','Inspect a short project','Read the Windows long-path policy'],
 debrief:'The chosen root gives 259 − 9 − 12 = 238 characters. Keep a preflight check until the exporter itself supports the planned naming range.',
 recall:['Which path length can be longer than the final saved file?','A temporary path created during saving, especially when an application appends a suffix.'],
 ref:['Microsoft • Maximum path length','https://learn.microsoft.com/en-us/windows/win32/fileio/maximum-file-path-limitation']
},
{
 id:'systems-quota',title:'Four CPUs and a busy render queue',topic:'CPU controls',stage:3,
 brief:'Limit the Linux preview service to two and a half CPUs worth of time across a four-CPU host. When spare time is scarce, the interactive editor needs triple its sibling’s scheduling weight.',
 lesson:'In systemd, CPUQuota is measured against a single CPU. CPUWeight is a relative share among competing siblings. The quota imposes a ceiling even when a service could otherwise borrow idle time.',
 inspect:[['Topology','media.slice\n  preview.service\n  editor.service\nFour logical CPUs, no parent quota'],['Current state','preview CPUQuota=100%\npreview CPUWeight=100 (fixed)\neditor CPUWeight=100'],['Acceptance','preview capped at 62.5% of host\neditor:preview weight target 3:1\nBoth services continuously runnable during test']],
 fix:[
 ['Preview CPUQuota','250%',['62.5%','That grants only 0.625 of one CPU.'],['400%','The service could consume the full host.']],
 ['Editor CPUWeight','300',['33','This favors preview over the interactive editor.'],['250','That produces a 2.5 to 1 ratio.']]
 ],
 verify:['Measure preview alone over several periods, then saturate both and compare CPU shares','Check idle CPU once','Read the count of runnable processes'],
 debrief:'The solo test exposes the 2.5-CPU ceiling. With both workloads busy and comparable scheduling conditions, the share target moves toward three CPUs for the editor and one for preview.',
 recall:['Which systemd CPU setting controls proportional competition rather than a fixed ceiling?','CPUWeight controls the relative share. CPUQuota sets a time ceiling.'],
 ref:['systemd • Resource controls','https://man7.org/linux/man-pages/man5/systemd.resource-control.5.html']
}
]);

casesFor('systems', [
{
 id:'systems-mount',title:'A cold boot writes backups onto root',topic:'Linux boot',stage:4,
 brief:'A Linux collector occasionally fills root before the archive volume mounts. Design a startup gate and account for hidden data from failed starts. Preserve all unique batches.',
 lesson:'A mount covers the directory below it. A successful write to the path proves little about the underlying device. RequiresMountsFor adds ordering and requirement dependencies for known mount units, while an identity check can catch the wrong mounted volume.',
 inspect:[['Timeline','05:00 collector active → /srv/store/b17\n05:03 srv-store.mount active\n05:04 b17 missing from mounted view'],['Inventory','Configured mount /srv/store UUID=A14\nRoot UUID=R09\nSpare disk UUID=S08\nNo other writers'],['Maintenance window','Collector can stop for 30 min\nApproved preflight checks mounted UUID\nSeparate recovery staging available']],
 fix:[
 ['Unit dependency','RequiresMountsFor=/srv/store',['After=network.target','Network ordering says nothing about this mount.'],['After=srv-store.mount only','Ordering alone does not require a successful mount.']],
 ['Preflight','Require mounted UUID A14',['Require a writable directory','Root also offers a writable directory.'],['Accept any mounted device','The spare could receive production batches.']],
 ['Reconcile b17','Stop, unmount in maintenance and stage hidden files for comparison',['Resend b17 immediately','A duplicate may exist in the hidden tree.'],['Inspect the mounted directory only','The original root-backed data remains covered.']]
 ],
 verify:['Fail a mount in the lab, confirm zero fallback writes, then restore A14 and reconcile IDs','Boot once with a warm disk','Confirm the directory exists'],
 debrief:'The dependency handles ordering and startup failure. The UUID guard checks the destination. Reconcile recovered IDs after remounting and plan separate handling for storage loss during operation.',
 recall:['Why can a batch appear to disappear after a successful mount?','The mount hides files written to the underlying directory before it was active.'],
 ref:['systemd • Unit dependencies','https://man7.org/linux/man-pages/man5/systemd.unit.5.html']
},
{
 id:'systems-consistency',title:'The newest shadow copy fails rehearsal',topic:'Windows VSS',stage:4,
 brief:'At 11:00, select a recovery set for a local accounting drill. The application requires one coordinated set and a successful writer. Lose at most 45 minutes of work and leave the live service intact.',
 lesson:'A VSS writer coordinates application state with the snapshot process. A completed volume copy can still lack that coordination. For data split across volumes, check the set identifier as well as each component’s timestamp.',
 inspect:[['Dependency map','Ledger data D:\nTransaction journal E:\nLast expected committed ID at 10:30 = 8032'],['Backup catalog','Set A 10:00 D+E writer OK\nSet B 10:30 D+E writer OK\nSet C 10:55 D+E writer timed out'],['Restore benches','X isolated, D and E capacity available\nY shared, auto-connects to live journal\nOriginal service online']],
 fix:[
 ['Data and journal','B data + B journal',['C data + C journal','The newest set lacks successful writer coordination.'],['B data + C journal','The two components do not share a coordinated recovery point.']],
 ['Target','Bench X offline',['Bench Y connected','Recovery tests could write to the live journal.'],['Original volumes','The drill would replace active data.']],
 ['Recovery checkpoint','ID 8032 at 10:30',['Latest live ID at 11:00','Later transactions were never captured in set B.'],['10:00 baseline','That set exceeds the 45-minute loss allowance.']]
 ],
 verify:['Open isolated ledger, reconcile ID 8032 and run the vendor integrity check','Mount both copied volumes','Read the backup catalog status'],
 debrief:'Set B satisfies the application and time constraints with 30 minutes at risk. Report the failed writer in C separately and rerun a fresh rehearsal after repair.',
 recall:['What information ties application files on two volumes to one coordinated backup?','A common snapshot set, required components and successful application writer status.'],
 ref:['Microsoft • Volume Shadow Copy Service','https://learn.microsoft.com/en-us/windows-server/storage/file-server/volume-shadow-copy-service']
},
{
 id:'systems-container',title:'Reserve recording space for the whole shift',topic:'APFS capacity',stage:4,
 brief:'Plan two empty APFS volumes in a shared training container. Guarantee space for a shift of recording even if preview builds fill their allowance. Preserve a hard free-space margin.',
 lesson:'An APFS reserve guarantees capacity to a volume. A quota caps a volume’s total use. Both draw on the same container, so subtract existing allocations once and budget maximum concurrent growth.',
 inspect:[['Container model','500 GiB usable after overhead\nExisting fixed contents 180 GiB\nRequired untouched margin 40 GiB'],['Capture plan','6 sessions × 32 GiB\nFinal mix 28 GiB overlaps all recordings\nCapture must be capped at that total'],['Build policy','Preview needs at least 48 GiB\nGive it the largest safe quota\nNo other writes during shift']],
 fix:[
 ['Capture reserve','220 GiB',['192 GiB','The final mix still needs guaranteed space.'],['248 GiB','This exceeds the specified capture cap.']],
 ['Capture quota','220 GiB',['192 GiB','The mix cannot finish inside this cap.'],['260 GiB','Extra capture growth could consume the required margin.']],
 ['Preview quota','60 GiB',['100 GiB','This leaves nothing untouched at peak use.'],['48 GiB','This fits but leaves 12 GiB of allowed build capacity unused.']]
 ],
 verify:['Model both fill orders, complete the mix and verify at least 40 GiB remains','Add the free space reported by the volumes','Measure an empty preview volume'],
 debrief:'Of 320 GiB free, 220 goes to recording and 40 stays untouched. Preview can use 60. The guarantee depends on the fixed-content assumption and the stated overhead allowance.',
 recall:['How do an APFS volume reserve and quota differ?','A reserve protects a minimum allocation. A quota limits total consumption.'],
 ref:['Apple • APFS space sharing','https://support.apple.com/guide/disk-utility/file-system-formats-dsku19ed921c/mac']
},
{
 id:'systems-retain',title:'A branch loses events between pickups',topic:'Windows event logs',stage:4,
 brief:'Size a dedicated Windows operational channel for a disconnected branch. It must retain one full polling gap plus headroom and keep accepting new events after an extended outage. Local archives are disabled.',
 lesson:'With auto-backup off, retaining existing events at capacity can discard incoming ones. A circular log overwrites its oldest entries. Size the channel for the worst collection gap using stored byte growth, including record overhead.',
 inspect:[['Load test','Stored growth at peak 6 MiB/hour\nMaximum pickup gap 14 hours\nReserve 25% above peak gap'],['Site constraints','Choose smallest approved size\n64, 96, 128 MiB\nMaximum local allocation 128 MiB'],['Channel','Branch/Operational\nCurrent max 64 MiB\nRetention=true  AutoBackup=false\nAlert at 80% of planned 14h gap']],
 fix:[
 ['Max size','128 MiB',['96 MiB','84 MiB plus 25% requires 105 MiB.'],['64 MiB','The current channel cannot cover even the raw gap.']],
 ['Retention','false, circular',['true, no backup','Once full, fresh entries can be discarded.'],['true with auto-backup','Archives exceed the local allocation policy.']],
 ['Pickup delay alert','11h12m',['10h30m','That is 75% of the planned gap.'],['14h00m','There is no warning before the gap target.']]
 ],
 verify:['Replay peak writes through 14 hours, compare all IDs, then force wrap and check newest entries','Read the configured size','Verify the collector service starts'],
 debrief:'A 128 MiB channel covers the 105 MiB design target. A circular log eventually loses older records. Track pickup lag so the team can respond before that point.',
 recall:['What can happen at capacity when Windows event retention is true and auto-backup is off?','Existing events remain and new incoming events can be discarded.'],
 ref:['Microsoft • Event log settings','https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/wevtutil']
},
{
 id:'systems-importer',title:'Separate the Mac importer from the viewer',topic:'macOS privacy',stage:4,
 brief:'A pilot upgrade moved import work to a second app on managed Macs. Restore file intake with the smallest user-approved grant. Keep personal folders inaccessible and retain a rollback path.',
 lesson:'macOS can apply folder permissions separately to different apps. Being able to preview a file in one app does not establish access for an independent importer. Compare process attribution, the folder category and an unchanged control file.',
 inspect:[['Pilot trace','View 5 reads Downloads/test.csv\nImport 2 reads /Users/Shared/test.csv\nImport 2 denied Downloads/test.csv'],['Settings report','View 5 Downloads allowed\nImport 2 Downloads off, Documents off, Desktop off\nAll entries user-adjustable'],['Pilot agreement','Approved source Downloads only\n12 pilots, 188 other Macs\nPrior importer package available\nStop if private control file becomes readable']],
 fix:[
 ['Grant','Import 2 → Downloads',['View 5 → Downloads','The viewer already has this grant.'],['Import 2 → Documents','The input remains blocked while an unrelated folder opens.']],
 ['Pilot scope','One pilot, then remaining 11 after checks',['All 200 devices','This exceeds the approved rollout.'],['Only a Mac on the prior importer','The old package never exercises the new process.']],
 ['Unexpected private read','Stop, revoke pilot change and investigate effective grants',['Continue if CSV count matches','An import success cannot clear a failed privacy check.'],['Reinstall only View 5','That leaves the unexpected importer access unresolved.']]
 ],
 verify:['Import the test CSV and verify synthetic Documents and Desktop controls stay denied','Preview the sample as View 5','Check only the settings switch'],
 debrief:'The Shared test isolated parsing from folder access. A negative control guards against an overly broad grant. Compare the restored package and permissions with the recorded baseline before retrying.',
 recall:['Why test a denied folder as part of fixing application access?','It demonstrates that correcting the intended workflow did not extend access to unrelated data.'],
 ref:['Apple • Files and folders access','https://support.apple.com/guide/mac-help/control-access-to-files-and-folders-on-mac-mchld5a35146/mac']
}
]);

casesFor('network', [
{
 id:'network-options',title:'The lab reaches printers and little else',topic:'DHCP options',stage:1,
 brief:'A fresh lease lets a laptop reach its local printer. A remote school service fails by address and by name. Correct the scope without moving the printer.',
 lesson:'A local destination can work without a default route. DHCP option 3 supplies routers and option 6 supplies DNS servers. Test a remote address separately from a hostname to distinguish forwarding from name resolution.',
 inspect:[['Lease','192.0.2.61/24\nOption 3: 192.0.2.8\nOption 6: 192.0.2.1'],['Site sheet','.1 router, no DNS\n.8 resolver, no routing\n.45 printer'],['Results','192.0.2.45 → OK\n198.51.100.4 → unreachable\nQuery to .8 → portal.school.example = 198.51.100.4']],
 fix:[
 ['Option 3','192.0.2.1',['192.0.2.8','A resolver cannot forward the off-subnet traffic here.'],['192.0.2.45','The printer is an endpoint.']],
 ['Option 6','192.0.2.8',['192.0.2.1','The router has no resolver service.'],['198.51.100.4','That is the portal, with no DNS role.']]
 ],
 verify:['Refresh a pilot lease, reach the remote address and open the named portal','Print another page','Look for a new IP address only'],
 debrief:'The router and DNS server were reversed. Existing clients may keep old options until their lease refreshes. A changed client address is unnecessary.',
 recall:['Which DHCPv4 options provide routers and DNS servers?','Option 3 lists routers. Option 6 lists DNS servers.'],
 ref:['IETF • DHCP options','https://www.rfc-editor.org/rfc/rfc2132.html']
},
{
 id:'network-airtime',title:'Handheld readers stall at lunch',topic:'Wi-Fi',stage:1,
 brief:'A US training hall uses 2.4 GHz handhelds. Select a single access point setting using the lunch survey. Keep existing handhelds connected and stay inside the site channel plan.',
 lesson:'Nearby Wi-Fi radios share airtime. The strongest signal can still be slow when a channel is busy. A common US 2.4 GHz plan uses 20 MHz channels 1, 6 and 11 to reduce overlap.',
 inspect:[['Reader inventory','24 devices\n2.4 GHz only\nAll support 20 MHz'],['Survey at lunch','Channel 1  busy 74%\nChannel 6  busy 81%\nChannel 11 busy 19%\nCoverage comparable'],['Site plan','Channels 1, 6, 11\n20 MHz only\nCurrent channel 6\n5 GHz office radio separate']],
 fix:[
 ['Channel','11',['1','This is still busy for nearly three quarters of the sample.'],['6','The current channel has the highest measured occupancy.']],
 ['Radio profile','2.4 GHz / 20 MHz',['2.4 GHz / 40 MHz','The wider channel overlaps more spectrum than the plan allows.'],['5 GHz / 20 MHz','The readers cannot use this band.']]
 ],
 verify:['Repeat lunch scans across the hall and compare retries and transaction times','Measure signal after closing','Test a 5 GHz laptop'],
 debrief:'The survey favors channel 11 for this location and time. Recheck nearby access points after the change because a single survey cannot predict every busy period.',
 recall:['Why can a strong Wi-Fi signal still give poor throughput?','A busy channel leaves little airtime for each station.'],
 ref:['Cisco • Wireless RF reference','https://www.cisco.com/c/en/us/td/docs/wireless/controller/9800/technical-reference/wireless-rf-reference-guide.pdf']
},
{
 id:'network-mx',title:'Routine mail enters the standby relay',topic:'Mail routing',stage:1,
 brief:'Two mail relays are online. The cold standby receives normal traffic after a DNS edit. Restore the intended order without changing the standby record.',
 lesson:'MX records name mail exchangers. A sender normally tries a lower preference number first. Hosts with equal preferences can share traffic. A target needs an address record so the sender can connect.',
 inspect:[['Zone','school.example. MX 30 old.school.example.\nschool.example. MX 20 spare.school.example.'],['Directory','in.school.example. A 192.0.2.7\nspare.school.example. A 192.0.2.8\nold.school.example. retired'],['Mail plan','192.0.2.7 primary\n192.0.2.8 standby\nweb.school.example. website only']],
 fix:[
 ['Replace old target','in.school.example.',['spare.school.example.','Both records would name the same standby.'],['web.school.example.','The web server cannot accept mail.']],
 ['Replacement preference','10',['20','Equal preferences allow ordinary deliveries to the standby.'],['40','The standby at 20 would remain preferred.']]
 ],
 verify:['Use fresh DNS in the lab and test delivery with primary available, then unavailable','Open the web homepage','Send only while the primary is offline'],
 debrief:'Preference 10 comes before 20. A synthetic delivery in each state proves both normal routing and the fallback. Existing cached answers may delay the change.',
 recall:['Two mail exchangers have preferences 15 and 50. Which is normally tried first?','The exchanger with preference 15.'],
 ref:['IETF • SMTP address resolution','https://www.rfc-editor.org/rfc/rfc5321.html']
},
{
 id:'network-literal',title:'The monitoring URL rejects its new address',topic:'IPv6 URLs',stage:1,
 brief:'A lab dashboard accepts separate host, port and path entries. The URL template concatenates them without escaping. Build an IPv6 HTTPS check for the diagnostics listener.',
 lesson:'An IPv6 address contains colons. A URI uses square brackets around a literal IPv6 host so a following colon can identify the port. The request path comes after the host and port.',
 inspect:[['Template','https://{host}:{port}{path}\nCurrent error: invalid authority'],['Node sheet','IPv6 2001:db8:5::12\n443 portal\n8443 diagnostics\nBoth test certificates validated'],['Contract','GET /ready → 200 only when ready\nGET / → help page']],
 fix:[
 ['Host field','[2001:db8:5::12]',['2001:db8:5::12','An unbracketed literal leaves the port separator ambiguous.'],['[2001:db8:5::12:8443]','The port digits become part of a different IPv6 address.']],
 ['Port and path','8443 /ready',['443 /ready','That listener serves the portal.'],['8443 /','The help page can stay up while diagnostics is unavailable.']]
 ],
 verify:['Parse the rendered URL and test both ready and starting responses','Open the portal listener','Compare IPv6 digit counts'],
 debrief:'The complete URL is https://[2001:db8:5::12]:8443/ready. A simulated starting state confirms that the monitor detects an unhealthy service too.',
 recall:['Where does a port appear in a URL containing an IPv6 literal?','After the closing host bracket, separated by a colon.'],
 ref:['IETF • URI syntax','https://www.rfc-editor.org/rfc/rfc3986.html']
}
]);

casesFor('network', [
{
 id:'network-relay',title:'Only the upstairs classroom gets no lease',topic:'DHCP relay',stage:2,
 brief:'A new upstairs VLAN has a working routed interface and no local DHCP server. Deliver addresses from the existing central server using one relay on the client-facing interface.',
 lesson:'A new client broadcasts on its local link. A relay forwards the request to the DHCP server and supplies a gateway address, giaddr, so the server can select the client subnet. Inspect where the broadcast first arrives.',
 inspect:[['Interfaces','VLAN 21 downstairs 192.0.2.1/26\nVLAN 22 upstairs 192.0.2.65/26\nVLAN 23 staff 192.0.2.129/26'],['Capture summary','VLAN22 DISCOVER ×4\nCentral log: no upstairs requests\nStatic pilot reaches central server'],['Central services','198.51.100.9 DNS\n198.51.100.10 DHCP\n192.0.2.64/26 pool ready']],
 fix:[
 ['Relay input','VLAN 22',['VLAN 21','The upstairs broadcasts never reach this interface.'],['VLAN 23','Staff requests are unrelated to the missing leases.']],
 ['Relay destination','198.51.100.10',['198.51.100.9','The resolver does not issue leases.'],['192.0.2.65','This points back at the relay itself.']]
 ],
 verify:['Obtain a new upstairs lease and match giaddr .65 to the /26 pool','Renew downstairs only','Ping the DNS server from a static host'],
 debrief:'A correctly relayed request connects one link to the existing pool. Check the client’s router and DNS options as well as its address before removing the static pilot.',
 recall:['What does giaddr tell a DHCP server in a typical relayed exchange?','The relay gateway address used to identify the client subnet and reach the relay.'],
 ref:['IETF • DHCP relay behavior','https://www.rfc-editor.org/rfc/rfc2131.html']
},
{
 id:'network-trunk',title:'A new desk lands on the voice network',topic:'Switching',stage:2,
 brief:'A desktop sends untagged Ethernet frames. Restore data VLAN 34 across the new switch without dropping voice VLAN 46 or management VLAN 99. The uplink must carry only approved VLANs.',
 lesson:'An access port places ordinary untagged endpoint traffic into its assigned VLAN. A trunk carries several VLANs between switches. The target VLAN must exist and be permitted along the entire path.',
 inspect:[['Desk switch','Port 8 access VLAN 46\nUplink trunk allowed 46,99\nVLANs 34,46,99 exist'],['Core switch','Peer trunk allowed 34,46,99\nData gateway VLAN 34 active'],['Floor plan','Port 8 desktop only\nVoice 46 active on ports 2–5\nManagement 99 online']],
 fix:[
 ['Port 8','Access 34',['Access 46','The desktop stays in the voice network.'],['Tagged-only trunk 34','The desktop sends untagged frames.']],
 ['Desk uplink allowed list','34,46,99',['34 only','Voice and management lose their paths.'],['46,99','The data VLAN stops at the uplink.']]
 ],
 verify:['Confirm the desktop gets a data lease, place a test call and check management reachability','Check the link LED','Test only the core gateway locally'],
 debrief:'Two different settings blocked the path. Keep a copy of the prior trunk list and a management recovery path when changing remote switches.',
 recall:['What two VLAN settings commonly matter when connecting a desktop through an access switch?','Its local access VLAN and that VLAN’s permission across the uplink trunk.'],
 ref:['Cisco • Catalyst switching guide','https://www.cisco.com/c/en/us/td/docs/switches/campus-lan-switches-access/Catalyst-1200-and-1300-Switches/Admin-Guide/catalyst-1200-admin-guide.pdf']
},
{
 id:'network-duplex',title:'The old camera drops frames during uploads',topic:'Ethernet',stage:2,
 brief:'An isolated training camera sends video normally until a simultaneous upload starts. Preserve the camera’s fixed settings and use the approved maintenance window for a port change.',
 lesson:'Full duplex permits simultaneous transmission and reception. A half-duplex peer treats overlapping transmissions differently. On some older 10/100 links, an automatic port paired with a forced peer can detect speed yet select half duplex.',
 inspect:[['Camera label','100 Mb/s full duplex fixed\nNo negotiation support'],['Switch port 5','Configured auto\nOperational 100 half\nLate collisions +150 during bidirectional test'],['Physical checks','Known-good cable same result\nReplacement port same auto behavior\nCamera can pause 2 minutes']],
 fix:[
 ['Port speed','100 Mb/s',['10 Mb/s','The fixed camera does not support this speed.'],['1 Gb/s','The camera cannot establish a gigabit link.']],
 ['Duplex','Full, matching the fixed peer',['Half','The mismatch remains under simultaneous load.'],['Return both ends to auto','This camera has no negotiation setting.']]
 ],
 verify:['Compare counter deltas and lost frames during the same two-way transfer','Watch an idle camera feed','Confirm a link light returns'],
 debrief:'The matched fixed settings suit this legacy device. Record the exception so a replacement capable of negotiation can return to a consistent automatic configuration on both ends.',
 recall:['Why can an Ethernet duplex mismatch look normal at idle?','Little simultaneous traffic means fewer opportunities for collisions and retransmissions.'],
 ref:['Cisco • Ethernet troubleshooting','https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst1000/hardware/installation/24_48_port_hig/b_c1000_24_48_hig/troubleshooting.pdf']
},
{
 id:'network-mdns',title:'The projector name stops at the doorway',topic:'Multicast DNS',stage:2,
 brief:'Teachers on a routed staff network can reach a projector by address. Its .local name works only in the classroom. Publish a stable name to staff without extending multicast between networks.',
 lesson:'Multicast DNS normally discovers .local names on the local link. A routed application connection can work even when discovery traffic stays inside the room. A managed DNS name can provide a separate lookup path.',
 inspect:[['Classroom','screen7.local → 192.0.2.76\nAddress reserved to projector'],['Staff test','screen7.local → timeout\n192.0.2.76 presentation → OK\nStaff DNS zone campus.example'],['Policy','No multicast relay\nOnly staff DNS view approved\nPresentation app accepts a saved host']],
 fix:[
 ['Record','screen7.campus.example A 192.0.2.76',['screen7.campus.example A 192.0.2.67','The last two digits point to another endpoint.'],['screen7.local in the unicast zone','Clients may keep using link-local multicast for this suffix.']],
 ['Client choice','Save screen7.campus.example',['Save screen7.local','The original lookup still depends on the classroom link.'],['Enable discovery forwarding','That violates the boundary between these networks.']]
 ],
 verify:['Resolve from staff DNS, present a test slide and confirm classroom discovery still works','Look up the name only inside the room','Open the saved address directly'],
 debrief:'Staff can use ordinary DNS while local discovery continues inside the classroom. Keep the reserved address and managed record synchronized if the projector moves.',
 recall:['Why might a .local device work by address across a router but fail by name?','Multicast DNS normally stays on the originating link.'],
 ref:['IETF • Multicast DNS','https://www.rfc-editor.org/rfc/rfc6762.html']
},
{
 id:'network-srv',title:'The backup chat host gets peak traffic',topic:'DNS SRV',stage:2,
 brief:'A lab chat client follows SRV records. Give the larger primary three times the selection weight of the smaller primary. Keep the standby for failures and retain all existing ports.',
 lesson:'Clients try reachable targets in the lowest numbered priority group first. Weight influences selection among records at that same priority. A weight changes expected proportions over many selections, with variation in a small sample.',
 inspect:[['SRV records','_chat._tcp.lab.example\n10 10 7443 small\n10 10 7443 large\n10 50 8443 spare'],['Design','small priority 10 weight 10 fixed\nlarge primary\nspare secondary only'],['Client trace','Fresh selections, caches cleared per run\nAll three currently healthy\nTargets use direct address records']],
 fix:[
 ['Large priority / weight','10 / 30',['30 / 10','This demotes the larger host to a later priority group.'],['10 / 3','The large host gets less weight than small.']],
 ['Spare priority / weight','20 / 50',['10 / 0','The spare remains in the same priority group.'],['5 / 50','This makes spare the first choice.']]
 ],
 verify:['Sample many fresh choices, then withdraw both primaries and confirm the standby port','Demand exactly three large selections in four attempts','Check the address of small'],
 debrief:'The two primary weights are 10 and 30. The standby’s 50 matters only within its later group. Existing long-lived connections can blur a change in new selections.',
 recall:['When does SRV weight affect target selection?','Between records in the same priority group. Lower-numbered priorities are considered first.'],
 ref:['IETF • SRV records','https://www.rfc-editor.org/rfc/rfc2782.html']
}
]);

casesFor('network', [
{
 id:'network-truncate',title:'Only the long DNS answers fail',topic:'DNS transport',stage:3,
 brief:'A branch resolver forwards all requests to one approved upstream. Small lookups work. Restore complete large answers while keeping endpoint clients behind the branch resolver.',
 lesson:'A DNS response with TC set indicates truncation. The resolver can repeat that query over TCP for a complete result. Receiving a UDP reply alone does not prove that both transports work.',
 inspect:[['Branch trace','192.0.2.53 → 198.51.100.53 UDP/53\nreply TC=1\nTCP/53 retry timed out'],['Flow policy','Clients → branch UDP/TCP 53 allowed\nBranch → upstream UDP 53 allowed\nBranch → upstream TCP 53 denied'],['Test zone','short.lab.example 1 record\ngroup.lab.example 36 records\nUpstream serves all 36 over TCP']],
 fix:[
 ['Additional flow','192.0.2.53 → 198.51.100.53 TCP/53',['198.51.100.53 → 192.0.2.53 new TCP/53','The branch initiates this connection.'],['All clients → upstream TCP/53','This bypasses branch filtering and leaves forwarding broken.']],
 ['Retry policy','Repeat truncated query over TCP',['Accept the first UDP payload','The record set may be incomplete.'],['Repeat UDP at the same size','The upstream can truncate again at the same limit.']]
 ],
 verify:['Trace TC followed by a complete 36-record answer and retest the short query','Resolve just the short name','Check a UDP port counter'],
 debrief:'Both transports serve DNS. Scope the exception to the approved forwarder pair and confirm stateful return traffic. This leaves client policy unchanged.',
 recall:['What does a DNS response with TC set tell a resolver?','The response was truncated. Retry over a transport that can return the full answer, commonly TCP.'],
 ref:['IETF • DNS over TCP','https://www.rfc-editor.org/rfc/rfc7766.html']
},
{
 id:'network-window',title:'A clean path tops out at 10 Mb/s',topic:'TCP windows',stage:3,
 brief:'A single long-lived transfer needs 80 Mb/s on a dedicated 100 Mb/s lab path. Find the smallest effective receive window that covers the target plus 25% headroom. Use decimal bytes.',
 lesson:'A sender can have only a limited amount of unacknowledged data in flight. Multiply bytes per second by round-trip time in seconds to estimate the window required for the target. Other limits, including congestion control, can lower actual throughput.',
 inspect:[['Path','Round trip 80 ms\nNo observed loss or CPU pressure\nCongestion window > 2 MB'],['Capture','Receiver advertised window after scaling 100,000 bytes\nObserved 10 Mb/s\nWindow scaling supported at both ends'],['Pilot plan','Adjust receiver only\nAvailable effective windows 800,000 / 1,000,000 / 2,000,000 bytes']],
 fix:[
 ['Target bytes in flight before reserve','800,000',['6,400,000','This is the bit count before dividing by eight.'],['100,000','That covers the current transfer rate only.']],
 ['Effective receive window','1,000,000 bytes',['800,000 bytes','There is no 25% reserve.'],['2,000,000 bytes','This doubles the smallest sufficient target.']]
 ],
 verify:['Repeat one transfer at 80 ms RTT and compare scaled window and sustained throughput','Run parallel transfers on a LAN','Time one ping'],
 debrief:'80 million bits per second divided by eight and multiplied by 0.08 seconds gives 800,000 bytes. The extra 200,000 bytes provide headroom without promising an exact goodput.',
 recall:['How do you estimate the data needed in flight to sustain a target rate?','Multiply target bytes per second by the round-trip time in seconds.'],
 ref:['IETF • TCP windows','https://www.rfc-editor.org/rfc/rfc9293.html']
},
{
 id:'network-rebind',title:'Leases expire during the evening shift',topic:'DHCP renewal',stage:3,
 brief:'The primary DHCP server goes offline at noon. A synchronized standby can renew valid clients, but the branch sends relayed broadcasts to the primary alone. Plan the recovery before a lease expires.',
 lesson:'At T1 the client normally unicasts to the server that granted its lease. At T2 it switches to broadcast rebinding so other eligible servers can respond. Without an acknowledgment, the client must stop using the address when its lease expires.',
 inspect:[['Lease capture','Lease acquired 08:00 UTC\nDuration 8 h\nExplicit T1=14400 s, T2=25200 s'],['Relay destinations','Primary 198.51.100.8 only\nStandby 198.51.100.9 authorized and synchronized'],['Client events','12:00 renewal unicast unanswered\n12:15 address still valid\nNo successful renewals since 08:00']],
 fix:[
 ['First scheduled rebind','15:00 UTC',['12:00 UTC','This is the T1 unicast attempt.'],['16:00 UTC','This is expiry, one hour after T2.']],
 ['Relay change','Include both approved DHCP servers',['Keep primary only','The standby sees no relayed rebind.'],['Point to the local DNS resolver','The resolver cannot acknowledge this lease.']]
 ],
 verify:['Simulate primary loss and capture a standby ACK during rebinding before 16:00','Check that the IP still works at 12:15','Look for a new DNS record'],
 debrief:'25,200 seconds equals seven hours. The rebinding interval lasts from 15:00 to 16:00 here. Verify the new lease times after the acknowledgment before calling the branch recovered.',
 recall:['How does DHCP renewal at T1 differ from rebinding at T2?','T1 normally targets the original server. T2 broadcasts to reach other eligible servers.'],
 ref:['IETF • DHCP lease renewal','https://www.rfc-editor.org/rfc/rfc2131.html']
},
{
 id:'network-router',title:'IPv6 works only on the local floor',topic:'IPv6 discovery',stage:3,
 brief:'After a router swap, clients retain a usable IPv6 address but have no off-link route. Restore one default router while preserving a second device that only advertises an on-link prefix.',
 lesson:'IPv6 router advertisements carry a router lifetime separately from prefix information. A lifetime of zero means the sender should not be used as a default router. Its prefix information may still be valid.',
 inspect:[['Client view','2001:db8:14::51/64 valid\nOn-link neighbor reachable\nDefault router list empty'],['Advertisements','fe80::1 router lifetime 0, interval 200s\nfe80::2 lifetime 0, prefix lifetime 14400s'],['Router plan','fe80::1 upstream tested, desired lifetime 3 × interval\nfe80::2 local services only\nKeep prefix settings']],
 fix:[
 ['fe80::1 lifetime','600 seconds',['200 seconds','One interval falls short of the specified three.'],['14400 seconds','This confuses prefix validity with default-router lifetime.']],
 ['fe80::2 role','Keep lifetime zero and prefix active',['Set lifetime to 600','Clients may forward remote traffic to a device without upstream access.'],['Withdraw the prefix','This removes required local prefix information.']]
 ],
 verify:['Inspect the default list for fe80::1 only and test both local and off-link IPv6','Ping only the on-link neighbor','Confirm an IPv4 route'],
 debrief:'A valid address and local route can outlive a default-router entry. The new advertisement supplies a 600-second default while the local device keeps its separate function.',
 recall:['Does an IPv6 router lifetime of zero invalidate every advertised prefix?','No. It excludes the sender as a default router. Prefix details have separate lifetimes.'],
 ref:['IETF • IPv6 Neighbor Discovery','https://www.rfc-editor.org/rfc/rfc4861.html']
},
{
 id:'network-method',title:'A moved upload arrives as a GET',topic:'HTTP redirects',stage:3,
 brief:'A simulator sends a POST to a temporary maintenance endpoint. The relay records a GET with no payload after following the redirect. Preserve the method and body while keeping the move temporary.',
 lesson:'Some clients change POST to GET after a 301 or 302. A 307 redirect preserves the method during a temporary move. A 308 carries a permanent move with method preservation. Confirm that the original handler did not already process the upload.',
 inspect:[['Trace','POST /submit 120 bytes → 302\nGET /maintenance/form 0 bytes → 405'],['Route table','/maintenance/form GET only\n/maintenance/submit POST accepts 120 bytes\nBoth same approved origin'],['Change request','Move lasts 20 minutes\nOld endpoint redirects before processing\nTest client supports replayable request bodies']],
 fix:[
 ['Response code','307',['302','The simulator already converted this POST into a GET.'],['308','That declares the temporary move permanent.']],
 ['Location','/maintenance/submit',['/maintenance/form','That route still rejects POST.'],['/submit','This directs the client back to the redirect itself.']]
 ],
 verify:['Follow a synthetic POST, compare all 120 bytes and count exactly one processed request','Open the form in a browser','Check only the first response status'],
 debrief:'A method-preserving redirect needs a destination that accepts that method and a client able to resend the body. Test the original route again after the maintenance window.',
 recall:['Which HTTP redirect preserves the method for a temporary move?','307 Temporary Redirect.'],
 ref:['IETF • HTTP redirection','https://www.rfc-editor.org/rfc/rfc9110.html']
},
{
 id:'network-translations',title:'New lab sessions fail while old ones run',topic:'Address translation',stage:3,
 brief:'All lab clients connect to the same training endpoint. Existing sessions remain usable while new ones fail at class change. Size the smallest translation pool with 20% spare capacity above peak demand.',
 lesson:'Port translation lets different internal connections share an external address. In this gateway model, simultaneous mappings to one destination consume distinct translated ports. Count retained mappings as well as active connections.',
 inspect:[['Session sample','1,200 clients × 30 active connections\n8,000 additional retained mappings\nAll same remote address, port and protocol'],['Gateway profile','20,000 usable ports per external address\nCurrent pool 2 addresses\nAll allocations evenly balanced'],['Failure interval','Translation failures +4,000\nCPU 28%, uplink 40%\nPolicy requires normal retention timers']],
 fix:[
 ['Peak mapping count','44,000',['36,000','This excludes retained mappings.'],['48,000','That adds the client count incorrectly to the observed demand.']],
 ['Total pool addresses','3',['2','40,000 ports cannot even serve the current peak.'],['4','80,000 ports is above the smallest sufficient allocation.']]
 ],
 verify:['Replay class turnover and inspect allocation failures, active mappings and retained mappings','Measure existing stream throughput','Count only logged-in users'],
 debrief:'Demand with headroom reaches 52,800 mappings. Three addresses supply 60,000 slots under this gateway’s allocation model. Different port reuse and balancing rules require fresh measurements.',
 recall:['Why can a gateway run out of translation slots before bandwidth saturates?','Each active or retained mapping can occupy a limited address and port combination even when little data moves.'],
 ref:['IETF • Traditional NAT and NAPT','https://www.rfc-editor.org/rfc/rfc3022.html']
}
]);

casesFor('network', [
{
 id:'network-carve',title:'Fit three departments around a reserved block',topic:'CIDR design',stage:4,
 brief:'Design three non-overlapping IPv4 subnets inside 192.0.2.0/24. The last 32 addresses are reserved for a future building. Assign the smallest fitting aligned subnet to each department.',
 lesson:'A /n block contains 2 raised to the power of 32 minus n addresses. Ordinary IPv4 LANs reserve the network and broadcast addresses. Allow for a gateway before choosing a block and align each start to a multiple of its size.',
 inspect:[['Device forecast','Staff 96 endpoints\nLab 50 endpoints\nCameras 29 endpoints'],['Routing plan','One gateway per department\nEndpoint counts exclude gateways\nReserved 192.0.2.224/27'],['Acceptance','No shared LANs\nEach subnet must fit its forecast\nNo changes to the reserved range']],
 fix:[
 ['Staff','192.0.2.0/25',['192.0.2.0/26','Only 62 usable addresses for 97 required.'],['192.0.2.128/25','This includes the future building.']],
 ['Lab','192.0.2.128/26',['192.0.2.192/26','This consumes the reserved /27.'],['192.0.2.128/27','Thirty usable addresses fall short of 51.']],
 ['Cameras','192.0.2.192/27',['192.0.2.192/28','A /28 supplies only 14 usable addresses.'],['192.0.2.224/27','This is the future building block.']]
 ],
 verify:['Enumerate network, first and last host, broadcast and reserved ranges, then check all intersections','Add endpoint counts only','Test one address in staff'],
 debrief:'Staff occupies .0–.127, lab .128–.191 and cameras .192–.223. Every usable camera address has a job. One more camera requires redesign even though the staff subnet has spare room.',
 recall:['How many ordinary endpoints fit in a /27 LAN with one gateway?','29 after reserving network, broadcast and gateway addresses.'],
 ref:['IETF • CIDR addressing','https://www.rfc-editor.org/rfc/rfc4632.html']
},
{
 id:'network-glue',title:'A delegated zone works only with warm caches',topic:'DNS delegation',stage:4,
 brief:'The art department moved its authoritative server. Fresh resolvers cannot discover it, but clients with cached addresses still work. Preserve the delegated server name throughout the lab cutover.',
 lesson:'An authoritative server named inside its own child zone creates a bootstrap dependency. The parent supplies address records called glue to break the cycle. The parent referral and the child’s own authoritative address should agree.',
 inspect:[['Parent referral','art.campus.example NS ns.art.campus.example\nAdditional A 192.0.2.18\nTTL 1800s'],['Child zone','ns.art.campus.example A 192.0.2.81 TTL 300s\nDirect query to .81 authoritative and current'],['Change window','Old .18 offline but recoverable\nBoth can serve identical data\nStart timer after all parent replicas agree\nHonor previous TTLs']],
 fix:[
 ['Parent update','Replace glue with 192.0.2.81',['Change only the child address','A fresh resolver still starts with .18.'],['Delete the glue','The server name depends on reaching the same child zone.']],
 ['Transition','Bring .18 back with the same current zone',['Serve a stale copy on .18','Cached clients would receive conflicting answers.'],['Leave .18 unavailable','Old referrals continue to fail during the transition.']],
 ['Minimum overlap after parent convergence','30 minutes',['5 minutes','This covers the child address TTL only.'],['0 minutes','Cached parent referrals can still direct traffic to .18.']]
 ],
 verify:['Walk the referral from a cold resolver, compare both servers and retest after old glue expires','Query .81 directly','Flush one desktop cache'],
 debrief:'The parent’s 1,800-second TTL governs the modeled overlap. Record when its last replica changed. A real deployment should also monitor residual requests before retiring the old address.',
 recall:['What problem does in-domain DNS glue solve?','It supplies the server address needed to start resolving a zone whose server name is itself inside that zone.'],
 ref:['IETF • DNS delegation and glue','https://www.rfc-editor.org/rfc/rfc1034.html']
},
{
 id:'network-alpn',title:'A dashboard works while its live feed fails',topic:'TLS negotiation',stage:4,
 brief:'A new HTTPS edge serves a browser dashboard and a telemetry client on one listener. Restore both without changing certificate checks or moving either client to cleartext. Preserve the feed’s HTTP/2 end-to-end requirement.',
 lesson:'Application-Layer Protocol Negotiation, or ALPN, lets a TLS client advertise protocol choices and a server select a supported one. A terminating proxy creates a second independent connection upstream. Check what each hop actually negotiated.',
 inspect:[['Client traces','Browser offers http/1.1 → selected http/1.1\nFeed offers h2 → no_application_protocol\nExpected name and trust verified in control test'],['Edge configuration','Public listener allows http/1.1 only\nDashboard pool HTTP/1.1\nFeed pool HTTP/1.1'],['Origin capabilities','Dashboard accepts HTTP/1.1\nFeed requires TLS with h2\nBoth origin identities verified']],
 fix:[
 ['Public ALPN list','h2, http/1.1',['h2 only','The browser cannot negotiate its required protocol.'],['http/1.1 only','The feed still has no common protocol.']],
 ['Feed upstream','TLS with h2',['TLS with http/1.1','The origin rejects the translated protocol.'],['Cleartext HTTP/2','The origin requires TLS.']],
 ['Dashboard upstream','Keep HTTP/1.1',['Force h2','The dashboard origin cannot speak h2.'],['Share the feed origin','That origin does not serve the dashboard.']]
 ],
 verify:['Load the dashboard, stream multiple feed messages and inspect ALPN on both feed hops','Read the certificate expiry','Try only a browser refresh'],
 debrief:'A working browser proved one supported path. Checking both negotiated feed connections exposed a second mismatch that a public listener change alone would have missed.',
 recall:['Why check ALPN twice behind a terminating reverse proxy?','Client-to-edge and edge-to-origin are independent negotiations.'],
 ref:['IETF • ALPN','https://www.rfc-editor.org/rfc/rfc7301.html']
},
{
 id:'network-variants',title:'French notices appear on English kiosks',topic:'Shared caching',stage:4,
 brief:'A public notice endpoint uses one URL for two languages and two content encodings. Make cache reuse safe across variants. Keep shared freshness at five minutes and browser freshness at one minute.',
 lesson:'A shared cache can reuse a response for requests that match the selected Vary fields. The s-maxage directive specifies shared-cache freshness. A private browser cache uses max-age here. An existing entry retains its old response metadata until replaced or invalidated.',
 inspect:[['Origin test','Accept-Language en → Welcome\nAccept-Language fr → Bienvenue\nAccept-Encoding gzip or identity changes bytes'],['Captured response','Vary: Accept-Encoding\nCache-Control: public, max-age=300\nAge: 118'],['Deployment scope','Public GET /notice only\nNo user-specific content\nTargeted eviction supported\nNo cache flush for other paths']],
 fix:[
 ['Vary','Accept-Encoding, Accept-Language',['Accept-Language','Encoded bytes could reach a client that needs identity.'],['Accept-Encoding','Languages remain mixed under one entry.']],
 ['Cache-Control','public, max-age=60, s-maxage=300',['public, max-age=300, s-maxage=60','The browser and shared lifetimes are reversed.'],['public, max-age=60','The shared cache would also use one minute.']],
 ['Old entries','Evict /notice variants after deploying headers',['Wait one browser minute','Old shared entries can remain fresh longer.'],['Clear the full shared cache','Unrelated endpoints lose their cached responses.']]
 ],
 verify:['Warm with French gzip, replay all four combinations and inspect freshness across both cache types','Request only English twice','Check the origin response without the cache'],
 debrief:'The new fields isolate the four representations. Shared eviction cannot erase old browser entries, so allow for their prior freshness window and retest with clean and existing clients.',
 recall:['Which cache directive can override max-age specifically for shared caches?','s-maxage. Include Vary when request headers change the representation.'],
 ref:['IETF • HTTP caching','https://www.rfc-editor.org/rfc/rfc9111.html']
},
{
 id:'network-bfd',title:'Two routers disagree about link failure',topic:'BFD timers',stage:4,
 brief:'Two virtual routers use asynchronous Bidirectional Forwarding Detection. Tune both directions to detect silence in 600 ms in the lab model. Leave transmit and receive intervals fixed.',
 lesson:'A receiver uses the greater of its required receive interval and the peer’s desired transmit interval. Multiply that value by the multiplier advertised by the peer. Detection is calculated independently in each direction.',
 inspect:[['Router A','Desired TX 100 ms\nRequired RX 150 ms\nAdvertised multiplier 2'],['Router B','Desired TX 200 ms\nRequired RX 100 ms\nAdvertised multiplier 5'],['Lab rules','Asynchronous mode, no echo\nTreat intervals as negotiated nominal values\nIgnore jitter and routing convergence\nChange multipliers only']],
 fix:[
 ['Interval for A receiving from B','200 ms',['150 ms','B transmits more slowly than A’s minimum receive interval.'],['100 ms','This belongs to the reverse direction.']],
 ['B advertised multiplier','3',['4','A would calculate 800 ms.'],['6','A would calculate 1,200 ms.']],
 ['A advertised multiplier','6',['3','B receives on a 100 ms interval, so this gives only 300 ms.'],['4','B would declare failure at 400 ms.']]
 ],
 verify:['Simulate silence separately in each direction and measure from last received control packet to local down event','Break both directions and time only the faster event','Measure end-user page load'],
 debrief:'A uses 200 × 3 and B uses 100 × 6. Both equal 600 ms. Scheduling jitter and subsequent route convergence are separate measurements in an operational test.',
 recall:['Whose multiplier controls the local asynchronous BFD detection time?','The peer’s advertised multiplier, applied to the agreed interval for incoming packets.'],
 ref:['IETF • BFD detection time','https://www.rfc-editor.org/rfc/rfc5880.html']
}
]);

casesFor('identity', [
{
 id:'identity-reused',title:'A new student inherits an old profile',topic:'OpenID Connect',stage:1,
 brief:'The school reuses email aliases. A new student’s first sign-in opens a former student’s saved workspace in a test application. Separate their records without removing the archive.',
 lesson:'In OpenID Connect, the issuer identifies the provider and the subject identifies an account at that provider. Use both values from a validated ID token. Email and display names can change or be reassigned.',
 inspect:[['Archived profile','issuer school-A\nsubject 71\nemail editor@school.example\nworkspace W7'],['New sign-in','issuer school-A\nsubject 83\nemail editor@school.example'],['Existing lookup','Match by email → W7\nSecond trusted provider school-B also has subject 83\nNew profile creation approved']],
 fix:[
 ['Lookup key','Issuer + subject',['Email','The same alias links two different people.'],['Subject alone','A second provider also uses 83.']],
 ['New sign-in','Create separate profile for school-A / 83',['Attach to W7','The new student would inherit archived work.'],['Attach to school-B / 83','The two providers have unrelated account namespaces.']]
 ],
 verify:['Test both issuers and confirm the new profile cannot read W7','Check that email is verified','Rename the old display name'],
 debrief:'A verified email says who controls a mailbox at a point in time. The archived identity retains its own workspace. Review any prior exposure through the school’s incident process.',
 recall:['Which pair identifies a returning OpenID Connect account within an app?','The validated issuer and subject, commonly named iss and sub.'],
 ref:['OpenID Foundation • Claim stability','https://openid.net/specs/openid-connect-core-1_0.html#ClaimStability']
},
{
 id:'identity-list',title:'Being on the mailing list grants no folder access',topic:'Active Directory',stage:1,
 brief:'An approved intern gets museum announcements but cannot open the reading room. Grant the existing read permission through a group. Keep the mailing list and publishing rights unchanged.',
 lesson:'A distribution group delivers mail. A security group can be assigned access to a Windows resource. Compare the group type and the actual permission assigned to it before changing membership.',
 inspect:[['Request','Intern ID 410\nRead published exhibits\nNo editing or draft access'],['Directory','Museum-News distribution\nExhibit-Readers security\nExhibit-Editors security'],['Permissions','Published: Readers read, Editors modify\nDrafts: Editors modify\n410 belongs to Museum-News only']],
 fix:[
 ['Membership to add','Exhibit-Readers',['Museum-News','This mail group already includes the intern.'],['Exhibit-Editors','The editor group grants draft access and modification.']],
 ['Resource permissions','Keep existing assignments',['Add a direct read entry for 410','A second grant would outlive removal from the group.'],['Grant Readers access to Drafts','This affects every reader beyond the approved scope.']]
 ],
 verify:['In a fresh session read Published, then confirm edit and Drafts are denied','Send a newsletter','Read the Published folder as an editor'],
 debrief:'A single membership gives the intern the intended rights. Using the existing group keeps the eventual removal and review in one place.',
 recall:['Which Active Directory group type can be assigned resource permissions?','A security group. A distribution-only group serves mailing lists.'],
 ref:['Microsoft • Active Directory groups','https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/manage/understand-security-groups']
},
{
 id:'identity-factors',title:'Two prompts count as one factor',topic:'Authentication',stage:1,
 brief:'A classroom sign-in prototype asks for a password and a separate memorized PIN. The exercise requires one knowledge factor and one possession factor. Keep the password and use only approved equipment.',
 lesson:'A factor describes what a person proves. Passwords and memorized PINs both demonstrate knowledge. A registered physical authenticator can demonstrate possession. The number of prompts alone says little about the factors involved.',
 inspect:[['Prototype','Step 1 account password\nStep 2 separately memorized PIN'],['Inventory','Key K1 registered to learner L7\nKey K2 registered to learner L8\nNo shared devices approved'],['Acceptance','Account L7\nUse one registered possession factor\nExercise uses simulated outcomes, no credentials']],
 fix:[
 ['Second prompt','Registered hardware key',['A second password','Both prompts would measure knowledge.'],['A longer memorized PIN','More digits still test knowledge alone.']],
 ['Expected binding','L7 / K1',['L7 / K2','This key belongs to the other learner.'],['Any registered key','A valid device for another account must not satisfy L7’s challenge.']]
 ],
 verify:['Simulate L7 with K1, then verify missing and mismatched keys fail','Count prompt screens','Confirm K2 works for L8'],
 debrief:'The design checks separate kinds of evidence and a binding to the right account. This exercise tests factor selection only. An assurance evaluation would also review enrollment, recovery and implementation.',
 recall:['Why are a password and a second memorized PIN still one factor category?','Both establish knowledge. A second factor requires a different kind of proof.'],
 ref:['NIST • Authentication factors','https://pages.nist.gov/800-63-4/sp800-63b.html']
},
{
 id:'identity-expire',title:'The visiting designer needs one shift',topic:'Access lifecycle',stage:1,
 brief:'A visiting designer needs to review a campaign for one afternoon. Choose the narrowest role and configure the automatic removal time in UTC. The local offset is fixed for this exercise.',
 lesson:'Time-limited access has a scope and an interval. Check whether the end time is inclusive. With an exclusive end, the grant stops working at that instant. Convert both boundaries to the system’s clock.',
 inspect:[['Sponsor approval','Project Lake only\nRead mockups\nMonday 13:00 through 17:00 local, end exclusive'],['Site clock','Local = UTC−04:00\nGrant engine accepts UTC only'],['Roles','Lake-View reads Lake\nLake-Publish reads and edits Lake\nStudio-View reads all projects']],
 fix:[
 ['Role','Lake-View',['Lake-Publish','Publishing rights exceed the review request.'],['Studio-View','Other projects would become visible.']],
 ['UTC interval','Monday 17:00–21:00',['Monday 09:00–13:00','That subtracts four hours instead of adding them.'],['Monday 13:00–17:00','That treats local time as UTC.']]
 ],
 verify:['Check 16:59, 17:00 and 21:00 UTC and deny a second project throughout','Read one Lake file at 18:00 UTC','Review only the sponsor message'],
 debrief:'At 17:00 UTC Lake opens for reading. At 21:00 UTC access ends. In an actual deployment verify both permission removal and behavior of any sessions already open.',
 recall:['At which instant does a grant with an exclusive end stop working?','Exactly at the specified end time.'],
 ref:['Microsoft • Identity lifecycle workflows','https://learn.microsoft.com/en-us/entra/id-governance/what-are-lifecycle-workflows']
}
]);

casesFor('identity', [
{
 id:'identity-delegate',title:'A calendar preview asks for the whole campus',topic:'Delegated access',stage:2,
 brief:'A timetable app shows a signed-in lecturer their own upcoming events. It never runs in the background. Reduce the fictional API grant while keeping previews working.',
 lesson:'Delegated access acts on behalf of a signed-in user within the permitted scope. Application access acts as the workload itself. An API still has to enforce which records the caller can use.',
 inspect:[['Workflow','GET /me/events\nNo edits, shared calendars or scheduled runs'],['API catalog','Events.Read self, delegated\nEvents.Edit self, delegated\nEvents.Read.All all calendars, application'],['Audit','App currently requests Events.Read.All\nTest lecturer owns C4\nAnother lecturer owns C7']],
 fix:[
 ['Access model','Delegated user',['Application only','This workflow must follow the signed-in lecturer.'],['Shared service account','One account would blend different lecturers’ access.']],
 ['Permission','Events.Read',['Events.Edit','Editing is outside the approved workflow.'],['Events.Read.All','This retains access to other calendars.']]
 ],
 verify:['Read C4 as its owner, reject a C7 request and confirm editing is denied','Check only that the app launches','Open C4 under a separate administrator role'],
 debrief:'The signed-in user and the delegated permission jointly bound the request. The API must enforce ownership even if the client hides other calendars.',
 recall:['Who does an application represent when using delegated permissions?','A signed-in user, within the application’s delegated scope and the user’s own rights.'],
 ref:['Microsoft • Permissions and consent','https://learn.microsoft.com/en-us/entra/identity-platform/permissions-consent-overview']
},
{
 id:'identity-source',title:'A profile rename creates a second account',topic:'SCIM identifiers',stage:2,
 brief:'A directory connector sees an employee’s new username as a new hire. Preserve their existing application record and training history. The HR source guarantees non-reused employee IDs within its own namespace.',
 lesson:'A SCIM service provider assigns the resource id. A provisioning client can supply externalId to correlate its source record. Establish the source namespace before matching. A username may change during a rename.',
 inspect:[['HR event','Source north\nEmployee E14\nOld login l.park → new login lee.park'],['Application directory','north / E14 → id 882, l.park, 32 courses\nsouth / E14 → id 419, other employee'],['Connector behavior','Lookup by new userName → no match\nPATCH /Users/{id} supported\nNo login conflict']],
 fix:[
 ['Match','north + externalId E14',['externalId E14 alone','Two independent sources issue that value.'],['userName lee.park','The target still has the previous username.']],
 ['Write','Update userName on /Users/882',['Create /Users entry for lee.park','The new account would split the course history.'],['Update /Users/419','This modifies the employee from south.']]
 ],
 verify:['Replay the rename twice and confirm one north account retains 32 courses and south is unchanged','Check the new display name','Count successful network requests'],
 debrief:'The source key found the correct existing record. The provider ID selected the update target. Record both and route ambiguous matches to review before any write.',
 recall:['Who assigns SCIM id and externalId?','The provider assigns id. The provisioning client supplies externalId for source correlation.'],
 ref:['IETF • SCIM common attributes','https://www.rfc-editor.org/rfc/rfc7643.html']
},
{
 id:'identity-rule',title:'The department field can be edited by anyone',topic:'Dynamic groups',stage:2,
 brief:'A new design library should admit enabled employees whose HR unit is Studio. The directory has several similar fields. Choose a membership rule that uses authoritative data and excludes contractors.',
 lesson:'Dynamic membership inherits the trustworthiness of its inputs. A value users can edit themselves is a poor basis for a protected entitlement. Evaluate the source of each attribute and whether all conditions must hold at once.',
 inspect:[['Field owners','displayDepartment self-service\nunitCode HR only\nworkerType HR only\nenabled directory only'],['HR map','S17 Studio\nS71 Studio Operations\nemployee or contractor'],['Samples','A enabled employee S17\nB enabled contractor S17\nC disabled employee S17\nD enabled employee S71']],
 fix:[
 ['Unit predicate','unitCode = S17',['displayDepartment = Studio','The display value is self-service.'],['unitCode = S71','This selects Studio Operations.']],
 ['Additional conditions','AND employee AND enabled',['AND (employee OR enabled)','An enabled contractor and a disabled employee could both qualify.'],['AND enabled only','This includes contractor B.']]
 ],
 verify:['Evaluate A–D, confirm only A qualifies and retest after changing a display label','Check one existing Studio member','Rename the group'],
 debrief:'An HR-owned field and two explicit constraints match the request. Audit the upstream writer permissions as well as the directory values before enabling a rule.',
 recall:['What should you check before using an attribute for a sensitive dynamic group?','Who can change that attribute in the directory and every upstream source.'],
 ref:['Microsoft • Dynamic membership rules','https://learn.microsoft.com/en-us/entra/identity/users/groups-dynamic-membership']
},
{
 id:'identity-userinfo',title:'A profile photo belongs to another session',topic:'OIDC UserInfo',stage:2,
 brief:'A test app mixes profile details when two users open adjacent tabs in a simulator. Isolate the incorrect response and redesign the local profile cache. All identity tokens have already passed validation.',
 lesson:'The subject returned by UserInfo must match the subject in the corresponding ID token exactly. A successful HTTP response cannot establish that match. Keep account-specific cached records inside a validated issuer and session context.',
 inspect:[['Session A','Issuer school\nSubject L14\nSession A7'],['Profile response','HTTP 200\nsub L41\nPicture reference photo-41'],['Session B','Issuer school\nSubject L41\nSession B9\nCurrent cache key = school only']],
 fix:[
 ['Mismatched response','Discard for A and repeat within A’s validated context',['Use the photo only','Even a single field could disclose another user’s details.'],['Update A’s subject to L41','A profile fetch cannot replace the authenticated identity.']],
 ['Cache key','Issuer + subject + session',['Issuer alone','Both sessions still collide.'],['Most recent tab number','A tab can be reused after a user changes.']]
 ],
 verify:['Interleave A and B responses and confirm each mismatched subject is rejected','Check that both requests return 200','Reload only the last tab'],
 debrief:'The subject comparison stops a bad response from entering the profile. Separate cache entries reduce accidental mixing. Clear session-specific data on sign-out and investigate earlier cross-user display.',
 recall:['Which UserInfo field must match the validated ID token before accepting profile claims?','The sub value must match exactly.'],
 ref:['OpenID Foundation • UserInfo response','https://openid.net/specs/openid-connect-core-1_0.html#UserInfoResponse']
},
{
 id:'identity-nesting',title:'Two domains share a single report folder',topic:'AD group scope',stage:2,
 brief:'Analysts from two trusted domains need read access in the museum domain. The resource owner permits one new permission entry and requires each domain to manage its own roster.',
 lesson:'An Active Directory global group can group accounts from its own domain. A domain local security group can contain global groups from trusted domains and receive permissions on resources in its own domain.',
 inspect:[['Roster','Campus\\Analysts global security\nMuseum\\Analysts global security\nBoth approved rosters current'],['Resource','Museum\\Reports\nOwner permits one read entry\nNo direct user entries'],['Available groups','Museum\\ReportReaders domain local security\nCampus\\ReportReaders domain local security\nMuseum\\News distribution']],
 fix:[
 ['Resource group','Museum\\ReportReaders',['Campus\\ReportReaders','The folder is outside this domain local group’s resource domain.'],['Museum\\News','A distribution list cannot carry the required permission.']],
 ['Membership and grant','Nest both analyst groups, assign one read entry',['Place both rosters in Museum\\Analysts','A global group cannot take the other domain’s global group as a member.'],['Grant each analyst group directly','This needs two permission entries.']]
 ],
 verify:['Test one analyst from each domain, deny writes and verify an unrelated user stays out','Check one Museum analyst only','Confirm the groups receive mail'],
 debrief:'Local teams own the global rosters. The resource owner manages one domain local grant. Test after membership changes have propagated and users have refreshed their sign-in context.',
 recall:['Which group scope can collect trusted-domain global groups for a resource in its own domain?','A domain local security group in the resource domain.'],
 ref:['Microsoft • Security group scopes','https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/manage/understand-security-groups']
}
]);

casesFor('identity', [
{
 id:'identity-pages',title:'The directory audit misses forty members',topic:'SCIM pagination',stage:3,
 brief:'A connector requests 100 directory resources per page and reports a surprisingly short roster. Reconstruct the next request for a frozen directory. Hold all membership changes until the inventory is complete.',
 lesson:'SCIM list responses use a one-based startIndex. A provider may return fewer items than requested. For a stable ordered list, use the actual page length to find the next start and check distinct IDs against totalResults.',
 inspect:[['Request','GET /Users?startIndex=1&count=100\nFixture sorted by stable id'],['Response','totalResults 100\nstartIndex 1\nitemsPerPage 60\nResources U001 through U060'],['Audit log','Current loop stops on short page\nProvider maximum 60\nFrozen fixture guarantees no concurrent changes']],
 fix:[
 ['Next startIndex','61',['60','This repeats the last item of page one.'],['101','This skips all forty outstanding records.']],
 ['Completion gate','100 distinct IDs, no gaps or repeated page',['A page shorter than 100','The provider caps every page at 60.'],['100 rows including duplicates','Repeated IDs could conceal missing accounts.']]
 ],
 verify:['Collect U001–U100 and inject a repeated page to prove changes stay blocked','Count HTTP success responses','Compare only the first and last IDs'],
 debrief:'The first page covers positions 1–60. The next begins at 61. A changing directory needs additional reconciliation because offset pages can shift during the read.',
 recall:['How do you advance a one-based SCIM list when a provider caps the page size?','Add the number actually returned to the startIndex and detect a stalled or incomplete result.'],
 ref:['IETF • SCIM pagination','https://www.rfc-editor.org/rfc/rfc7644.html']
},
{
 id:'identity-member',title:'Remove one reviewer without replacing the team',topic:'SCIM groups',stage:3,
 brief:'A contractor’s review assignment ended. Remove only that membership, keep the user active in another project and preserve a reviewer added during your change window.',
 lesson:'SCIM PATCH can narrow a multi-valued attribute to a matching value. A conditional write with the provider’s supported version can detect a concurrent change. Refresh the group and recalculate the intended difference after a conflict.',
 inspect:[['Ticket','Remove user ID U18 from group G3 only\nKeep U18 in G8'],['Read at 09:00','G3 version v4 members U10 U18 U20\nG8 members U18'],['Write response','If-Match v4 → 412 Precondition Failed\nNew G3 version v5 members U10 U18 U20 U31']],
 fix:[
 ['Target and operation','G3 remove members[value eq "U18"]',['G3 replace members with U10 and U20','This drops the newly added U31.'],['User U18 set active=false','This affects other projects including G8.']],
 ['Retry context','Recheck v5 then condition on v5',['Resend with v4','The precondition still fails.'],['Replace the v4 roster unconditionally','This can overwrite concurrent additions.']]
 ],
 verify:['Read back G3 as U10 U20 U31 and confirm active U18 still belongs to G8','Verify U18 can sign in','Check only the PATCH status'],
 debrief:'The filtered operation changes one edge in the membership graph. A new concurrent update needs another read and review. Stop after a bounded number of conflicts.',
 recall:['What should a connector do after a version precondition fails on a membership update?','Read the current group, recalculate the smallest approved change and retry conditionally.'],
 ref:['IETF • SCIM PATCH','https://www.rfc-editor.org/rfc/rfc7644.html']
},
{
 id:'identity-freshness',title:'A freshly issued token masks an old sign-in',topic:'OIDC freshness',stage:3,
 brief:'A records app requires authentication within the last five minutes before publishing a transcript. A recent token refresh is being counted as a new sign-in. Correct the check without changing ordinary viewing.',
 lesson:'The iat claim records token issuance. The auth_time claim records when authentication occurred. OpenID Connect max_age is expressed in seconds and requires auth_time in the resulting ID token. Continue to validate all ordinary token properties.',
 inspect:[['Clock','Decision time 12:10:00 UTC\nTrusted clock, no skew in this exercise'],['Validated claims','iat 12:09:50\nauth_time 11:56:00\nexp 13:09:50'],['Policy','Publish only: age ≤5 minutes\nViewing unchanged\nMissing authentication time cannot authorize publication']],
 fix:[
 ['Age used at decision','840 seconds',['10 seconds','That is the token age.'],['3,590 seconds','This is time until expiry.']],
 ['Publishing step','Require reauthentication with max_age=300 and verify auth_time',['Accept because exp is in the future','The lifetime condition is separate from sign-in freshness.'],['Request max_age=5','The value is in seconds and would force unnecessary challenges.']]
 ],
 verify:['Simulate authentication ages 299, 300, 301 and missing, then confirm viewing still works','Inspect only the token issue time','Sign in once and open a transcript'],
 debrief:'The token is ten seconds old, but the sign-in is fourteen minutes old. The new check accepts the first two boundary samples and blocks the latter two until recent authentication is established.',
 recall:['Which claim measures elapsed time since OpenID Connect authentication?','auth_time. Compare it with a trusted clock and the action’s maximum permitted age.'],
 ref:['OpenID Foundation • Authentication request','https://openid.net/specs/openid-connect-core-1_0.html#AuthRequest']
},
{
 id:'identity-pairwise',title:'Moving a portal splits returning accounts',topic:'Pairwise subjects',stage:3,
 brief:'A school moves its admissions portal to a new host. Test users receive new subjects from the same provider. Preserve application history without automatically linking unrelated accounts across applications.',
 lesson:'A provider using pairwise subjects generates different identifiers for different sectors. When no explicit sector identifier is registered, the redirect host can define the sector. An approved migration can supply a verified crosswalk for this single application.',
 inspect:[['Before','Host apply.old.example\nProvider school, pairwise subjects\nNo explicit sector identifier\nPilot P7 subject A31'],['After','Host apply.new.example\nSame provider, no explicit sector identifier\nPilot P7 subject B88'],['Approved mapping','Admissions only\nA31 ↔ B88 verified by provider\nA32 has two candidates, no verified link']],
 fix:[
 ['Likely cause','Changed subject sector',['Issuer changed','The provider stayed the same.'],['Profile picture changed','A photo does not determine the provider’s subject sector.']],
 ['Migration rule','Link verified pair only and hold A32',['Join by matching email','Email can be reused or shared across records.'],['Create new profiles for everyone','Returning users lose the connection to approved history.']]
 ],
 verify:['Confirm B88 sees only A31 history, A32 stays pending and a second app remains separate','Compare the two portal logos','Check only that sign-in succeeds'],
 debrief:'A host migration can change identity mapping as well as routing. Keep the crosswalk scoped, reviewed and reversible. Do not use it to correlate people across unrelated services.',
 recall:['Which registration detail can change a pairwise subject when no explicit sector is set?','The host component of the registered redirect URI.'],
 ref:['OpenID Foundation • Pairwise subjects','https://openid.net/specs/openid-connect-core-1_0.html#PairwiseAlg']
},
{
 id:'identity-poll',title:'A training display polls past cancellation',topic:'OAuth device flow',stage:3,
 brief:'An offline device-flow simulator overloads a test endpoint and keeps waiting after a learner declines access. Correct the polling timeline. Only synthetic response labels are present.',
 lesson:'The device authorization grant supplies a minimum polling interval. An authorization_pending response keeps the current interval. A slow_down response increases it by five seconds for the next and all subsequent polls. A denial ends that attempt.',
 inspect:[['Grant fixture','t=0 interval=4 seconds\nexpires_in=120 seconds\nNo transport delays'],['Recorded sequence','t=4 authorization_pending\nt=8 slow_down\nNext result authorization_pending\nFollowing result access_denied'],['Design','Poll at earliest allowed time\nAutomatic new grants disabled\nNever display a code in the diagnostic report']],
 fix:[
 ['Next two poll times','t=17 and t=26',['t=12 and t=16','The original four-second interval ignores slow_down.'],['t=17 and t=21','The longer interval also applies after the pending response.']],
 ['After access_denied','End attempt and display cancellation',['Poll until t=120','A denial is a terminal result.'],['Start a new grant immediately','The learner did not request another attempt.']]
 ],
 verify:['Replay the clock and confirm polls at 4, 8, 17, 26 only, with no later request','Count just the first two polls','Wait for the original expiry'],
 debrief:'Four plus five gives a nine-second minimum after slow_down. The terminal response at 26 seconds ends the run. A later deliberate retry should receive its own fresh timing state.',
 recall:['How long does an OAuth device-flow slow_down adjustment apply?','Increase the interval by five seconds for that and all subsequent polling waits in the attempt.'],
 ref:['IETF • Device authorization grant','https://www.rfc-editor.org/rfc/rfc8628.html']
},
{
 id:'identity-overage',title:'A veteran employee loses every team role',topic:'Group overage',stage:3,
 brief:'An application sees no group array for a long-serving employee. Restore approved access without treating a missing membership result as permission. Use a simulated directory response.',
 lesson:'A provider can omit an oversized group list and signal overage instead. The application may need an authorized directory query for the validated account and tenant. An incomplete or failed lookup cannot establish membership.',
 inspect:[['Validated claims','Tenant T1, account U7\nGroup overage indicator present\nNo groups array'],['Directory fixture','T1 U7 page 1: G1 through G100\npage 2: G101 through G205\nT2 U7 unrelated account'],['Policy','Archive view requires T1 group G204\nOnly complete local fixture reads accepted\nUnavailable lookup → retryable denial']],
 fix:[
 ['Membership source','Read both pages for T1 / U7',['Use only the first page','G204 is on the second page.'],['Search every tenant for U7','Another tenant may contain an unrelated account.']],
 ['Decision rule','Allow only on confirmed G204 membership',['Treat overage as permission','A large membership count does not identify a particular group.'],['Assume missing array means zero groups','The provider specifically signaled an incomplete token representation.']]
 ],
 verify:['Allow the complete U7 fixture, then deny a missing page and an account lacking G204','Count token claims','Check whether the first page responds'],
 debrief:'The second page establishes this grant. Keep directory failures distinguishable from genuine nonmembership in diagnostics so an outage is visible without opening the archive.',
 recall:['What does a group overage indicator mean when the token has no groups array?','The list exceeded the provider’s token limit. Obtain authoritative membership through the approved lookup.'],
 ref:['Microsoft • Group overage claims','https://learn.microsoft.com/en-us/entra/identity-platform/access-token-claims-reference']
}
]);

casesFor('identity', [
{
 id:'identity-resources',title:'One integration calls two APIs with one cached grant',topic:'OAuth resources',stage:4,
 brief:'A portal reads attendance totals and room counts for the same person. Both providers accept a scope named read. The second API rejects the cached authorization. Separate the two resource contexts using the approved client library.',
 lesson:'A scope describes an allowed action while a resource indicator identifies the intended service. A shared scope string does not make grants interchangeable. A cache must preserve the security context and intended target of every request.',
 inspect:[['Portal trace','Tenant A, user P1, client C1\nAttendance read → OK\nRooms read → cached attendance authorization, rejected'],['Provider contract','One resource per request\nhttps://attendance.example/api\nhttps://rooms.example/api\nEach requires scope read'],['Current cache','Key client + scope\nTenant B also has user P1\nAll tests use fictional grant labels']],
 fix:[
 ['Rooms resource','https://rooms.example/api',['https://attendance.example/api','An attendance grant cannot authorize the rooms service.'],['https://rooms.example/api#read','A resource indicator must not contain a fragment.']],
 ['Cache identity','Tenant, user, client, resource and scope',['Client and scope','Both services still resolve to the same entry.'],['User, client and resource only','The same user label exists in another tenant and scopes could conflict.']],
 ['Existing entries','Discard ambiguous entries and acquire separately',['Relabel old entries for rooms','Changing a label cannot change a grant’s intended target.'],['Reuse until expiry','The same rejection persists until old entries expire.']]
 ],
 verify:['Alternate both APIs for two tenants and verify cross-resource use stays rejected','Test attendance repeatedly','Compare the text of both scopes'],
 debrief:'Resource selection and cache isolation solve distinct problems. Keep ordinary expiry and validation in the library. A successful request to one endpoint proves little about a second one.',
 recall:['Why does a shared read scope fail to identify the correct authorization for two APIs?','Scope describes an action. The resource identifies where the authorization is intended to apply.'],
 ref:['IETF • OAuth resource indicators','https://www.rfc-editor.org/rfc/rfc8707.html']
},
{
 id:'identity-bulk',title:'A batch says success but half the class is missing',topic:'SCIM bulk',stage:4,
 brief:'A school imports a class using SCIM Bulk. The HTTP envelope succeeded but only part of the enrollment exists. Complete the import once without replacing manual group members.',
 lesson:'Bulk results carry per-operation statuses. A client-supplied bulkId can connect a create operation with later references in that request. After a partial failure, reconcile provider resource IDs before building a new request.',
 inspect:[['Bulk result','HTTP 200\nPOST student A 201 → /Users/501\nPOST student B 409 unique userName\nGroup operation 424 failed dependency'],['Source comparison','A externalId E1 → 501\nB externalId E2 → 502, same approved source and verified match\nBoth active'],['Roster G6','Current members 415, 416\nRequested additions E1 and E2\nConnector supports PATCH add']],
 fix:[
 ['Identity plan','Reuse confirmed 501 and 502',['Replay both POST operations','Both students already have provider records.'],['Skip student B','The name conflict has been resolved to the expected existing identity.']],
 ['Group repair','Add 501 and 502 to G6',['Replace members with 501 and 502','This removes the manual members.'],['Use prior request’s temporary bulk IDs','Those references belong to a different request.']],
 ['Retry checkpoint','Re-read G6 and stage missing memberships only',['Retry original bulk envelope','This repeats completed creates.'],['Accept HTTP 200 as completion','The operation statuses still show failures.']]
 ],
 verify:['Confirm four distinct G6 members, two student records and an empty second repair plan','Count successful HTTP envelopes','Look up only student A'],
 debrief:'A 409 alone would never establish identity. The verified source mapping makes reuse safe here. Store per-operation outcomes and reconcile before every retry.',
 recall:['Why can a successful SCIM Bulk HTTP envelope conceal a failed enrollment?','Each operation carries its own result. Inspect those statuses and read back the target resources.'],
 ref:['IETF • SCIM bulk operations','https://www.rfc-editor.org/rfc/rfc7644.html']
},
{
 id:'identity-conflict',title:'Two harmless-looking groups combine into a conflict',topic:'Separation of duties',stage:4,
 brief:'A finance pilot must keep invoice preparation and approval assigned to different people, including inherited permissions. Preserve the existing preparer and nominate one eligible approver. The policy applies across all sessions.',
 lesson:'Static separation of duties forbids a combination of assigned powers. Dynamic separation restricts simultaneous activation during a session. Expand role inheritance before deciding whether a new assignment is safe.',
 inspect:[['Role graph','Intake → Prepare\nShiftLead → Intake + Reports\nControl → Approve\nAudit → Reports'],['Candidates','Nia ShiftLead, must remain preparer\nEli Audit, authorized backup approver\nSol Intake, must retain assigned role'],['Proposal','Assign Control to Nia\nDirect roles have distinct names\nBoth Prepare and Approve on one person prohibited']],
 fix:[
 ['Policy type','Static conflict on effective permissions',['Dynamic conflict at activation','One person could hold both permissions across sessions.'],['Static check on direct role names only','ShiftLead hides inherited preparation.']],
 ['Assign Control to','Eli',['Nia','ShiftLead inherits Prepare through Intake.'],['Sol','Intake directly supplies Prepare.']],
 ['Future role changes','Recompute affected memberships before activation',['Check only new hires','An existing role edit can introduce the same conflict.'],['Review active sessions only','Dormant assignments are covered by the policy too.']]
 ],
 verify:['Expand all roles, simulate separate sign-ins and reject adding Intake to the chosen approver','Compare direct group counts','Confirm both actions work for someone'],
 debrief:'Eli has reporting and approval only. Introducing a new parent role can change many users at once, so repeat the effective-permission check on hierarchy edits as well as user assignments.',
 recall:['What distinguishes static from dynamic separation of duties?','Static rules restrict assignment combinations. Dynamic rules restrict activation in a session.'],
 ref:['NIST • Role-based access control','https://csrc.nist.gov/projects/role-based-access-control/faqs']
},
{
 id:'identity-rehire',title:'A returning employee has two employment records',topic:'Rehire workflow',stage:4,
 brief:'A former cashier returns as a stock planner. The person identifier is stable, but the assignment identifier and approved access changed. Preserve historical activity and prevent delayed events from the old job closing the new one.',
 lesson:'A person and an employment assignment can have different lifetimes. Use the person key for history and the assignment key for job-specific state. Compare event revisions within their defined scope before calculating effective access.',
 inspect:[['HR events','Person P8\nJob J4 rev 11 ended Friday\nJob J9 rev 1 starts Monday 09:00\nJ4 rev 12 correction arrives Monday 10:00, still ended'],['Access matrix','J4 cashier → Till\nJ9 planner → StockRead\nNo overlapping access approved'],['Application state','Account A8 linked to P8, suspended\nHistorical Till entries retained\nNew sponsor approved J9 only']],
 fix:[
 ['Identity linkage','Keep A8 linked to P8 and track both jobs separately',['Compare revisions across P8 as one counter','J9 revision 1 would look older than J4 revision 11.'],['Create a second person for J9','This separates previously linked history without approval.']],
 ['Monday 09:00','Activate A8 with StockRead only',['Restore previous roles first','This briefly restores Till without approval.'],['Keep A8 suspended','The approved assignment has started.']],
 ['J4 correction','Update only J4 and recompute active jobs',['Suspend A8 on any end event','This interrupts the unrelated active assignment.'],['Drop all future J4 events','Historical corrections would be lost.']]
 ],
 verify:['Replay the late correction and its duplicate, then confirm StockRead only and unchanged Till history','Test login before 09:00 only','Compare the employee name'],
 debrief:'P8 links history while J9 supplies the current entitlement. A revision is meaningful only within its own stream. Replaying a correction should leave the resulting permission set stable.',
 recall:['Why keep person and assignment identifiers separate in a rehire workflow?','A person’s history can persist across jobs whose permissions, dates and event counters differ.'],
 ref:['Microsoft • Lifecycle workflows','https://learn.microsoft.com/en-us/entra/id-governance/what-are-lifecycle-workflows']
},
{
 id:'identity-review',title:'An access review removes the wrong membership',topic:'Entitlement review',stage:4,
 brief:'An owner denies access for one contractor after a quarterly review. Two different grants provide the same access, one inherited. Remove the denied entitlement while preserving unrelated work and another reviewer’s approved access.',
 lesson:'Removing one direct grant may leave an inherited path. Trace every route from the user to the resource. A group-level edit changes all its members, so calculate the effect on peers and use a narrower assignment when needed.',
 inspect:[['Grant graph','U1 → Reports directly\nU1 and U2 → Rotation\nRotation → Reports + Scheduling\nU3 → Reports directly'],['Owner decisions','U1 keep Scheduling only\nU2 keep both\nU3 retain Reports\nNo self-approval'],['Approved changes','SchedulingOnly grants Scheduling\nMay replace U1 group assignments\nRotation must remain intact']],
 fix:[
 ['Direct assignment','Remove U1 → Reports',['Keep the direct assignment','Reports would remain accessible after changing groups.'],['Remove U3 → Reports','This affects a different approved user.']],
 ['Inherited assignment','Move U1 from Rotation to SchedulingOnly',['Remove Reports from Rotation','U2 loses approved report access.'],['Add SchedulingOnly alongside Rotation','Rotation still provides Reports.']],
 ['Evidence for closure','Compare effective rights for U1, U2 and U3',['Record membership removals only','That cannot establish the remaining effective rights.'],['Check only Rotation’s definition','The direct grant and user memberships are outside that view.']]
 ],
 verify:['Confirm U1 can schedule but cannot view reports, U2 retains both and U3 retains reports','List direct permissions only','Confirm the review ticket is marked complete'],
 debrief:'Removing both paths satisfies the denied review while the new narrow group preserves scheduling. Compare the before and after graph and retain the owner’s decisions with the result.',
 recall:['Why can a denied access review leave a resource available after a direct grant is removed?','Another role or nested group may independently grant the same permission.'],
 ref:['Microsoft • Access reviews','https://learn.microsoft.com/en-us/entra/id-governance/access-reviews-overview']
}
]);

casesFor('support', [
{
 id:'support-mic',title:'The headset plays audio but the class hears silence',topic:'Windows audio',stage:1,
 brief:'A teacher hears the class through a USB headset. Students hear nothing from the teacher. Restore the microphone without changing the working playback path or recording real students.',
 lesson:'Playback and recording are separate audio paths. An input meter tests whether Windows receives sound. A meeting app can choose a different input from the system default and may keep that selection after a device change.',
 inspect:[['Windows sound','Output USB Headset: test tone heard\nInput USB Mic: test 78%\nInput Dock Mic: test 0%'],['Meeting app','Speaker USB Headset\nMicrophone Dock Mic\nMute off, microphone permission allowed'],['Class rules','Use local test room\nTeacher consents to short test phrase\nDo not retain recordings']],
 fix:[
 ['Meeting microphone','USB Mic',['Dock Mic','This input showed no sound.'],['USB Headset output','The playback endpoint cannot record the teacher.']],
 ['Playback','Keep USB Headset',['Switch to room speakers','This changes the working path and may add echo.'],['Mute speaker output','The teacher could no longer hear the class.']]
 ],
 verify:['Use the test room to hear the phrase in both directions and discard the sample','Play another Windows tone','Read the USB device name'],
 debrief:'The working Windows mic test narrowed the issue to app input selection. A two-way test protects the audio path that was already working.',
 recall:['What does a successful Windows microphone test tell you when one meeting app stays silent?','Windows receives audio. Check the app’s input selection, mute state and permissions next.'],
 ref:['Microsoft • Test microphones','https://support.microsoft.com/en-us/windows/hardware/drivers/how-to-set-up-and-test-microphones-in-windows']
},
{
 id:'support-camera',title:'A Mac camera works in just one meeting app',topic:'macOS camera',stage:1,
 brief:'A staff member can preview the camera in one approved app. Their second approved meeting app shows a permission message. Restore video only for that app with the user present.',
 lesson:'macOS controls camera access per application. A working preview in another app makes a hardware failure less likely. An app may need to quit and reopen after the permission changes.',
 inspect:[['Local preview','Camera image present in Meet A\nMeet A closed after test'],['Meet B','Camera access denied by system\nVideo source built-in camera'],['Privacy settings','Meet A camera allowed\nMeet B camera off, user-adjustable\nBrowser camera off\nUser approves Meet B only']],
 fix:[
 ['Camera permission','Enable Meet B',['Enable browser','Meet B is a separate installed application.'],['Disable Meet A','This breaks an existing workflow without granting Meet B access.']],
 ['Refresh','Quit and reopen Meet B',['Restart a browser tab','The browser does not own this meeting.'],['Change microphone input','The failure concerns video capture.']]
 ],
 verify:['Use Meet B’s private preview and confirm the browser permission stays off','Open Meet A again','Start a real meeting with attendees'],
 debrief:'A private preview confirms the repaired path without sharing the user’s surroundings. The permission remains limited to the approved meeting app.',
 recall:['Why test a camera with another authorized app before replacing hardware?','A working image narrows the problem to the failing app, its settings or its permissions.'],
 ref:['Apple • Camera access','https://support.apple.com/guide/mac-help/mchlf6d108da/mac']
},
{
 id:'support-outbox',title:'Three replies never leave the Outbox',topic:'Classic Outlook',stage:1,
 brief:'Three approved test messages are waiting in classic Outlook for Windows. Webmail works. Deliver each once without recreating the account or sending duplicate replies.',
 lesson:'Outbox items are pending delivery. A desktop mail client can be set to work offline even while the computer has internet access. Check the client state and reconcile pending messages against sent copies before retrying.',
 inspect:[['Status bar','Working Offline\nLast sync 08:35'],['Mail folders','Outbox T1 T2 T3\nSent Items contains none of those IDs\nAll recipients are test inboxes'],['Webmail','New mail available at 09:10\nServer search finds no sent copy of T1, T2 or T3']],
 fix:[
 ['Client setting','Turn off Work Offline',['Turn on automatic replies','That only affects replies to incoming mail.'],['Remove the mail profile','This risks losing access to locally queued work.']],
 ['Pending messages','Let the original queue synchronize',['Recreate three messages in webmail','The original copies could still send later.'],['Move all three to Drafts','Drafts will not send automatically after reconnection.']]
 ],
 verify:['Check Connected, an empty Outbox and exactly one copy of each ID in the test inboxes','Check the webmail homepage','Look for a working network icon'],
 debrief:'The server was available throughout. Confirmation at the test inboxes proves delivery more directly than an empty local queue alone.',
 recall:['What does Working Offline tell you when webmail still works?','The desktop client is disconnected by its own offline setting. Review queued messages before reconnecting.'],
 ref:['Microsoft • Outlook send and receive','https://support.microsoft.com/en-us/outlook/i-can-t-send-or-receive-messages-in-outlook']
},
{
 id:'support-callback',title:'A supplier requests an urgent contact change',topic:'Phishing triage',stage:1,
 brief:'An email asks a purchasing assistant to replace a supplier contact before lunch. It includes a phone number and attachment. Verify the request under the simulated company procedure.',
 lesson:'A familiar display name can accompany an unverified message. Use a contact channel obtained independently of the request. Preserve the original through the approved reporting route so reviewers can examine it safely.',
 inspect:[['Message summary','Display name North Supplies\nNew contact number in attachment\nNo links or attachments opened'],['Supplier record','Approved directory record V14\nKnown purchasing contact on file\nIndependent verification required'],['Procedure','Contact-change requests stay pending until verified\nSuspicious mail → Report Message\nNo forwarding to team lists']],
 fix:[
 ['Verification route','Use the contact in record V14',['Call the number in the attachment','That channel comes from the same unverified request.'],['Reply to the message','The sender would be confirming their own request.']],
 ['Case handling','Hold the change and use Report Message',['Apply the change while waiting','The new contact could receive unrelated business messages.'],['Forward to all purchasers','That distributes an unreviewed attachment.']]
 ],
 verify:['Confirm the independent callback outcome, report receipt and unchanged contact until approval','Check the logo','Trust the message if the sender replies quickly'],
 debrief:'A pending change protects the existing record. Record the callback result in the restricted ticket and leave any investigation or release decision to the authorized team.',
 recall:['Where should the verification number for an unexpected supplier request come from?','An independently maintained supplier directory or another previously verified source.'],
 ref:['CISA • Phishing guidance','https://www.cisa.gov/sites/default/files/2024-09/Secure-Our-World-Phishing-Tip-Sheet.pdf']
}
]);

casesFor('support', [
{
 id:'support-popup',title:'The registration receipt button does nothing',topic:'Browser settings',stage:2,
 brief:'A registration site opens receipts in a separate window. A student has already submitted the form successfully. Retrieve the receipt once without relaxing the browser’s default for other sites.',
 lesson:'A blocked pop-up can interrupt a later display step after the server has stored a submission. Check the transaction state before repeating any write. A site-specific exception can cover the trusted page that opens the new window.',
 inspect:[['Submission history','Registration R82 confirmed\nReceipt available from History → View\nNo second registration needed'],['Chrome indicator','Pop-up blocked on https://register.school.example\nRequested document on https://files.school.example'],['Site policy','Approved opener register.school.example only\nDefault pop-ups blocked\nOne-session exception, remove after use']],
 fix:[
 ['Temporary exception','https://register.school.example',['https://files.school.example','The opening page remains blocked.'],['Allow pop-ups globally','Unrelated sites would also receive permission.']],
 ['Next action','Open R82 from History and select View',['Submit the form again','A second registration might be created.'],['Delete the registration record','That removes the completed transaction.']]
 ],
 verify:['Match receipt R82, confirm one registration, then remove the exception and check the default','Open a new blank window','Reload the registration form'],
 debrief:'The failed step was displaying a receipt. An existing transaction ID provides a safe way to recover that step. Document removal of the temporary exception.',
 recall:['What should you check before resubmitting a form after a blocked receipt window?','Whether the server already recorded the transaction and offers a read-only way to view it.'],
 ref:['Google • Chrome pop-ups','https://support.google.com/chrome/answer/95472?hl=en']
},
{
 id:'support-charging',title:'A docked Mac loses charge during editing',topic:'USB-C power',stage:2,
 brief:'A laptop loses battery charge during a repeatable editing task. Select a supported power path with at least 15 W above the observed load. Preserve use of the separate display.',
 lesson:'A dock can reserve part of its input power for peripherals. The adapter label, cable rating and power reaching the laptop may differ. Compare the negotiated supply with demand under the same workload.',
 inspect:[['Observed load','Editing 72 W sustained\nIdle 18 W\nCurrent Mac power report 60 W'],['Approved paths','Dock: 100 W input, 60 W to laptop\nAdapter A: 96 W direct\nAdapter B: 67 W direct'],['Cables','C1 supports 60 W\nC2 supports 100 W\nDisplay can stay on a separate port\nMac accepts 96 W']],
 fix:[
 ['Power path','Adapter A direct',['Dock output','The dock supplies only 60 W to the Mac.'],['Adapter B direct','67 W falls below the load even before the reserve.']],
 ['Cable','C2',['C1','The cable limits delivery below the 87 W target.'],['Keep the dock as the charging path','This retains the 60 W bottleneck regardless of adapter.']]
 ],
 verify:['Confirm the negotiated supply, repeat the edit and compare battery trend with the display attached','Read the adapter label','Watch battery level while idle'],
 debrief:'The target is 72 + 15 = 87 W. A direct 96 W path with C2 clears it. Charging controls and battery state can affect the observed charge rate, so compare under matching conditions.',
 recall:['Why might a dock marked 100 W deliver less power to the laptop?','The dock and its connected devices can use part of the input budget. Check its rated host output.'],
 ref:['Apple • Mac power adapters','https://support.apple.com/en-us/109509']
},
{
 id:'support-clock',title:'The ticket clock crosses a weekend',topic:'Service targets',stage:2,
 brief:'A resolution target counts only staffed minutes and pauses while waiting for the requester. Calculate the due time and the warning time for the next shift. All times are local.',
 lesson:'Count the intersection of active ticket intervals with the support calendar. A pause spanning closed hours does not subtract those hours twice. Deduct consumed business minutes from the allowance before projecting the deadline.',
 inspect:[['Calendar','Mon–Fri 09:00–17:00\nNo holidays this week\nNo lunch closure'],['Ticket','Friday 15:20 opened\nFriday 16:05 waiting for requester\nMonday 09:35 requester replies\nNo later pauses'],['Targets','Resolution 180 staffed minutes\nWarn with 30 staffed minutes left']],
 fix:[
 ['Remaining on Monday at 09:35','135 minutes',['80 minutes','That counts the full Friday interval through closing, including the pause.'],['180 minutes','The active 45 minutes on Friday still count.']],
 ['Warning / deadline','11:20 / 11:50',['10:45 / 11:15','This starts counting from opening instead of the reply.'],['11:50 / 12:20','This adds the warning period to the allowance.']]
 ],
 verify:['Replay Friday and Monday segments and confirm exactly 180 counted minutes at 11:50','Subtract the opening timestamp from Monday noon','Check only that the ticket is open'],
 debrief:'The clock runs 45 minutes on Friday and 135 minutes after Monday’s reply. The warning belongs 30 working minutes before the deadline. Recalculate if another authorized pause occurs.',
 recall:['How should a waiting interval that overlaps closed hours affect an SLA timer?','Only otherwise countable staffed minutes are paused. Closed hours were already excluded.'],
 ref:['Atlassian • Service calendars','https://support.atlassian.com/jira-service-management-cloud/docs/set-up-sla-calendars/']
},
{
 id:'support-contrast',title:'The help form hides its error instructions',topic:'Accessibility',stage:2,
 brief:'Users overlook required corrections on a support form. Pick the smallest two approved color changes that satisfy the supplied contrast thresholds without changing font sizes.',
 lesson:'WCAG’s minimum contrast criterion uses 4.5:1 for ordinary text and 3:1 for qualifying large text. Compare measured values directly without rounding up. An explicit text cue can also explain an error to someone who cannot distinguish its color.',
 inspect:[['Current form','14 px regular error text 3.80:1\n32 px bold heading 2.90:1\nBoth on a white background'],['Approved error colors','A 4.49:1\nB 4.53:1\nC 7.20:1'],['Approved heading colors','L 2.99:1\nM 3.08:1\nN 5.10:1\nUse lowest passing ratio in each list']],
 fix:[
 ['Error text','B',['A','4.49 falls below 4.5 even if a display rounds it up.'],['C','This passes but exceeds the smallest approved change.']],
 ['Heading','M',['L','2.99 falls short of 3.'],['N','This passes but changes the contrast more than needed.']]
 ],
 verify:['Measure both rendered styles and submit an invalid test form to read the correction','Check the design palette alone','Look at the page title in a different theme'],
 debrief:'B and M meet the thresholds with the least increase among the choices. This test covers text contrast only. Check other interaction states, keyboard navigation and clear error descriptions separately.',
 recall:['Can measured contrast of 4.49:1 pass a 4.5:1 minimum by rounding?','No. Compare the unrounded result against the threshold.'],
 ref:['W3C • Minimum text contrast','https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum']
},
{
 id:'support-revisions',title:'Two offline editors return different handbooks',topic:'Document recovery',stage:2,
 brief:'Two instructors edited separate copies of the same handbook. Reconstruct one candidate for review. Retain both authors’ work and leave conflicting room numbers unresolved until the owner responds.',
 lesson:'The newest file may have branched from the same base as an older copy. Compare each branch with that base. Independent changes can coexist, while two edits to the same fact require an explicit decision.',
 inspect:[['Base R5','Room 12\nStart 10:00\nNo equipment list'],['Copy A 14:00','Based on R5\nRoom 16\nAdded equipment list'],['Copy B 14:15','Based on R5\nRoom 18\nStart changed to 10:30']],
 fix:[
 ['Review candidate','Combine equipment list and 10:30 start in a new copy',['Keep B only','The equipment list exists solely in A.'],['Keep A only','The time change exists solely in B.']],
 ['Room decision','Flag 16 versus 18 for owner confirmation',['Use 18 because B is newer','A later save does not establish the room assignment.'],['Publish room 12 from R5','Both authors changed that value.']]
 ],
 verify:['Compare the new copy against both originals and block publication until room approval','Check the newest modification time','Count the document pages'],
 debrief:'Keep R5, A and B unchanged. Approval should resolve the room number before publishing one identified revision. Both instructors can then continue from the same baseline.',
 recall:['Why compare two independently edited copies with their common base?','It reveals what each editor changed and which differences require a decision.'],
 ref:['Microsoft • Combine revisions','https://support.microsoft.com/en-us/word/combine-document-revisions']
}
]);

casesFor('support', [
{
 id:'support-custody',title:'A restart could erase the only incident record',topic:'Evidence handling',stage:3,
 brief:'A test terminal is already isolated by the response team. A support technician can request one approved collection before routine repair. Preserve the shortest-lived evidence and document the transfer.',
 lesson:'Evidence sources can expire at different rates. A restart changes volatile state. The handoff record should let another responder identify the artifact, origin, collector, time and each transfer. Work from approved copies while retaining the original.',
 inspect:[['Inventory','E5 in-memory failure buffer, lost at restart\nE6 central logs retained 30 days\nE7 asset sheet retained one year'],['Authority','Support coordinates only\nAuthorized collector team Delta\nOnly restricted evidence vault V3 approved'],['Clock','10:15 UTC\nScheduled repair 10:20 UTC\nIncident lead permits deferral until collection receipt']],
 fix:[
 ['First action','Defer repair and request Delta collect E5',['Restart before requesting E5','The volatile buffer disappears.'],['Collect the asset sheet first','The durable sheet can wait while E5 is at risk.']],
 ['Transfer record','V3 receipt with case, asset, collector, UTC and custody history',['Attach original to public support case','The case audience exceeds the approved evidence group.'],['Note only that collection finished','No recipient or artifact can be identified later.']]
 ],
 verify:['Reconcile the E5 receipt with the isolated asset and obtain lead clearance before repair','Check the repair calendar','Confirm E6 still exists'],
 debrief:'The technician coordinates preservation within the assigned role. Record any unavoidable changes and let the incident lead authorize the next recovery step after custody is confirmed.',
 recall:['Which details make an evidence transfer traceable?','Case and artifact identity, source, collector, time, destination and each custody transfer.'],
 ref:['NIST • Forensics in incident response','https://csrc.nist.gov/pubs/sp/800/86/final']
},
{
 id:'support-quarantine',title:'A packaging update triggers endpoint protection',topic:'Detection review',stage:3,
 brief:'An approved teaching app is unavailable on three pilot PCs after an update. Endpoint protection isolated the package. Keep safeguards active and maintain class access while the security team investigates.',
 lesson:'A familiar product name does not establish that a newly detected build is safe. Separate the exact build and detection identifier from the product family. A false positive is a conclusion reached after review.',
 inspect:[['Pilot comparison','Build 6.2 on three PCs → isolated, alert D17\nBuild 6.1 on 42 PCs → no alert'],['Catalog','Build 6.1 approved fallback and still supported\nBuild 6.2 under review\nSeparate verified 6.1 lab stations available'],['Response guide','Security team owns disposition\nNo file export by help desk\nKeep alert evidence restricted']],
 fix:[
 ['Class continuity','Pause 6.2 and use verified 6.1 stations',['Continue 6.2 deployment','That expands a build with an unresolved detection.'],['Wait for review without a fallback','Available approved stations can keep class running.']],
 ['Review handoff','Case D17 with exact build, pilot IDs and detection times',['Mark harmless from the app name','The release and its provenance still need review.'],['Email the isolated file to the vendor','The procedure does not authorize that transfer.']]
 ],
 verify:['Run a 6.1 classroom task, confirm safeguards active and track D17 to an owner','Confirm the app icon exists','Check only that another user can log in'],
 debrief:'Continuity and security disposition are separate decisions. Keep 6.2 paused until security reviews the specific artifact and authorizes a controlled retest.',
 recall:['Why is a previously approved app name insufficient to dismiss a new detection?','A different build or artifact may behave differently. The exact item needs review.'],
 ref:['Microsoft • Detection review','https://learn.microsoft.com/en-us/defender-endpoint/defender-endpoint-false-positives-negatives']
},
{
 id:'support-inspect',title:'The public handbook still contains reviewer comments',topic:'Document privacy',stage:3,
 brief:'A team prepares a Word handbook for an external partner. Preserve internal review history in the master while producing a release candidate with only approved content. No document is sent during the exercise.',
 lesson:'A clean-looking view can hide comments, tracked changes and author metadata that still travel with the file. Work on a copy because some removal actions cannot be undone. Automated inspection complements a review of visible text.',
 inspect:[['Master inventory','Handbook-R8.docx\n17 tracked edits, owner decisions recorded\n3 internal comments\nAuthor properties present'],['Content check','Page 6 includes internal extension 8441\nApproved public number in release sheet\nMarkup display off'],['Release policy','Keep original and decision record\nResolve edits per owner\nRemove internal contacts, comments and author data']],
 fix:[
 ['Revision handling','Apply recorded decisions in a separate release copy',['Hide markup on R8','The underlying comments and revisions remain.'],['Accept all edits in the master','Rejected changes may enter the release and history is altered.']],
 ['Final review','Replace extension, inspect copy and remove internal metadata',['Use document inspection alone','A visible contact in body text may remain.'],['Remove the extension only','Comments and author properties would remain embedded.']]
 ],
 verify:['Reopen with markup visible, reinspect the release, check page 6 and confirm original history intact','View print layout only','Compare document sizes'],
 debrief:'The master retains the decision trail. The release needs both a content check and an inspection for hidden material. Keep the approved candidate separate from the editable source.',
 recall:['Why perform document cleanup on a separate release copy?','It preserves the original review history while allowing potentially irreversible metadata removal.'],
 ref:['Microsoft • Inspect hidden document data','https://support.microsoft.com/en-us/office/collab-files/remove-hidden-data-and-personal-information-by-inspecting-documents-presentations-or-workbooks']
},
{
 id:'support-site',title:'A dashboard loops only in the usual browser profile',topic:'Site data',stage:3,
 brief:'A staff dashboard repeatedly asks the user to choose a campus. A new browser profile works. Recover the original profile with the smallest approved reset and preserve unsynced work.',
 lesson:'A fresh profile changes many variables. Compare extensions, site state and account behavior before concluding which one matters. Clearing site data can end a session or remove local drafts, so check what the browser holds first.',
 inspect:[['Control tests','Same user, same PC, fresh profile succeeds\nExtensions off in both profiles\nServer reports retired campus key from old profile'],['Storage summary','portal.campus.example campus choice and 1 unsynced draft\nnotes.campus.example 7 offline notes'],['App runbook','Draft export and import supported\nOld campus choice cannot be edited in loop\nUser approves portal-only reset']],
 fix:[
 ['Before clearing','Export and reopen the one portal draft locally',['Trust server autosave','The draft is explicitly unsynced.'],['Export the seven notes alone','That leaves the affected portal draft at risk.']],
 ['Scope','Clear data only for portal.campus.example',['Clear all browser data','Other applications and offline notes are outside the approval.'],['Clear browsing history only','The stored campus selection remains.']]
 ],
 verify:['Choose a current campus, reopen the portal, import the draft and verify seven notes remain','Open the new profile again','Check the site status page'],
 debrief:'The retired selection was specific to stored site state. A targeted reset still has consequences, including a possible sign-in prompt. Verify the recovered draft before removing any temporary copy.',
 recall:['What should support check before clearing a single site’s data?','Unsynced drafts, offline work, likely sign-out effects and the user’s approval for that scope.'],
 ref:['Google • Manage Chrome site data','https://support.google.com/chrome/answer/95647?hl=en']
},
{
 id:'support-group',title:'One outage generates forty separate pages',topic:'Alert grouping',stage:3,
 brief:'One service failure produces 40 instance alerts. The on-call lead needs one notification per affected site and service, with critical alerts separated from warnings. Preserve instance detail for diagnosis.',
 lesson:'Grouping bundles notifications that share chosen labels. It can preserve distinct alerts inside each group. Silencing suppresses notifications, which serves a different purpose. Include every label that changes who responds or how urgently.',
 inspect:[['Simultaneous alerts','East checkout critical 40 instances\nWest checkout critical 3\nEast checkout warning 2\nEast search critical 4'],['Labels','site, service, severity, instance\nAll arrivals within the same grouping window'],['Routing','Same training receiver for every alert\nPreserve all affected instance IDs\nNo silences permitted']],
 fix:[
 ['Group by','site, service, severity',['site, service, severity, instance','Each instance creates its own group.'],['service, severity','East and West checkout incidents would merge.']],
 ['Notification body','List instance IDs inside each group',['Report only one representative instance','Responders lose the affected inventory.'],['Use one combined count across services','The response team cannot map the count back to a failure.']]
 ],
 verify:['Replay the fixture and confirm four groups with counts 40, 3, 2, 4 and all 49 IDs','Count individual alert events only','Wait for the first page'],
 debrief:'Grouping changes delivery volume while preserving underlying alerts. The warning stays distinct, and a second site does not disappear into the larger incident.',
 recall:['Why leave instance out of a notification grouping key but include it in the message?','Shared failures can generate one notification while responders retain the complete affected list.'],
 ref:['Prometheus • Alertmanager grouping','https://prometheus.io/docs/alerting/latest/alertmanager/']
},
{
 id:'support-cohorts',title:'The update works on every laptop except one model',topic:'Patch pilots',stage:3,
 brief:'A maintenance pilot shows docking failures after a driver update. Identify the narrowest justified rollout hold and choose the next experiment. The help desk cannot declare root cause from correlation alone.',
 lesson:'Compare failures against the number tested in each cohort. A shared version can hide a model-specific problem. A paired control that changes one factor on the same hardware can narrow the explanation.',
 inspect:[['Pilot counts','Model J dock R version 4: 0/30 fail\nModel K dock R version 4: 6/10 fail\nModel K dock R version 3: 0/10 fail'],['Environment','Same operating system build and dock firmware\nAffected K units have a verified restore image\nNo other dock models in this deployment'],['Release gate','Hold each new model/version cell above 5% failures\nContinue passing cells with monitoring\nOnly isolated lab rollback tests permitted']],
 fix:[
 ['Rollout hold','K with version 4',['J and K with version 4','J passed its own gate.'],['All K versions','The version 3 cell has no observed failures.']],
 ['Next experiment','Retest affected K units on 3 and 4 with dock R fixed',['Try J on another dock and version','Several changed factors obscure the effect.'],['Collect only more J results','This leaves the failing combination untested.']]
 ],
 verify:['Compare paired docking results and confirm the rollout excludes K/4 but retains J monitoring','Report the fleet average only','Count installed packages'],
 debrief:'K/4 failed in 60% of the pilot while J/4 had zero observed failures. A reproduction on the same K hardware strengthens the version hypothesis. Keep monitoring J because a finite sample cannot prove zero risk.',
 recall:['Why compute update failures per model instead of relying on a fleet-wide result?','A large passing model can conceal a serious problem in a smaller hardware cohort.'],
 ref:['NIST • Patch management planning','https://csrc.nist.gov/pubs/sp/800/40/r4/final']
}
]);

casesFor('support', [
{
 id:'support-rehearsal',title:'The service boots before the help desk can use it',topic:'Recovery drills',stage:4,
 brief:'A lab support desk loses its ticket service at 10:00. Recover within 50 minutes with at most 20 minutes of missing work. Staff must be able to search and submit a ticket before recovery counts.',
 lesson:'A recovery point objective limits data loss in time. A recovery time objective limits interruption. Independent tasks can overlap, but a dependency chain adds elapsed time. Include verification in the schedule when the business defines recovery that way.',
 inspect:[['Backup sets','09:30 full verified\n09:45 full verified\n09:55 incomplete, missing attachments'],['Drill timeline','0–5 authorize\nThen restore 30 min and prepare isolated clients 12 min\nBoth required before validation 10 min'],['Constraints','Two teams available after authorization\nNo work on live data\nLast complete ticket in 09:45 set T825']],
 fix:[
 ['Restore point','09:45',['09:30','Thirty minutes of loss exceeds the allowance.'],['09:55','An incomplete set cannot restore the promised workflow.']],
 ['Task plan','Restore and prepare clients in parallel after approval',['Run everything sequentially','5 + 30 + 12 + 10 takes 57 minutes.'],['Begin restore before authorization','The clock includes the approval step.']],
 ['Earliest verified recovery','10:45',['10:35','The restore completes then, before validation.'],['10:57','This ignores the two teams’ parallel work.']]
 ],
 verify:['Search T825, open its attachment and submit a test ticket in isolation by 10:50','Check the service process','Verify the backup folder exists'],
 debrief:'The plan risks 15 minutes of work and reaches verified recovery in 45 minutes. Keep the five-minute time margin visible and separately reconcile tickets created after the backup.',
 recall:['What belongs in the recovery time budget when the desk requires a usable workflow?','Authorization, the longest chain of required recovery steps and the business verification.'],
 ref:['NIST • Contingency planning','https://csrc.nist.gov/pubs/sp/800/34/r1/upd1/final']
},
{
 id:'support-share',title:'A report link reached the wrong team',topic:'Disclosure response',stage:4,
 brief:'A restricted synthetic report was shared with an internal group by mistake. Contain access, preserve the audit evidence and produce a defensible preliminary scope for the privacy lead. The owner group still needs access.',
 lesson:'Permission, recorded access and confirmed download are different observations. Distinct accounts differ from event counts. A gap in logging leaves uncertainty that the incident record should preserve.',
 inspect:[['Access report','Owner group O retained\nUnintended group X: 18 people, no owners\nNo public link\nX access started 13:00'],['Audit excerpt','13:02 X1 preview\n13:04 X1 preview\n13:05 X2 download\n13:06–13:10 missing telemetry\n13:11 X3 preview'],['Response plan','Remove unintended grant immediately\nPreserve restricted audit export\nPrivacy lead handles further assessment']],
 fix:[
 ['Containment','Remove X and retain O',['Remove O only','The unintended readers still have access.'],['Delete the report and its history','This disrupts owners and destroys context needed for review.']],
 ['Preliminary scope','18 potential, 3 observed visitors, 1 observed downloader',['4 visitors and 1 downloader','Two preview events belong to the same account.'],['18 confirmed downloads','A permission is not a download event.']],
 ['Evidence gap','Flag 13:06–13:10 and seek approved secondary logs',['Declare no other access','The missing interval prevents that conclusion.'],['Count all unobserved members as readers','That would present an assumption as evidence.']]
 ],
 verify:['Test denied X and authorized O access, then reconcile distinct IDs and the gap with the privacy lead','Check only that X vanished from a list','Count raw audit rows'],
 debrief:'Three distinct accounts appear in the available logs. The actual count may be higher. Revoking access does not retrieve existing copies, so the authorized lead must assess follow-up.',
 recall:['What should an initial exposure report separate when logs are incomplete?','Potential access, observed distinct access, recorded downloads and intervals with unknown activity.'],
 ref:['NIST • Incident response','https://csrc.nist.gov/pubs/sp/800/61/r3/final']
},
{
 id:'support-staffing',title:'The desks reopen with a morning backlog',topic:'Queue planning',stage:4,
 brief:'A campus help desk has two hours to clear an opening backlog while keeping up with arrivals. Choose the smallest staffing plan that meets the target while preserving one separate escalation specialist.',
 lesson:'Convert staffed time into productive minutes before calculating throughput. Backlog falls only by completions above new arrivals. A forecast based on uniform handling time is a planning model, so compare actual progress with a checkpoint.',
 inspect:[['Demand','Opening queue 36 cases\nNew arrivals 12 per hour, evenly spaced\nHandling time 12 productive minutes each'],['Staff','Each queue agent provides 48 productive minutes per hour\nEight regular queue agents available\nOne escalation specialist cannot join the queue'],['Plan','Two-hour target\nNo priority differences in this fixture\nWork evenly distributed\nAt one hour activate backup if behind plan']],
 fix:[
 ['Required completions over two hours','60',['36','This excludes incoming tickets.'],['48','This adds only one hour of arrivals.']],
 ['Queue agents','8',['7','Seven agents complete 56 tickets in two hours.'],['9 including the specialist','That uses protected escalation capacity.']],
 ['Expected queue at one hour','16',['4','This subtracts completions without adding new tickets.'],['24','This understates throughput from eight agents.']]
 ],
 verify:['Check 32 completions and 16 pending at hour one, then verify the opening cohort and arrivals clear by hour two','Count logged-in agents','Check only the oldest ticket'],
 debrief:'Eight agents complete up to 64 cases in two hours against demand of 60. The four-case margin is small. Longer cases or uneven arrivals should trigger an early reassessment.',
 recall:['Why subtract the arrival rate from the completion rate when estimating backlog clearance?','New cases consume part of the available throughput before the existing queue can shrink.'],
 ref:['Google SRE • Operational load','https://sre.google/sre-book/dealing-with-interrupts/']
},
{
 id:'support-handoff',title:'The vendor cannot reproduce a kiosk crash',topic:'Reproduction design',stage:4,
 brief:'A kiosk crashes only when reading a particular class of import files. Build the shortest evidence-backed vendor reproduction from synthetic inputs. Reproduce the failure while changing one variable at a time.',
 lesson:'A strong reproduction identifies the smallest known failing example and a nearby passing control. A test matrix can expose an interaction between software version and input shape. Keep untested ranges explicit.',
 inspect:[['Synthetic matrix','Version 8, 255 rows → pass\nVersion 8, 256 rows → pass\nVersion 9, 255 rows → pass\nVersion 9, 256 rows → crash C7'],['Fixtures','F255 and F256 identical first 255 rows\nF256 appends one ordinary row\nData contains no student records\nNo larger inputs tested'],['Vendor template','Specify version, input, expected and actual result\nInclude both a size control and a version control\nDo not send files during this exercise']],
 fix:[
 ['Failing case','Version 9 / F256',['Version 8 / F256','This is a passing version control.'],['Version 9 / F255','This is a passing size control.']],
 ['Control pair','9 / F255 and 8 / F256',['8 / F255 and 8 / F256','Neither control keeps version 9 fixed.'],['9 / F255 and 8 / F255','Neither control tests F256 on the earlier version.']],
 ['Claim','Observed C7 at 256 rows on version 9',['All files above 255 rows fail','No larger file was tested.'],['Confirmed memory exhaustion','The matrix provides no memory evidence.']]
 ],
 verify:['Have a second technician replay the three cases offline and match the exact outcomes','Confirm the vendor form opens','Repeat only the failing input'],
 debrief:'The matrix supports a version-specific symptom at one size. A useful follow-up changes the appended row while holding length fixed to distinguish row content from count.',
 recall:['What makes two controls useful for a suspected version and input interaction?','One changes only the version and one changes only the input relative to the failing case.'],
 ref:['Google SRE • Effective troubleshooting','https://sre.google/sre-book/effective-troubleshooting/']
},
{
 id:'support-reopen',title:'A closure dashboard rewards premature fixes',topic:'Support metrics',stage:4,
 brief:'A service manager wants a seven-day durable-resolution rate for tickets first closed this month. Exclude duplicates and cases without a full observation window. Count each eligible original once even if it reopens repeatedly.',
 lesson:'A cohort is a group defined by a common event such as first closure. A ticket closed yesterday has not yet survived seven days. Define the denominator before counting failures, and distinguish a reopened ticket from repeated reopen events.',
 inspect:[['Observation cutoff','Day 20 at 12:00 UTC\nEvery first close at 12:00 UTC\nEligibility requires seven complete days'],['First closes','A day 2, B day 4, C day 10\nD day 13, E day 14, F day 8\nF duplicate of A'],['Reopens','A day 3 and day 5\nC day 19\nOthers none\nCount only reopens within seven days of first closure']],
 fix:[
 ['Eligible originals','A, B, C, D',['A, B, C, D, E','E has only six days of follow-up.'],['A, B, C, D, F','F duplicates A.']],
 ['Seven-day failures','A only',['A and C','C reopened nine days later, outside this measure.'],['Two failures from A','Repeated events still represent one failed ticket.']],
 ['Durable-resolution rate','75%',['50%','This counts an extra failure.'],['80%','This uses an extra eligible ticket.']]
 ],
 verify:['Rebuild the four-row cohort, inspect A and C timelines and confirm D qualifies at the exact boundary','Count all closure events','Compare total tickets received'],
 debrief:'Three of four eligible originals stayed closed for the full window. C still deserves follow-up outside this metric. Publish pending cases separately to avoid hiding recently closed tickets.',
 recall:['Why exclude recently closed tickets from a seven-day durable-resolution denominator?','They have not yet had the full opportunity to reopen during the measurement window.'],
 ref:['Google SRE • Defining indicators','https://sre.google/sre-book/service-level-objectives/']
}
]);

// Expert portfolio work uses fictional files and clocks. No lab needs a privileged account.
projects.push({
 id:'systems-transfer-desk',path:'systems',title:'Rehearse a cross-platform studio migration',duration:'4 weeks · 20–28 hours',
 requires:['systems-cases','systems-longpath','systems-volume','systems-restore','systems-mount'],
 brief:'Build a local migration rehearsal for a studio moving Linux artwork to Mac and Windows workstations. Use a temporary folder and Python’s standard library. Model the target rules in software so the exercise works on any host. Preserve the original paths and contents, including files that the target cannot represent directly.',
 evidence:'id,path,content\nA,Art/Logo.svg,red\nB,Art/logo.svg,blue\nC,Art/Final.svg,cut1\nD,Docs/Intro.txt,hello\nE,Docs/Notes.txt,keep\nF,Audio/Mix.wav,mix2\nG,../Outside.txt,hold\nH,Docs/Notes.txt,draft\n\nTarget rules for this lab\nCompare ASCII paths without case. Separator is /.\nMaximum full path 30 characters including temporary suffix .part.\nRoot label Studio/ counts toward the limit.\nRows are UTF-8 text stand-ins. No trailing newline in file content.',
 milestones:[
  {
   title:'Build a safe source catalog',
   task:'Parse the CSV block into immutable records keyed by ID. Store payloads under generated ID names in a scratch folder. Treat input paths only as proposed names. Reject absolute paths, empty segments and dot traversal before any target write.',
   proof:'Submit a catalog and a test adding an absolute path. Show the scratch tree before and after intake.',
   rubric:['All eight original payloads remain available by ID.','G is held with a specific reason.','No input path controls the source storage location.']
  },
  {
   title:'Model the destination',
   task:'Write a dry-run planner for the fictional comparison and length rules. Report exact duplicate paths separately from capitalization conflicts. Resolve neither automatically.',
   proof:'Show the collision table, the longest original safe path and boundary tests for relative lengths 18 and 19.',
   rubric:['A/B and E/H form separate conflict groups.','Relative length 18 fits exactly and 19 fails.','C, D and F have no collision or length failure.']
  },
  {
   title:'Approve a reversible map',
   task:'Assign distinct names to both sides of each conflict. Store the original path, ID, approved relative path and reason. Block the whole staging operation if any approved names conflict or exceed the model limit.',
   proof:'Demonstrate one rejected mapping and one complete approved map.',
   rubric:['Seven eligible records map one to one.','Every new name passes both target rules.','A rejected map produces zero target files.']
  },
  {
   title:'Stage and compare',
   task:'Build a new version folder. Write each payload through a temporary file there. Compare the resulting bytes with the source and record each result before marking the version ready.',
   proof:'Modify B in the staging area and rerun verification without touching the source.',
   rubric:['A clean run confirms seven byte matches.','A modified B blocks release.','G remains outside the staged tree.']
  },
  {
   title:'Rehearse interruption and rollback',
   task:'Use a small current-version file to select the published tree. Keep a previous version. Interrupt the copy after the third staged file, resume safely and then roll back the selected version.',
   proof:'Capture the active version and reader-visible file count after each action.',
   rubric:['Readers never select an incomplete version.','A retry produces exactly seven files.','Restoring the previous selection leaves both versions intact.']
  },
  {
   title:'Package the handoff',
   task:'Deliver a local command, regression suite, conflict decisions and a short operator guide. Separate simulated naming limits from checks still required on a real workstation.',
   proof:'Run twice from clean directories and compare the sorted mappings and verification summaries.',
   rubric:['Both clean runs agree.','Tests include collisions, unsafe paths, corruption and interruption.','The guide names a release approver and a rollback trigger.']
  }
 ],
 twist:'A partner adds a second staging root named PartnerDrop/ with the same 30-character limit. Keep the original release usable and derive a second approved map.',
 review:'PartnerDrop/ uses 12 characters, leaving 13 for the relative path after the five-character suffix. Recalculate every name, rerun collision checks and retain independent release selections. Show that the first target still resolves to its original bytes.'
});

projects.push({
 id:'network-campus-model',path:'network',title:'Build an offline campus network acceptance test',duration:'5 weeks · 24–32 hours',
 requires:['network-carve','network-trunk','network-relay','network-options','network-truncate'],
 brief:'Model a campus expansion with a local Python program using the standard library. Generate a subnet plan and simulate endpoint-to-service paths from the supplied inventory. Keep every test offline. Your program should explain the first failing dependency and propose the smallest correction without changing a real device.',
 evidence:'Site block 198.51.100.0/24. Reserve final /27.\nAllocate lowest aligned space first in descending demand order.\nVLAN,room,endpoints,deskAccess,relayTarget,option3,option6\n10,Media,80,10,D,first,R\n20,Arts,35,30,D,first,R\n30,Music,21,30,R,second,R\n\nOne gateway per LAN at first usable address. Counts exclude gateway.\nDesk trunk 10,30,99. Core trunk 10,20,30,99.\nManagement VLAN 99 is external to the site block. Preserve it.\nD = DHCP server. R = branch resolver. Upstream DNS UDP permitted, TCP denied.\nShort query returns one record. Long query returns TC, then 18 records over TCP.',
 milestones:[
  {
   title:'Calculate the address plan',
   task:'Use integer arithmetic or Python ipaddress to allocate each LAN. List network, gateway, endpoint range, broadcast and spare capacity. Reject plans that overlap the reserve.',
   proof:'Show allocations and an automated overlap test with one intentionally oversized room.',
   rubric:['Media uses .0/25 and Arts .128/26.','Music uses .192/27, leaving .224/27 untouched.','The oversized case fails without publishing a partial plan.']
  },
  {
   title:'Trace switching',
   task:'Model untagged client traffic entering the desk port and crossing both trunks. Explain every mismatch, even when an earlier failure masks it.',
   proof:'Trace one Arts frame before and after changing just the access VLAN, then after correcting both settings.',
   rubric:['The initial path identifies VLAN 30 at the Arts desk.','The intermediate run exposes missing VLAN 20 on the desk trunk.','The corrected trunk preserves 10, 30 and 99.']
  },
  {
   title:'Simulate lease assignment',
   task:'After switching succeeds, check relay destination, gateway option and resolver option independently. Create a deterministic lease ledger that assigns one distinct usable address per endpoint.',
   proof:'Show Music before and after repairing the relay and gateway. Check every address for duplicates.',
   rubric:['Music targets D and uses gateway .193.','All 136 endpoints receive distinct leases in their assigned LAN.','No lease uses a gateway, network or broadcast.']
  },
  {
   title:'Test resolution paths',
   task:'Build a query simulator with short and truncated responses. Model TCP fallback from R to its upstream only. Report record counts for every room.',
   proof:'Show the failing long query and the scoped transport change.',
   rubric:['Short lookups work before the change.','Long lookups return all 18 records after correction.','Direct client access to upstream stays unavailable.']
  },
  {
   title:'Turn incidents into regression tests',
   task:'Reintroduce each defect independently, then replay the original combined failure. Save a trace of observed failures and blocked tests instead of recording blocked stages as passes.',
   proof:'Submit a matrix of room, fault, first failing stage and expected downstream status.',
   rubric:['Five distinct defects have dedicated tests.','The combined test differentiates a blocked query from DNS failure.','The corrected inventory passes every room.']
  },
  {
   title:'Prepare a change rehearsal',
   task:'Publish a proposed inventory diff, ordered maintenance checklist, rollback copy and acceptance report. Run the entire offline procedure from a clean folder.',
   proof:'Restore the original inventory and compare the resulting failures with the first baseline.',
   rubric:['Rollback reproduces the original defect set.','An unchanged second correction has an empty diff.','The guide includes management reachability and per-room validation.']
  }
 ],
 twist:'Music now needs 32 endpoints plus its gateway. Keep the reserved block and existing room boundaries. Explain whether the current plan can satisfy the change.',
 review:'A /27 has only 30 usable addresses. Music needs a /26, which would consume the reserve at its current location. Document the capacity conflict, block publication and model an approved additional block as a separate scenario.'
});

projects.push({
 id:'identity-access-ledger',path:'identity',title:'Build a replayable access review ledger',duration:'5 weeks · 25–35 hours',
 requires:['identity-rehire','identity-conflict','identity-review','identity-source','identity-member'],
 brief:'Create an offline policy simulator for a school finance office. Use Python and local files or SQLite. Turn fictional HR events into an access plan, show every inherited grant and demonstrate how the plan responds to late records. Never connect the simulator to a directory.',
 evidence:'event,person,job,revision,status,role\n1,P1,J1,1,active,Intake\n2,P2,J2,1,active,Control\n3,P1,J1,2,ended,Intake\n4,P1,J3,1,active,Audit\n5,P3,J4,1,active,Lead\n6,P3,J5,1,active,Control\n7,P1,J1,1,active,Intake\n8,P4,J6,1,active,Audit\n\nIntake → Prepare\nLead → Intake + Reports\nControl → Approve\nAudit → Reports\nConflict: Prepare and Approve on one person. Hold all proposed grants for that person.\nObserved privileges: P1 Prepare, P2 Approve, P3 none, P4 none.',
 milestones:[
  {
   title:'Normalize the event ledger',
   task:'Parse the CSV block and validate identifiers, status, roles and positive integer revisions. Keep an append-only raw fixture and separate reason-coded rejections. Compare revisions within each person and job pair.',
   proof:'Add one invalid status and one unknown role, then print a sanitized intake summary.',
   rubric:['Eight original events are retained.','The two added errors have distinct reasons.','Job identifiers remain separate from person identifiers.']
  },
  {
   title:'Reconstruct employment state',
   task:'Select the highest revision per assignment. Collapse repeated facts and hold conflicting values at an equal revision. Compare forward, reverse and randomized event order.',
   proof:'Show P1’s assignment history and introduce a contradictory J3 revision 1.',
   rubric:['J1 remains ended despite event 7.','J3 remains active in the original fixture.','A same-revision conflict triggers review independent of order.']
  },
  {
   title:'Expand the permission graph',
   task:'Expand role inheritance into terminal permissions and retain each explanation path. Detect a cycle before applying changes. Combine all active assignments per person.',
   proof:'Print both paths from Lead and demonstrate an injected Intake → Lead cycle.',
   rubric:['Lead resolves to Prepare and Reports.','P1 retains only Reports.','A cycle produces a bounded diagnostic and blocks publication.']
  },
  {
   title:'Apply separation rules',
   task:'Evaluate the forbidden combination on combined effective permissions. Record affected assignments and both paths. Keep a review hold distinct from an ordinary empty permission set.',
   proof:'Show the original decision table and the result after a new revision ends J5.',
   rubric:['P3 is held in the baseline.','Ending J5 leaves Prepare and Reports for P3.','P2 remains eligible for Approve.']
  },
  {
   title:'Reconcile an observed directory',
   task:'Return to the baseline. Generate a dry-run diff from observed privileges. Exclude held users from automated writes. Apply removals before additions in a disposable simulation and repeat.',
   proof:'Submit before and after tables, a second diff and the held-user report.',
   rubric:['P1 loses Prepare and gains Reports.','P4 gains Reports and P2 is unchanged.','A second diff is empty while P3 still requires review.']
  },
  {
   title:'Prepare an owner review packet',
   task:'Export a deterministic decision report with source revisions, reasons, proposed changes and approval status. Include a replay command, rollback fixture and automated tests.',
   proof:'Restore the observed state and rerun the complete exercise from a fresh folder.',
   rubric:['The report reproduces every initial decision.','Tests cover late arrivals, conflicts, cycles and multiple jobs.','A reviewer can trace P3’s hold to both source assignments.']
  }
 ],
 twist:'The source corrects P1’s ended J1 with revision 3 and adds an active Intake assignment for P2. Recompute both people without rebuilding unrelated history. P2 already holds Approve.',
 review:'P1 keeps only the active Audit role. P2 now has a prohibited combination and must enter review. Distinguish a blocked proposal from a confirmed revocation of existing access. Route existing risky grants to an accountable owner and verify their final disposition.'
});

projects.push({
 id:'support-review-desk',path:'support',title:'Rebuild a month of service desk performance',duration:'4 weeks · 20–28 hours',
 requires:['support-clock','support-reopen','support-staffing','support-handoff','support-share'],
 brief:'Build a local service desk reporting tool with Python or an offline spreadsheet. Reconstruct response timelines from fictional tickets, test disputed closures and design a handoff that protects internal notes. Generate every result from the input so another technician can repeat the audit.',
 evidence:'id,opened,pause,resume,closed,reopens,duplicate,note\nA,01 09:00,,,01 10:00,03 09:00|04 12:00,,PRIVATE-A\nB,05 16:00,05 16:30,08 09:30,08 11:00,,,PRIVATE-B\nC,08 14:00,,,09 10:00,18 10:00,,PRIVATE-C\nD,10 16:00,,,11 10:00,,,PRIVATE-D\nE,15 09:00,,,15 09:30,,,PRIVATE-E\nF,02 09:00,,,02 10:00,,A,PRIVATE-F\n\nDay 01 is Monday. All timestamps UTC. Staffed Mon–Fri 09:00–17:00.\nTarget ≤120 staffed minutes to first close, excluding a valid pause.\nCutoff day 20 at 12:00. Durable means no reopen within 168 elapsed hours after first closure, including hour 168.',
 milestones:[
  {
   title:'Validate the source',
   task:'Parse the CSV block and translate each day and time into an ordered timestamp. Preserve distinct reopens, validate pause pairs and separate duplicates from original tickets.',
   proof:'Inject a reversed pause and a duplicate that references a missing ticket.',
   rubric:['The fixture has six rows and five originals.','Both A reopens remain available.','Both injected defects are held for review.']
  },
  {
   title:'Reconstruct staffed minutes',
   task:'Intersect each open interval with staffed windows, subtracting only overlapping active pauses. Keep day-level segments for review. Treat the first closure as final for this metric.',
   proof:'Show B across the weekend and C across two shifts. Test exactly 120 minutes.',
   rubric:['B counts 30 Friday minutes and 90 Monday minutes.','C totals 240 minutes and D totals 120.','A, B, D and E meet the target.']
  },
  {
   title:'Build the durability cohort',
   task:'Exclude duplicates and recent closures without a full 168 hours. Count at most one failure per original. Keep later reopens visible outside the metric.',
   proof:'Publish the eligible IDs, exclusions and reopen decision for each row.',
   rubric:['A through D qualify and E is pending.','A fails once and C’s late reopen remains documented.','Three of four eligible originals pass.']
  },
  {
   title:'Publish a minimal dashboard',
   task:'Show the two rates with separate denominators. Export a public summary containing counts and definitions only. Keep the row-level audit in a restricted local folder.',
   proof:'Search the public output for every PRIVATE marker and demonstrate how its figures reconcile with the internal rows.',
   rubric:['The staffed target rate is 4/5.','The durability rate is 3/4.','The public report contains neither ticket IDs nor private fields.']
  },
  {
   title:'Stress the definitions',
   task:'Create test cases at 119, 120 and 121 staffed minutes and at 167, 168 and 169 hours to reopen. Move the cutoff earlier and verify immature tickets leave the eligible cohort.',
   proof:'Save expected and observed values for each boundary and one empty cohort.',
   rubric:['Only 121 misses the staffed target.','167 and 168 fail durability, while 169 does not.','No eligible tickets produces an unavailable rate.']
  },
  {
   title:'Prepare the supervisor handoff',
   task:'Write a one-page review explaining the distinct misses, propose separate investigations and provide refresh instructions for the next cutoff.',
   proof:'Repeat the report with rows reversed and compare sorted outputs.',
   rubric:['The handoff distinguishes A’s reopening from C’s slow first closure.','It assigns each investigation an owner and evidence request.','Ordering changes neither rate.']
  }
 ],
 twist:'The desk declares day 08 a closure day. Recalculate B and C under the new calendar while preserving all original timestamps and the elapsed-hour durability rule.',
 review:'B retains only 30 staffed minutes on day 05. C counts 60 on day 09 and now passes, lifting the staffed result to 5/5. The durability result remains 3/4. Version the calendar and retain the earlier report for comparison.'
});
