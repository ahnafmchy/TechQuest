track('systems','Operating systems','Diagnose storage, permissions, services and resource limits on macOS, Windows and Linux.',[
{
 id:'disk-space', title:'The missing disk space', topic:'macOS', stage:1,
 brief:'A video editor’s Mac needs 20 GiB free to export a project. Find the largest folder in their home directory and identify what to review with them. Leave every file intact.',
 lesson:[
 'Start with capacity|In Terminal, `~` expands to your home directory. `df -h ~` reports space on the filesystem containing that directory. Read the available column. The `-h` flag makes sizes easier to read. APFS volumes can share space, so adding every volume’s free space can double count it.',
 'Follow the biggest branch|The `du` command measures disk usage under a path. On macOS, `du -h -d 1 ~/Documents` shows one level of subfolders plus a total for Documents. Compare the children with each other, excluding the total. Then run the same command on the largest child.',
 'Protect the work|A folder name is a lead. Even cached video can be expensive to regenerate. Ask which project created it, check backup coverage and use the editor’s own cleanup controls with approval. Measurements here are simplified and use an authorized view of the home folder.'
 ],
 lab:{type:'terminal',shell:'zsh',steps:[
 ['Check available space on the filesystem containing your home directory.',['df -h ~','df -h /Users/maya','df -h "$HOME"','df -h $HOME'],'Filesystem     Size  Used  Avail Capacity  Mounted on\n/dev/disk3s5   460Gi 429Gi  6.0Gi     99%  /System/Volumes/Data','Ask df for human-readable sizes. Use ~ for home.'],
 ['Measure home one level deep. Find the largest child, excluding the home total.',['du -h -d 1 ~','du -hd 1 ~','du -hd1 ~','du -h -d1 ~','du -h -d 1 ~/','du -d 1 -h ~','du -h -d 1 /Users/maya','du -h -d 1 "$HOME"','du -h -d 1 $HOME'],' 24G   /Users/maya/Documents\n 39G   /Users/maya/Downloads\n 80G   /Users/maya/Library\n231G   /Users/maya/Movies\n 12G   /Users/maya/Pictures\n386G   /Users/maya','Use du, -h, and -d 1 followed by the home path.'],
 ['Repeat that measurement inside the biggest child to locate the main space consumer.',['du -h -d 1 ~/Movies','du -hd 1 ~/Movies','du -hd1 ~/Movies','du -h -d1 ~/Movies','du -hd1 ~/Movies/','du -d 1 -h ~/Movies','du -h -d 1 /Users/maya/Movies','du -h -d 1 "$HOME/Movies"','du -h -d 1 ~/Movies/'],' 31G   /Users/maya/Movies/Exports\n172G   /Users/maya/Movies/Render Cache\n 28G   /Users/maya/Movies/Source\n231G   /Users/maya/Movies','The 231G entry is the largest child. Append its name to ~/.']
 ]},
 debrief:'The editor is 14 GiB short. Review the 172 GiB render cache first. Confirm those renders can be recreated, get approval and aim for some headroom. Run `df -h ~` again and test the export. A folder’s reported size does not guarantee that many bytes will become available.',
 recall:['Which command reports free space and which walks a directory tree?','df reports filesystem capacity. du estimates usage below a path.'],
 ref:['Apple • Free up storage on Mac','https://support.apple.com/en-us/102624']
},
{
 id:'print-queue', title:'A queue that won’t move', topic:'Windows', stage:1,
 brief:'Two printers fail on one Windows workstation. Both work from the next desk. The support runbook allows a single start of the local print service if it is stopped.',
 lesson:[
 'Find the shared component|A test from another computer helps separate printer issues from local ones. The Windows Print Spooler accepts jobs and hands them off. Its short service name is `Spooler`. Check that service before changing two printer configurations.',
 'Read, act, verify|In an authorized PowerShell session, `Get-Service -Name W32Time` checks a service by short name. `Start-Service -Name W32Time` requests a start and normally prints nothing. Substitute the service under investigation. Inspect it again before testing the original workflow.'
 ],
 lab:{type:'terminal',shell:'PowerShell',steps:[
 ['Read the local Print Spooler status by service name.',['Get-Service -Name Spooler','Get-Service Spooler','Get-Service -Name "Spooler"','get-service spooler'],'Status   Name     DisplayName\nStopped  Spooler  Print Spooler','Use Get-Service with the short name Spooler.'],
 ['Use the permitted action for this status.',['Start-Service -Name Spooler','Start-Service Spooler','Start-Service -Name "Spooler"','start-service spooler'],'','Start the stopped service by its short name.'],
 ['Check the same service again.',['Get-Service -Name Spooler','Get-Service Spooler','Get-Service -Name "Spooler"','get-service spooler'],'Status   Name     DisplayName\nRunning  Spooler  Print Spooler','Repeat your original status query.']
 ]},
 debrief:'The spooler now reports Running. Check for queued duplicates before sending a test page. If it stops again, collect timestamps and service events for escalation. A running process alone cannot prove that jobs print.',
 recall:['Why check the service when two printers fail on only one machine?','It is a local dependency shared by both print paths.'],
 ref:['Microsoft Learn • Get-Service','https://learn.microsoft.com/powershell/module/microsoft.powershell.management/get-service']
},
{
 id:'path-search', title:'Readable file, denied path', topic:'Linux', stage:1,
 brief:'The reporting process cannot open a CSV by its full path. Trace ordinary Linux mode bits for this account. There are no extended ACLs, capabilities or other policy restrictions in this lab.',
 lesson:[
 'Choose one permission class|Read the nine mode bits in three groups for owner, group and others. Use owner bits when the process owns the file. Otherwise use group bits if its group matches, then others if neither matches. Do this independently for each path component.',
 'Enter versus list|A directory needs search permission (`x`) to traverse a known name. Read permission (`r`) lets you list names. With `r--` on a directory you may see a filename yet lack permission to reach it. For the final CSV, check read permission.'
 ],
 evidence:'Process   uid=reports   groups=reports,finance\ndrwxr-xr-x   root  root     /\ndrwxr-xr-x   root  root     /srv\ndrwxr-----   maya  finance  /srv/ledger\ndrwxr-x---   maya  finance  /srv/ledger/daily\n-rw-r-----   maya  finance  /srv/ledger/daily/sales.csv',
 lab:{type:'fields',goal:'Identify the first failed permission check and the smallest missing bit.',fields:[
 ['First blocked directory (absolute path)',['/srv/ledger','/srv/ledger/'],'Read each parent in order and find the first missing search permission.'],
 ['Applicable permission class at that directory',['group','g'],'The process belongs to finance and does not own this directory.'],
 ['Missing permission letter',['x'],'Which bit allows lookup of a known child?'],
 ['Current three group bits on the CSV',['r--'],'Read the middle triplet on the last line.']
 ]},
 debrief:'With the owner’s approval, adding group search to /srv/ledger would allow this traversal. Review who else belongs to finance first. Test as the reporting account and verify that it still cannot change the CSV.',
 recall:['What permission allows traversal through a directory by a known filename?','The directory’s execute bit, also called search permission.'],
 ref:['Linux manual • Path resolution','https://man7.org/linux/man-pages/man7/path_resolution.7.html']
},
{
 id:'login-agent', title:'At boot or at login?', topic:'macOS', stage:2,
 brief:'A sync menu appears for every local user. An inventory collector needs to work even when nobody has logged in. Map each job to the macOS launchd directory that fits its scope.',
 lesson:[
 'Look for the job’s context|A LaunchAgent runs in a user context. A LaunchDaemon runs in the system context and should avoid depending on a graphical login. A daemon can use a dedicated service account. System scope alone does not justify running the job with elevated privileges.',
 'Locate the definition|A user’s Library holds personal agents. The machine-wide Library holds administrator-installed agents and daemons. Apple supplies operating system jobs under /System/Library. Inspect those for context and leave the protected files in place.'
 ],
 lab:{type:'match',goal:'Match each property list to its conventional location.',pairs:[
 ['Maya’s personal login helper','~/Library/LaunchAgents'],
 ['Company menu for each logged-in user','/Library/LaunchAgents'],
 ['Company collector available before login','/Library/LaunchDaemons'],
 ['Apple-supplied per-user job','/System/Library/LaunchAgents'],
 ['Apple-supplied system job','/System/Library/LaunchDaemons']
 ],hint:'Choose the owner’s Library first. Then decide whether the job belongs to a login session.'},
 debrief:'A machine-wide agent can explain a menu in multiple sessions. Verify the exact label, executable and management source before changing anything. Check both a fresh login and a reboot. Modern apps may manage background items through service management APIs.',
 recall:['Why can a LaunchAgent installed in /Library still depend on login?','It is available to multiple users but runs inside their user sessions.'],
 ref:['Apple • Script management with launchd','https://support.apple.com/guide/terminal/apdc6c1077b-5d5d-4d35-9c19-60f2397b2369/mac']
},
{
 id:'event-window', title:'Six minutes of evidence', topic:'Windows', stage:2,
 brief:'A Windows service exited unexpectedly shortly after 09:10 local time today. Restrict an existing event query to the system log and the relevant six minutes.',
 lesson:[
 'Filter at the source|Get-WinEvent accepts a hashtable containing a log name, provider, event ID and time bounds. Filtering before records reach the PowerShell pipeline reduces work. The same numeric ID can mean different things for different providers.',
 'Make time explicit|The helper variables in this ticket are DateTime values in local time. A duration of six minutes from 09:10 ends at 09:16. Record the UTC offset when comparing other machines. A clock reading alone can be ambiguous during daylight saving changes.'
 ],
 evidence:'Incident window   $from = 09:10   $to = 09:16\nExpected source   Service Control Manager\nEvent catalog     7031 = service terminated unexpectedly\n                  7045 = new service installed',
 lab:{type:'edit',lang:'PowerShell',goal:'Keep the five-key query structure. Set the correct log, provider, numeric ID and window using $from and $to.',start:"Get-WinEvent -FilterHashtable @{\n  LogName = 'Application'\n  ProviderName = 'Service Control Manager'\n  Id = 7045\n  StartTime = $to\n  EndTime = $from\n}",solution:"Get-WinEvent -FilterHashtable @{\n  LogName = 'System'\n  ProviderName = 'Service Control Manager'\n  Id = 7031\n  StartTime = $from\n  EndTime = $to\n}",checks:[
 ['System log and filter',/^Get-WinEvent[ \t]+-FilterHashtable\s+@\{\s*LogName\s*=\s*(['"])System\1\s*$/im,'Use the System log in the hashtable.'],
 ['Provider and event',/^\s*ProviderName\s*=\s*(['"])Service Control Manager\1\s*\n\s*Id\s*=\s*7031\s*$/im,'Find the event for an unexpected exit in this provider’s catalog.'],
 ['Chronological bounds',/^\s*StartTime\s*=\s*\$from\s*\n\s*EndTime\s*=\s*\$to\s*\n\s*\}\s*$/im,'The earlier variable belongs in StartTime.']
 ]},
 debrief:'Read the returned messages to identify which service stopped. Correlate any recovery action with application error events and the user’s report. This event tells you a termination happened. A crash dump or application log may explain why.',
 recall:['Why pair event ID with provider name?','Event IDs are scoped to their provider and can repeat elsewhere.'],
 ref:['Microsoft Learn • FilterHashtable queries','https://learn.microsoft.com/en-us/powershell/scripting/samples/creating-get-winevent-queries-with-filterhashtable']
},
{
 id:'systemd-dropin', title:'The stale service definition', topic:'Linux', stage:2,
 brief:'The team approved a new systemd drop-in on a drained worker. The old worker process still points at an obsolete directory. Apply the staged definition and check that a replacement starts.',
 lesson:[
 'Three versions can coexist|There is a file on disk, a unit definition loaded by the system manager and a running process with its own startup arguments. `systemctl cat app.service` shows the backing files. A newly edited file can differ from the loaded definition.',
 'Apply in layers|In this authorized console, `systemctl daemon-reload` makes systemd reread units. Then `systemctl restart app.service` creates a process using the new definition. A service-specific reload asks the application to reread its own configuration instead. Check `systemctl status app.service` afterward.'
 ],
 evidence:'Host worker-3   |   Service ledger.service   |   Old PID 410\nApproved directory /srv/ledger/v2   |   Traffic drained',
 lab:{type:'terminal',shell:'bash',steps:[
 ['Inspect the unit and its drop-in on disk.',['systemctl cat ledger.service','systemctl cat ledger'],'# /etc/systemd/system/ledger.service\n[Service]\nExecStart=/opt/ledger --root /srv/ledger/v1\n# /etc/systemd/system/ledger.service.d/root.conf\n[Service]\nExecStart=\nExecStart=/opt/ledger --root /srv/ledger/v2','Use systemctl cat with the unit name.'],
 ['Refresh the manager’s unit definitions.',['systemctl daemon-reload'],'','This action applies to the manager as a whole.'],
 ['Replace the old process on this drained worker.',['systemctl restart ledger.service','systemctl restart ledger'],'','Restart only ledger.service.'],
 ['Check the new process and command line.',['systemctl status ledger.service','systemctl status ledger','systemctl status ledger.service --no-pager'],'ledger.service   active (running)\nMain PID: 629\n  629 /opt/ledger --root /srv/ledger/v2','Ask systemctl for the unit status.']
 ]},
 debrief:'The blank ExecStart cleared the previous command list. The new PID uses v2. Run a known ledger read and inspect error rates before routing traffic back. If the test fails, restore the approved prior definition, reload and restart while drained.',
 recall:['Why can a unit file show new options while the service runs with old ones?','Files on disk, manager state and a live process update at different times.'],
 ref:['systemd • systemctl manual','https://www.freedesktop.org/software/systemd/man/latest/systemctl']
},
{
 id:'share-permissions', title:'The read-only share', topic:'Windows', stage:3,
 brief:'Alex edits a report on the Windows server but can only read it over SMB. Reconcile the access checks before changing any permissions.',
 lesson:[
 'Read both gates|Access over SMB must pass the share permission check and the filesystem check. Local file access skips the SMB gate. For this exercise, only the listed allow entries apply, there are no denies and each user is accessing the same file with the same group membership.',
 'Combine grants inside each gate|A user can receive rights through several groups at a single gate. For ordinary read and edit operations, combine those grants first and then keep only rights allowed at both gates. In icacls output, (I) marks inheritance, (M) means Modify and (R) means Read.'
 ],
 evidence:'Group membership\n  Alex   Editors, Staff\n  Sam    Staff, Reviewers\n  Kai    Editors, Publishers\n\nSMB share: Reports\n  Staff        Read\n  Publishers   Change\n  Reviewers    Change\n\nNTFS: report.txt\n  Editors:(I)(M)\n  Staff:(I)(R)\n  Reviewers:(I)(R)',
 lab:{type:'fields',goal:'For each user enter the highest permitted operation, read or edit. Then name the gate limiting Alex.',fields:[
 ['Alex locally',['edit','modify'],'The local check includes Editors.'],
 ['Alex over SMB',['read'],'Compare Staff on the share to Editors on the file.'],
 ['Sam over SMB',['read'],'Look for a file grant allowing edits.'],
 ['Kai over SMB',['edit','modify'],'Publishers passes the share gate and Editors passes the file gate.'],
 ['Gate limiting Alex remotely',['share','smb','smb share','share permissions'],'Which gate exists only on the remote path?']
 ]},
 debrief:'For Alex, broadening NTFS would leave the SMB restriction in place. Ask the resource owner whether Editors should have Change on this share and review the other files that would expose. Test read and write with a disposable file and verify a read-only user still cannot write.',
 recall:['How do share and NTFS permissions combine for an SMB request?','The requested operation must be allowed by both checks.'],
 ref:['Microsoft Learn • Reading icacls entries','https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/icacls']
},
{
 id:'inode-pressure', title:'No space with 41 GiB free', topic:'Linux', stage:3,
 brief:'An ext4 telemetry spool stopped accepting new records. Filesystem quotas are disabled. Find out which finite resource ran out and where it went.',
 lesson:[
 'Two dimensions of capacity|A filesystem can run out of metadata slots before it runs out of data blocks. An inode holds metadata about a file. Many tiny independent files can consume millions of inodes. Multiple hard links to one file share an inode.',
 'Stay on the affected mount|Pass the affected path to GNU `df -h` for blocks and `df -i` for inode counts. GNU `du --inodes -x -d 1 /path` summarizes one level without crossing filesystems. On a busy service, even a read-only walk can cause I/O pressure. This lab uses a quiet replica.'
 ],
 evidence:'write /var/spool/metrics/incoming/next.json\nopen: No space left on device',
 lab:{type:'terminal',shell:'bash',steps:[
 ['Check block capacity for /var/spool/metrics.',['df -h /var/spool/metrics','df -h /var/spool/metrics/','df -h /var/spool/metrics/incoming'],'Filesystem  Size  Used  Avail  Use%  Mounted on\n/dev/vdb1    60G   16G    41G   29%  /var/spool/metrics','The path selects the relevant mount.'],
 ['Compare inode capacity on the same mount.',['df -i /var/spool/metrics','df -i /var/spool/metrics/','df -i /var/spool/metrics/incoming'],'Filesystem  Inodes   IUsed    IFree  IUse%\n/dev/vdb1   3900000  3900000      0   100%','Use the inode flag with df.'],
 ['Count inodes one level below the mount, staying on this filesystem.',['du --inodes -x -d 1 /var/spool/metrics','du --inodes -x -d 1 /var/spool/metrics/','du --inodes -x --max-depth=1 /var/spool/metrics','du --inodes -xd 1 /var/spool/metrics'],'   10491  /var/spool/metrics/incoming\n 3889508  /var/spool/metrics/retry\n 3900000  /var/spool/metrics','Use GNU du with --inodes, -x and a depth of one.']
 ]},
 debrief:'The retry queue dominates inode use. Coordinate backpressure, preserve records and restore the consumer or use an approved archival path on another mount. Recheck free inodes and a test enqueue. Add an alert on both capacity dimensions and cap retry growth.',
 recall:['Why can creating a tiny file fail even with free blocks?','The filesystem may have exhausted its supply of inodes.'],
 ref:['Linux manual • df','https://man7.org/linux/man-pages/man1/df.1.html']
},
{
 id:'privacy-payload', title:'The conflicting Mac profiles', topic:'macOS', stage:4,
 brief:'A supervised Mac stopped backing up Documents after two changes. The device team rolled out a new app build and a stricter privacy profile. Find the smallest policy correction that fits the approved exception.',
 lesson:[
 'Find the responsible executable|macOS privacy controls can block a process that passes ordinary file permissions. Identify the responsible app using privacy logs. Match its bundle identifier and code signing requirement to the deployed Privacy Preferences Policy Control (PPPC) payloads. A UI and a background helper can have different identities.',
 'Evaluate the overlap|When multiple PPPC profiles apply to the same service and identity, the more restrictive setting wins. First exclude rules whose signing requirements do not match. Adding another allow cannot fix a matching deny.',
 'Constrain the change|The JSON below is a simplified inventory of policy assignments, not an Apple configuration profile. Change only the affected pilot Mac’s assignment. Leave the organization’s baseline in place elsewhere and keep unrelated permissions closed.'
 ],
 evidence:'Responsible app   com.acme.backup.helper    Team NEW42\nAuthorized scope  Documents only on pilot Mac P17\nMatching setup    P17 is in both Staff and BackupPilot\nPolicy IDs        old-17   helper / OLD17   Documents allow\n                  base-9   helper / NEW42   Documents deny\n                  pilot-2  helper / NEW42   Documents allow\n                  ui-2     UI / NEW42       Documents allow\nAll helper rows refer to the bundle ID above.',
 lab:{type:'json',goal:'Fill out the exception request. Use the matching allow profile and exclude this Mac from the conflicting deny rule. Preserve all other fields and keep full disk access off.',start:{device:'P17',bundleId:'com.acme.backup.ui',service:'Documents',keepAllow:'old-17',excludeRule:'',fullDiskAccess:true},solution:{device:'P17',bundleId:'com.acme.backup.helper',service:'Documents',keepAllow:'pilot-2',excludeRule:'base-9',fullDiskAccess:false},hint:'Match both the helper and its NEW42 signature. The stricter matching rule takes precedence. Put the deny ID in excludeRule.'},
 debrief:'Get the exception reviewed, then confirm the intended effective profiles on P17. Use a test document to verify backup and restore. Confirm unrelated directories remain restricted and a nonpilot Mac still has the baseline. Record who owns the exception and when it expires.',
 recall:['Why might adding a second matching PPPC allow leave access denied?','A matching deny in another applicable payload can still win.'],
 ref:['Apple Platform Deployment • PPPC payload settings','https://support.apple.com/guide/deployment/dep38df53c2a/web']
},
{
 id:'memory-boundary', title:'A kill below the host limit', topic:'Linux', stage:4,
 brief:'A batch worker restarted during a large import. The host had 8 GiB free. Determine whether a local memory limit explains the failure, then size a controlled retry.',
 lesson:[
 'Read the boundary|A Linux cgroup v2 child can hit its own `memory.max` even on an idle host. A high watermark at `memory.high` applies reclaim pressure. At the hard limit, failed reclaim can lead to a cgroup out-of-memory event. A process exit of 137 often signals SIGKILL but cannot identify who sent it.',
 'Compare counters over time|Use deltas from the same cgroup lifetime. `memory.events.local` excludes descendant events. The max counter tracks pressure against the hard limit. The oom_kill counter records killed processes and needs kernel logs to attribute the cause. Current memory can drop sharply after a kill.',
 'Budget from peaks|Convert bytes to MiB by dividing by 1,048,576. For this replay the measured baseline includes every fixed cost. Assume independent tasks have additive peak usage. Leave the specified buffer untouched and round concurrency down.'
 ],
 evidence:'cgroup /slice/import   (same instance)\nmemory.max = 536870912 bytes\nlocal events       08:59    09:04\n  high                11       29\n  max                  2       81\n  oom                  0        3\n  oom_kill             0        1\n09:03 kernel: memory cgroup out of memory, /slice/import, killed PID 901\n09:04 memory.current = 89128960\nReplay profile   baseline 80 MiB, per task 92 MiB, reserve 64 MiB',
 lab:{type:'fields',goal:'Complete the incident calculations for this cgroup. Enter numbers without units.',fields:[
 ['Hard limit in MiB',['512'],'Use the binary conversion in the lesson.'],
 ['Increase in max events',['79'],'Subtract the earlier count from 81.'],
 ['Number of processes killed by an OOM killer during the interval',['1'],'Use oom_kill rather than the number of oom events.'],
 ['Largest safe task count under the replay assumptions',['4'],'Subtract baseline and reserve, then divide by the per-task peak and round down.'],
 ['Unused MiB at that count, including the reserve',['64'],'Subtract fixed usage and all active task peaks from the hard limit.']
 ]},
 debrief:'Four tasks use 448 MiB and leave the full 64 MiB buffer. Replay gradually, watch latency and event deltas, and stop if the memory model breaks. Check parent limits and concurrent siblings before relying on this budget on another host.',
 recall:['Why can a process suffer an OOM kill while its host still has free RAM?','A local cgroup or ancestor can reach a separate hard memory limit.'],
 ref:['Linux kernel • cgroup v2 memory controller','https://docs.kernel.org/admin-guide/cgroup-v2.html']
}
]);

track('network','Networking','Follow a request through DNS, IP routing, TCP, TLS, VPNs and proxies.',[
{
 id:'zone-desk',title:'Read the zone file',topic:'DNS',stage:1,
 brief:'A company is moving its help desk. Identify which DNS records control each part of the move before sending a change request.',
 lesson:[
 'Names are typed|A DNS query asks for a name and a record type. A records hold IPv4 addresses and AAAA records hold IPv6 addresses. A CNAME makes a name an alias of another name. Following that alias may require another lookup. A trailing dot marks an absolute name in a zone file.',
 'Other jobs in the zone|MX records direct mail to hostnames, with smaller preference values tried first. TXT records hold text, including vendor verification strings. NS records identify name servers. A cached answer has a remaining lifetime in seconds, called its TTL.'
 ],
 evidence:'help.example.  300  IN  CNAME  portal.example.\nportal.example. 60  IN  A      192.0.2.15\nportal.example. 60  IN  AAAA   2001:db8::15',
 lab:{type:'match',goal:'Map each request to the record type the DNS administrator should review.',pairs:[
 ['Move the portal’s IPv6 endpoint','AAAA'],['Point help at a different canonical name','CNAME'],['Update the portal’s IPv4 address','A'],['Change inbound mail preference','MX'],['Publish a domain verification string','TXT'],['Check delegated name servers','NS']
 ],hint:'Separate host addresses from aliases. Look for the mail, verification and delegation records in the second lesson.'},
 debrief:'Changing the portal address can affect every alias that follows it. Capture both address families, check the target certificate for the original help name and test cached and uncached resolution during the move.',
 recall:['Does a CNAME send a browser an HTTP redirect?','No. It supplies another DNS name. The original URL and requested hostname stay in use.'],
 ref:['RFC 1035 • DNS records and messages','https://www.rfc-editor.org/rfc/rfc1035.html']
},
{
 id:'ipv4-bench',title:'Fit a printer into the subnet',topic:'TCP/IP',stage:1,
 brief:'An office printer cannot reach its configured gateway. Calculate the usable range for the supplied IPv4 subnet and spot the invalid setting.',
 lesson:[
 'Count the host bits|IPv4 has 32 bits. The slash number counts network bits. A /27 leaves five bits, giving 2 to the fifth power or 32 addresses. For a standard broadcast subnet of this size, reserve the first address for the network and the last for broadcast.',
 'Find the block|When the first three octets are fixed, count in steps of the block size in the final octet. In a /27, address .78 belongs to .64 through .95. Hosts use .65 through .94. An ordinary directly connected gateway must also be reachable on that link.'
 ],
 evidence:'Printer   192.0.2.146/26\nGateway   192.0.2.193\nIPAM      first usable host reserved for router',
 lab:{type:'fields',goal:'Enter full IPv4 addresses and one host count. Assume a conventional broadcast LAN.',fields:[
 ['Network address',['192.0.2.128'],'Six host bits give blocks of 64. Find the block containing 146.'],
 ['Broadcast address',['192.0.2.191'],'Add 63 to the network address.'],
 ['Usable host count',['62'],'Reserve the first and last of the 64 addresses.'],
 ['Router address according to IPAM',['192.0.2.129'],'Use the first host after the network address.']
 ]},
 debrief:'The configured gateway belongs to the adjacent block. Verify the actual router interface, address assignment and VLAN before changing the printer. Test a local print, then an authorized routed print from another subnet.',
 recall:['How many IPv4 addresses are in a /26 before reservations?','64. Six host bits give 2⁶ combinations.'],
 ref:['RFC 4632 • CIDR prefixes','https://www.rfc-editor.org/rfc/rfc4632.html']
},
{
 id:'handshake-trace',title:'Rebuild a TCP exchange',topic:'TCP/IP',stage:1,
 brief:'A trace export lost its timestamps. Reconstruct a new TCP connection and its first request from sequence and acknowledgment numbers.',
 lesson:[
 'Start a sequence in each direction|In a typical handshake the client sends SYN. The server returns SYN and ACK. The client acknowledges the server’s SYN. Each SYN consumes one sequence number, so a SYN at sequence 20 is acknowledged with 21.',
 'Track bytes|An ACK gives the next sequence number expected from the peer. A segment starting at 21 with 40 payload bytes covers 21 through 60. The next expected number is 61. A pure ACK consumes no sequence numbers. This trace has a separate third handshake packet and no retransmissions.'
 ],
 lab:{type:'order',goal:'Reconstruct this exchange. C is the client and S is the server. The final pure ACK confirms all request bytes.',items:[
 'C → S   SYN   seq 100','S → C   SYN ACK   seq 800   ack 101','C → S   ACK   seq 101   ack 801   len 0','C → S   ACK   seq 101   ack 801   len 60','S → C   ACK   seq 801   ack 161   len 0'
 ],hint:'Advance each SYN by one. Only 60 data bytes follow the third handshake packet.'},
 debrief:'The server’s ACK of 161 confirms TCP received those bytes in sequence. An application could still be stuck before processing them. Look for a response or correlate a request ID before reporting success.',
 recall:['What acknowledgment follows 12 in-order bytes starting at sequence 501?','513, assuming no other data or sequence-consuming flags.'],
 ref:['RFC 9293 • TCP sequence numbers','https://www.rfc-editor.org/rfc/rfc9293.html']
},
{
 id:'compare-dns',title:'Two answers for one hostname',topic:'DNS',stage:2,
 brief:'A status page moved from 192.0.2.20 to 192.0.2.90. Compare the resolver that serves one office with the authoritative server for this zone. Both belong to the same DNS view.',
 lesson:[
 'Ask a specific server|A recursive resolver answers from cache or finds an answer for you. An authoritative server publishes data for its zone. With dig, `dig @192.0.2.1 docs.example A +noall +answer` prints the answer section. The second column is the remaining TTL in seconds.',
 'Compare like with like|Use the same name, record type and network view. Add `+norecurse` when querying the authority directly. Query the resolver again after the old TTL expires. Real caches can refresh early or serve stale data under special conditions. The simulator follows the TTL exactly.'
 ],
 evidence:'Name status.example     Type A\nOffice resolver 10.20.0.53\nZone authority  192.0.2.53',
 lab:{type:'terminal',shell:'zsh',steps:[
 ['Read only the office resolver’s answer section.',['dig @10.20.0.53 status.example A +noall +answer','dig @10.20.0.53 status.example. A +noall +answer','dig @10.20.0.53 status.example +noall +answer'],'status.example.  42  IN  A  192.0.2.20','Use the dig example with the office resolver address and status.example.'],
 ['Ask the authority for the same section, with recursion disabled.',['dig @192.0.2.53 status.example A +norecurse +noall +answer','dig @192.0.2.53 status.example A +noall +answer +norecurse','dig @192.0.2.53 status.example. A +norecurse +noall +answer','dig @192.0.2.53 status.example +norecurse +noall +answer'],'status.example.  300  IN  A  192.0.2.90','Switch the @ address and add +norecurse before +noall.'],
 ['The simulator has advanced 45 seconds. Repeat the office lookup.',['dig @10.20.0.53 status.example A +noall +answer','dig @10.20.0.53 status.example. A +noall +answer','dig @10.20.0.53 status.example +noall +answer'],'status.example.  300  IN  A  192.0.2.90','Reuse the first command. The old cached answer had only 42 seconds left.']
 ]},
 debrief:'The resolver converged after the old answer expired. Lowering the authoritative TTL after a change cannot shorten an existing cached copy. For planned changes, lower it far enough ahead for the prior lifetime to pass.',
 recall:['Why can a resolver still return an old address after a DNS change?','Its previously cached answer may still have time left on its TTL.'],
 ref:['ISC BIND • dig manual','https://bind9.readthedocs.io/en/stable/manpages.html']
},
{
 id:'proxy-boundary',title:'A proxy rule catches too much',topic:'Proxies',stage:2,
 brief:'The managed browser must go directly to corp.example and its subdomains. Every other request must use the company proxy. Fix a PAC rule that also sends near matches directly.',
 lesson:[
 'Follow the decision|A proxy auto-configuration file exposes a JavaScript function called FindProxyForURL. The browser passes a URL and host. Returning DIRECT connects to the origin. A PROXY result names an intermediary. A semicolon-separated list can offer fallback routes, which must follow policy.',
 'Match the label boundary|A suffix test for `example.net` can also match `someexample.net`. Use exact equality for the apex and `dnsDomainIs(host, ".example.net")` for children. This fixture supplies lowercase hostnames without trailing dots. The policy disallows a direct fallback for external hosts.'
 ],
 evidence:'corp.example         DIRECT\nwiki.corp.example    DIRECT\nothercorp.example    PROXY edge.example:8080\nnews.example         PROXY edge.example:8080',
 lab:{type:'edit',lang:'PAC',goal:'Keep the four-line function structure. Match the apex explicitly with ===, then use || and dnsDomainIs for child hosts. Remove the direct fallback.',start:'function FindProxyForURL(url, host) {\n  if (dnsDomainIs(host, "corp.example")) return "DIRECT";\n  return "PROXY edge.example:8080; DIRECT";\n}',solution:'function FindProxyForURL(url, host) {\n  if (host === "corp.example" || dnsDomainIs(host, ".corp.example")) return "DIRECT";\n  return "PROXY edge.example:8080";\n}',checks:[
 ['Apex and subdomain boundary',/^\s*function\s+FindProxyForURL\s*\(\s*url\s*,\s*host\s*\)\s*\{\s*if\s*\(\s*host\s*===\s*(['"])corp\.example\1\s*\|\|\s*dnsDomainIs\s*\(\s*host\s*,\s*(['"])\.corp\.example\2\s*\)\s*\)\s*return\s+(['"])DIRECT\3\s*;?\s*$/m,'Use a leading dot in the suffix and no dot in the exact match.'],
 ['Only the managed proxy externally',/^\s*return\s+(['"])PROXY edge\.example:8080\1\s*;?\s*\n\s*\}\s*$/m,'Remove the semicolon and DIRECT inside the proxy string.']
 ]},
 debrief:'Exercise the four hostnames in the target browser and test a proxy outage. Confirm the managed policy still enforces external routing. A PAC file alone cannot enforce policy for applications that ignore it.',
 recall:['Why include a leading dot in a domain suffix test?','It requires a DNS label boundary, which avoids matching unrelated names ending in the same letters.'],
 ref:['MDN • Proxy auto-configuration','https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Proxy_servers_and_tunneling/Proxy_Auto-Configuration_PAC_file']
},
{
 id:'split-dns',title:'VPN up, intranet down',topic:'VPN',stage:2,
 brief:'Windows users connected to a split tunnel can reach the internal DNS server by IP. A fresh lookup for wiki.corp.example still goes to the home resolver. Repair the pilot’s namespace policy.',
 lesson:[
 'Two decisions|An IP route selects a path to an address. DNS policy decides which resolver receives a name query. A working route to a server cannot supply a missing DNS rule. A resolver that returns the right address also needs a usable route to that destination.',
 'Keep the exception narrow|Windows can use the Name Resolution Policy Table (NRPT) to direct matching namespaces to specific DNS servers. This lab uses a simplified profile, with a leading dot for a suffix. Preserve split tunneling for ordinary traffic and leave the existing IP route alone.'
 ],
 evidence:'VPN route       10.44.0.0/16\nCorporate DNS   10.44.2.53\nInternal suffix .corp.example\nCorporate reply wiki.corp.example A 10.44.9.12\nHome DNS        192.168.1.1 → NXDOMAIN',
 lab:{type:'json',goal:'Replace the one DNS rule with the approved suffix and corporate resolver. Preserve the profile shape and route.',start:{splitTunnel:true,routes:['10.44.0.0/16'],dnsRules:[{suffix:'.old.example',server:'192.168.1.1'}]},solution:{splitTunnel:true,routes:['10.44.0.0/16'],dnsRules:[{suffix:'.corp.example',server:'10.44.2.53'}]},hint:'Match .corp.example and point it at the 10.44 resolver. The IP route covers both addresses.'},
 debrief:'Reconnect the pilot and test a fresh query through the system resolver, then the application. Check an unrelated hostname too. A query sent directly to the corporate DNS server can succeed while normal client policy remains broken.',
 recall:['Can a correct VPN route by itself choose a DNS resolver for an internal suffix?','No. Name selection and IP forwarding are separate decisions.'],
 ref:['Microsoft Learn • VPN name resolution','https://learn.microsoft.com/en-us/windows/security/operating-system-security/network-security/vpn/vpn-name-resolution']
},
{
 id:'cert-edge',title:'The edge presents the wrong name',topic:'TLS',stage:3,
 brief:'A TLS gateway has three certificates. Assign each listener a valid certificate and repair one missing name without weakening client checks.',
 lesson:[
 'Select and verify|A TLS ClientHello can carry Server Name Indication (SNI), allowing an edge to select a certificate before HTTP arrives. The client still verifies a trusted certification path, validity period and the expected service identity. A DNS alias does not silently change the hostname the client expects.',
 'Count labels|Use the DNS subject alternative names (SANs). A supported wildcard such as `*.edge.example` covers one entire leftmost label. It covers `a.edge.example` but neither `edge.example` nor `x.a.edge.example`. All certificates here pass chain and time checks.'
 ],
 evidence:'Certificate inventory\n  C1  DNS:*.corp.example\n  C2  DNS:corp.example\n  C3  DNS:api.lab.corp.example\n\nDNS: files.lab.corp.example CNAME storage.corp.example\nPolicy: no added wildcards, issue C4 only for the uncovered name',
 lab:{type:'json',goal:'Correct the SNI map. Use C1–C3 when possible. Assign C4 to the remaining listener and fill in its single DNS SAN as a bare hostname.',start:{sni:{'corp.example':'C1','mail.corp.example':'C2','api.lab.corp.example':'C1','files.lab.corp.example':'C1'},C4:{dnsSAN:''}},solution:{sni:{'corp.example':'C2','mail.corp.example':'C1','api.lab.corp.example':'C3','files.lab.corp.example':'C4'},C4:{dnsSAN:'files.lab.corp.example'}},hint:'The wildcard covers mail alone among these listeners. The original files hostname needs a certificate even though its DNS alias target fits C1.'},
 debrief:'Stage the new SAN and SNI binding together. Confirm the certificate presented for each hostname across every edge address using a normal validating client. Keep a known-good mapping for rollback and include C4 in renewal monitoring.',
 recall:['Does *.corp.example cover files.lab.corp.example?','No. The wildcard covers one label only.'],
 ref:['RFC 9525 • Service identity in TLS','https://www.rfc-editor.org/rfc/rfc9525.html']
},
{
 id:'tunnel-overlap',title:'The route that wins at home',topic:'Routing',stage:3,
 brief:'A VPN works at the office but a developer cannot reach the build server from a home LAN. Reconstruct the effective routes from a simplified IPv4 forwarding table.',
 lesson:[
 'Choose the longest matching prefix|With a single ordinary routing table, find every prefix containing the destination. Pick the most specific one first. A /24 beats a /16 even if the /16 carries a better metric. This fixture uses the lowest metric only for equal prefix lengths.',
 'Resolve a collision deliberately|A host route, /32 in IPv4, can send one destination through the tunnel. It also takes precedence over the same address on the home network. A durable plan may need coordinated renumbering, translated addresses or an application gateway.'
 ],
 evidence:'ID   Prefix           Interface   Metric\nR0   0.0.0.0/0        wifi           20\nR1   10.8.0.0/16      vpn             5\nR2   10.8.3.0/24      wifi           80\nR3   10.8.3.70/32     vpn            90\nR4   10.8.0.0/16      backup         30\nBuild server: 10.8.3.71',
 lab:{type:'fields',goal:'Return the current winning route IDs and the most specific candidate prefix for a pilot fix.',fields:[
 ['Build server route',['R2'],'The /32 in this table ends in .70.'],
 ['10.8.3.70 route',['R3'],'The exact host route outranks the LAN.'],
 ['10.8.15.12 route',['R1'],'Compare metrics only among matching /16s.'],
 ['192.0.2.7 route',['R0'],'Only the default route covers this destination.'],
 ['Single-host prefix to send the build server through VPN',['10.8.3.71/32'],'Preserve every other choice, including .70.']
 ]},
 debrief:'Pilot the host route after confirming that it will not mask a required local device. Test the route and the actual application on and off VPN. Confirm a return path and remove temporary exceptions once the address overlap is resolved.',
 recall:['When two active routes have different matching prefix lengths, which wins in ordinary longest-prefix forwarding?','The more specific matching prefix wins before metric comparison.'],
 ref:['RFC 4632 • Longest-match forwarding','https://www.rfc-editor.org/rfc/rfc4632.html']
},
{
 id:'negative-ttl',title:'A name created too late',topic:'DNS',stage:4,
 brief:'A deployment checked a new hostname before the zone update. The authority now returns an address, yet one resolver insists that the name does not exist. Estimate when recovery should happen.',
 lesson:[
 'Absence can be cached|NXDOMAIN means the queried name does not exist. A NOERROR response without the requested data can indicate NODATA for a specific type. An SOA record in an authoritative negative response gives the resolver timing information for negative caching.',
 'Use the old response|In the ordinary RFC 2308 case, the negative TTL is the lesser of the zone SOA record’s original TTL and its MINIMUM field. A resolver counts that time down. A new positive record’s TTL affects fresh successful answers. It cannot retroactively update cached absence.',
 'Model the boundary|Assume a single resolver, one view, no CNAME, no local caps, no prefetch, no stale serving and no other cache. Times are UTC. In production, separate application, operating system and recursive cache lifetimes can overlap.'
 ],
 evidence:'09:58:30  Resolver received NXDOMAIN for deploy.example A\n          SOA original TTL 900   MINIMUM 420\n10:00:10  Authority added deploy.example A 192.0.2.80 TTL 60\n10:03:00  Resolver still reports NXDOMAIN',
 lab:{type:'fields',goal:'Calculate the negative cache timeline. Give seconds as integers and expiry as HH:MM:SS.',fields:[
 ['Original negative lifetime',['420'],'Compare both SOA values.'],
 ['Seconds elapsed at 10:03:00',['270'],'From 09:58:30 to 10:03:00 is four and a half minutes.'],
 ['Negative TTL remaining then',['150'],'Subtract elapsed seconds from the original lifetime.'],
 ['Expiry time in UTC',['10:05:30','10:05:30 UTC'],'Add the full lifetime to the first failed lookup.'],
 ['Maximum initial TTL for the next fresh positive answer in this lab',['60'],'Read the new A record.']
 ]},
 debrief:'Ask the same resolver after 10:05:30 and compare its answer to the authority. If the failure persists, check for a different DNS view or another cache. A safer release sequence publishes and verifies the name before callers begin requesting it.',
 recall:['Which two SOA values determine the ordinary negative TTL?','The smaller of the original SOA TTL and the SOA MINIMUM field.'],
 ref:['RFC 2308 • Negative caching','https://www.rfc-editor.org/rfc/rfc2308.html']
},
{
 id:'packet-ceiling',title:'The tunnel stalls on large replies',topic:'TCP/IP',stage:4,
 brief:'Small HTTPS responses succeed across a new tunnel. Large responses hang. A controlled trace points to a path MTU black hole. Model a safe packet budget and the missing feedback.',
 lesson:[
 'Find the size boundary|A path’s maximum transmission unit (MTU) limits packet size. Encapsulation adds bytes around the inner packet. A tunnel must account for its actual overhead. TCP’s maximum segment size (MSS) describes TCP data, excluding the basic IP and TCP headers.',
 'Follow the feedback|An IPv4 router that cannot forward a packet with Don’t Fragment set should return ICMP Destination Unreachable, code 4, indicating fragmentation needed. If that feedback disappears, a sender depending on it may keep retrying oversized packets while small exchanges work.',
 'State assumptions|This lab uses fixed tunnel overhead, IPv4 inside and outside, no header options, no padding variation and a symmetric path. For a 1,400-byte inner budget, subtract 20 bytes each for IPv4 and TCP to obtain 1,360 bytes of TCP data.'
 ],
 evidence:'Underlay path MTU            1500 bytes\nTunnel overhead                74 bytes\nInner IPv4 header              20 bytes\nTCP header                     20 bytes\nDF set on outer packets        yes\nTrace: inner 1426 arrives, inner 1427 fails\nGateway emits needed ICMP, sender never receives it',
 lab:{type:'json',goal:'Complete the numeric diagnostic report. Keep DF enabled. Record the largest inner packet, TCP payload ceiling, outer size for the failed 1427-byte probe, and missing ICMPv4 type and code. Destination Unreachable is type 3.',start:{df:true,innerMTU:1500,tcpData:1460,failedOuterSize:0,icmp:{type:0,code:0}},solution:{df:true,innerMTU:1426,tcpData:1386,failedOuterSize:1501,icmp:{type:3,code:4}},hint:'Subtract 74 once, then subtract both 20-byte headers for the payload. Add 74 to the failed inner packet. IPv4 fragmentation needed uses type 3, code 4.'},
 debrief:'Investigate the exact return path for the required ICMP signal with the network team. Reconcile the tunnel MTU with observed overhead. Verify full transfers in both directions, including non-TCP traffic. A TCP MSS adjustment alone would leave other protocols exposed to the same path issue.',
 recall:['Why can a TCP handshake succeed through a path MTU black hole?','The handshake usually uses small packets. Larger data packets may exceed the path’s limit.'],
 ref:['RFC 2923 • TCP and path MTU discovery','https://www.rfc-editor.org/rfc/rfc2923.html']
}
]);

track('identity','Identity & access','Trace sign-in, delegated access and account provisioning through an employee’s full lifecycle.',[
{
 id:'identity-boundaries',title:'Signed in, still locked out',topic:'SSO',stage:1,
 brief:'A new hire can sign in to the company portal but cannot open the expense app. Route each observation to the team responsible for the next check.',
 lesson:[
 'Separate the checks|Authentication establishes who signed in. Single sign-on (SSO) allows applications to rely on a shared identity provider. Federation carries a trusted statement about a sign-in between systems. Each application still makes its own authorization decisions.',
 'Follow the account|Provisioning creates or updates the account inside an app. Some apps require it before sign-in. Others create an account during first use. A session keeps track of a previous sign-in. Expiring one app’s session may leave the identity provider’s own session intact.'
 ],
 lab:{type:'match',goal:'Match each observation to the narrowest layer supported by the evidence.',pairs:[
 ['No second factor accepted by the provider','Authentication'],
 ['The app rejects a mismatched SSO audience','Federation'],
 ['Directory sync never created a required app user','Provisioning'],
 ['Signed-in analyst lacks the export role','Authorization'],
 ['Only the app cookie has expired','Session management']
 ],hint:'Start by asking whether the person signed in, whether the account exists and whether this particular operation is permitted.'},
 debrief:'An SSO success event narrows the investigation. Correlate its timestamp with the application’s own decision and the latest provisioning result. Avoid resetting a working sign-in method to fix an app role.',
 recall:['Can successful authentication prove someone may export data?','No. Authorization determines whether that person can perform the export.'],
 ref:['OWASP • Authorization guidance','https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html']
},
{
 id:'role-review',title:'Build a narrow support role',topic:'RBAC',stage:1,
 brief:'The West team needs to read tickets and add internal notes. The current role also exports customer data and works in every region. Replace it with the approved grant.',
 lesson:[
 'Start from the task|Role-based access control (RBAC) groups permissions into job roles and assigns those roles to people or groups. Least privilege means giving the access needed to do the approved work. Start with the exact verbs and resources the job requires.',
 'Test the boundary|A role grants actions. A scope limits which resources the grant covers. This policy engine denies unlisted operations and evaluates region on each request. It has no implicit permission inheritance. The test account has no other roles.'
 ],
 evidence:'Available actions\n  ticket.read        view a ticket\n  note.internal.add  post to staff only\n  reply.public       contact requester\n  customer.export    download customer list\nApproved region west    Role support-west',
 lab:{type:'json',goal:'Keep the role name, restrict the region and list the two approved actions in catalog order. Leave the default deny in place.',start:{role:'support-west',region:'*',allow:['ticket.read','customer.export'],default:'deny'},solution:{role:'support-west',region:'west',allow:['ticket.read','note.internal.add'],default:'deny'},hint:'The role needs a staff-only note, never a public reply or an export. Replace the region wildcard.'},
 debrief:'Verify reading and adding notes to a West test ticket. Then confirm read fails outside West and export fails everywhere. Check effective access through other groups before assigning the role to real staff.',
 recall:['Why test an out-of-region ticket even if the role contains the right actions?','The verbs can be correct while the set of resources is too broad.'],
 ref:['OWASP • Least privilege and access checks','https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html']
},
{
 id:'token-routing',title:'Where does this token go?',topic:'OAuth & OIDC',stage:1,
 brief:'A desktop app signs people in and reads their calendars. Assign each artifact from its authorization code flow to the correct consumer.',
 lesson:[
 'Permission and identity|OAuth 2.0 lets a client obtain limited access to a resource. OpenID Connect (OIDC) adds authentication using the openid scope and ID tokens. The app validates the ID token for sign-in. The calendar API expects an access token intended for that API.',
 'Avoid mixing destinations|The browser returns a short-lived authorization code. The client exchanges it at the token endpoint. When issued, a refresh token can request new access tokens there. A state value can bind a redirect to its pending browser transaction. A local session cookie is scoped to the app. Keep these values out of tickets and URLs you share.'
 ],
 lab:{type:'match',goal:'Route each artifact by its purpose in this specific flow.',pairs:[
 ['Authorization code','Initial exchange at the token endpoint'],
 ['ID token','Validated by the client for sign-in'],
 ['Calendar access token','Presented to the calendar API'],
 ['Refresh token','Later renewal at the token endpoint'],
 ['State value','Compared with the pending redirect transaction']
 ],hint:'Separate the initial code exchange, application login, API access, renewal and redirect correlation.'},
 debrief:'Use supported OAuth and OIDC libraries with an explicit issuer and audience. When diagnosing a rejection, log a safe correlation ID and validation category. Decoding a token for inspection cannot establish its authenticity.',
 recall:['Which token should an OIDC client send to a protected calendar API?','An access token intended for that API, with the required permission.'],
 ref:['OpenID Connect Core • ID tokens and code flow','https://openid.net/specs/openid-connect-core-1_0.html']
},
{
 id:'pkce-sequence',title:'A desktop app’s first grant',topic:'OAuth',stage:2,
 brief:'A public desktop client cannot keep an embedded client secret confidential. Reconstruct its browser-based authorization code flow using Proof Key for Code Exchange (PKCE).',
 lesson:[
 'Bind the exchange to this run|The client library creates a fresh high-entropy verifier for each authorization attempt. With S256 it derives a challenge and sends only that challenge in the authorization request. The client keeps the verifier with the pending transaction until code exchange.',
 'Wait for the right callback|This design uses a system browser, a registered redirect and a fresh state value. After checking the returned state and expected issuer, the client submits the code and verifier to the token endpoint. The server checks their binding before issuing tokens. Use maintained libraries for these steps.'
 ],
 lab:{type:'order',goal:'Put this successful flow in order from a fresh transaction to the first API request.',items:[
 'Create state and a verifier, then derive the S256 challenge',
 'Open the authorization request with state and challenge',
 'Provider authenticates the user and obtains required consent',
 'Receive the redirected code and validate the pending transaction',
 'Exchange the code with the original verifier',
 'Server checks the binding and returns an access token',
 'Present the access token to its intended API'
 ],hint:'The challenge travels in the first request. Its verifier stays local until the code comes back.'},
 debrief:'A verifier belongs to exactly one pending flow. Keep separate transactions for concurrent sign-ins and discard each after use or timeout. PKCE complements validation of redirect targets, issuer and the returned transaction.',
 recall:['Which PKCE value stays with the client until the token exchange?','The fresh code verifier. Its derived challenge goes in the authorization request.'],
 ref:['RFC 7636 • Proof Key for Code Exchange','https://www.rfc-editor.org/rfc/rfc7636.html']
},
{
 id:'oauth-registration',title:'The extra slash',topic:'OAuth',stage:2,
 brief:'A web client moved to a new hostname. The provider now reports redirect_uri_mismatch. Compare its request configuration to the approved registration and reduce an excessive scope.',
 lesson:[
 'Read the exact string|For this web client, the provider compares the redirect URI with a registered value by exact string matching. The scheme, path, port and trailing slash matter. An HTTP server that would route two paths to the same handler does not change the registration.',
 'Keep a narrow grant|This application needs OIDC sign-in and read-only ticket access. Separate scopes with spaces. Here the SDK takes a configuration object and supplies state, nonce and PKCE values at runtime. The issuer has approved the authorization code flow with S256.'
 ],
 evidence:'Client ID         help-portal\nRegistered URI    https://office.example/oidc/callback\nApproved scopes   openid tickets.read\nResponse type     code\nPKCE method       S256',
 lab:{type:'json',goal:'Correct this SDK configuration to match the registration exactly, including scope order. Keep the client ID unchanged.',start:{client_id:'help-portal',redirect_uri:'https://office.example/oidc/callback/',scope:'openid tickets.read tickets.write',response_type:'code',code_challenge_method:'plain'},solution:{client_id:'help-portal',redirect_uri:'https://office.example/oidc/callback',scope:'openid tickets.read',response_type:'code',code_challenge_method:'S256'},hint:'Check the final character of the URI. Remove write access and use the approved challenge method.'},
 debrief:'Use the same redirect URI at code exchange when it was included in the authorization request. Verify the externally visible callback behind any reverse proxy. Test a successful read plus a denied write without expanding the redirect allowlist.',
 recall:['Can the provider reject a web redirect URI for one extra trailing slash?','Yes. Exact matching distinguishes those two URI strings.'],
 ref:['RFC 9700 • OAuth security best current practice','https://www.rfc-editor.org/rfc/rfc9700.html']
},
{
 id:'oidc-validation',title:'A sign-in from another client',topic:'OIDC',stage:2,
 brief:'A sign-in library rejected several ID tokens in staging. Diagnose the first failed check in each synthetic validation trace. No token strings or secrets are needed.',
 lesson:[
 'Use trusted inputs|A vetted library checks the token against configured issuer information, approved algorithms and trusted keys. The issuer (iss) must match the expected identifier. A single audience (aud) here must equal the app’s client ID. Checking a signature alone cannot tell you whether the token belongs to this app.',
 'Check the transaction|The current time must precede expiration (exp) under this zero-leeway policy. When a nonce was sent, the ID token must include that same value. For account mapping, use the issuer and subject (sub) together. An email address can change.'
 ],
 evidence:'Expected iss=https://id.example   aud=desk-web\nNow=2000   Sent nonce=n-52   Clock leeway=0\nAll omitted checks pass. Each row changes exactly one fact.',
 lab:{type:'match',goal:'Pair each isolated observation with the appropriate validation result.',pairs:[
 ['iss=https://id.example/','Issuer differs'],
 ['aud=desk-mobile','Wrong relying party'],
 ['exp=2000','Lifetime ended'],
 ['nonce=n-51','Transaction mismatch'],
 ['Same iss and sub, updated email','Stable account key unchanged']
 ],hint:'The issuer comparison is exact. At exp itself the no-leeway validity window has closed.'},
 debrief:'A different audience can indicate that the integration requested a token for another client. Correct the registration or client selection. Preserve strict validation. An updated email may still require a verified profile update even when the account key is unchanged.',
 recall:['What pair identifies a subject within an OIDC issuer’s namespace?','The exact issuer and subject, iss plus sub.'],
 ref:['OpenID Connect Core • ID token validation','https://openid.net/specs/openid-connect-core-1_0.html']
},
{
 id:'saml-bindings',title:'The staging assertion in production',topic:'SAML SSO',stage:3,
 brief:'An application initiated SAML sign-in from production. The identity provider returned an assertion configured for staging. Prepare the mapping correction using the verified service provider metadata.',
 lesson:[
 'Identify both parties|A SAML identity provider (IdP) authenticates a user and issues a signed statement. The service provider (SP) consumes it. In this SP-initiated flow the SP entity ID identifies the application and serves as the expected audience. The Assertion Consumer Service (ACS) URL is the HTTP endpoint receiving the response.',
 'Check independent bindings|Here both Destination and the bearer subject’s Recipient must match the approved ACS. InResponseTo must correlate with an outstanding request. A trusted signature does not make a staging assertion suitable for production. Also check time limits, intended issuer and replay protection with a maintained SAML library.'
 ],
 evidence:'Approved production SP metadata\n  entityID   urn:desk:prod\n  ACS        https://desk.example/sso/acs\nPending request     req-439\nTrusted IdP issuer  https://login.example/saml\nObserved Audience   urn:desk:stage\nObserved Recipient  https://stage.example/sso/acs',
 lab:{type:'json',goal:'Correct this expected-value test fixture using the production metadata. Keep signature verification required. These values model a fresh response to the pending request.',start:{issuer:'https://login.example/saml',audience:'urn:desk:stage',destination:'https://stage.example/sso/acs',recipient:'https://stage.example/sso/acs',inResponseTo:'req-438',requireSignature:true},solution:{issuer:'https://login.example/saml',audience:'urn:desk:prod',destination:'https://desk.example/sso/acs',recipient:'https://desk.example/sso/acs',inResponseTo:'req-439',requireSignature:true},hint:'Use the SP entity ID for audience, production ACS twice and the exact pending request ID. The IdP issuer stays the same.'},
 debrief:'Fix the production application mapping at the IdP and start a new sign-in with a fresh request ID. Reject the original assertion. Check the new signed response through the library and ensure the staging application remains separate.',
 recall:['How do SAML audience and ACS differ in this flow?','The audience identifies the SP. The ACS is the receiving endpoint.'],
 ref:['Microsoft Learn • SAML single sign-on protocol','https://learn.microsoft.com/en-us/entra/identity-platform/single-sign-on-saml-protocol']
},
{
 id:'scim-suspend',title:'Suspend without deleting',topic:'SCIM',stage:3,
 brief:'HR approved a temporary suspension. The vendor supports SCIM PATCH and interprets active=false as a disabled account. Preserve group assignments and the resource for later review.',
 lesson:[
 'Target the service resource|SCIM is a standard API for managing identities. The service provider assigns the resource id used in /Users/{id}. An externalId can correlate the resource with the provisioning client’s own records. Reconcile the tenant and both IDs before sending a change.',
 'Change one attribute|A SCIM PATCH body includes a schemas array and a capitalized Operations array. Each operation specifies op, path and value as needed. To replace an existing boolean attribute use the JSON boolean itself. A quoted word is a string. A successful update can return a resource or a no-content response.'
 ],
 evidence:'Tenant blue     id=u-28    externalId=HR-8201\nGET /Users/u-28 → active=true, groups=[Support]\nPATCH /Users/u-28    Content-Type: application/scim+json\nRequired operation: replace an existing attribute',
 lab:{type:'json',goal:'Keep the schema and one operation. Replace only active with the boolean required for suspension.',start:{schemas:['urn:ietf:params:scim:api:messages:2.0:PatchOp'],Operations:[{op:'remove',path:'groups',value:'false'}]},solution:{schemas:['urn:ietf:params:scim:api:messages:2.0:PatchOp'],Operations:[{op:'replace',path:'active',value:false}]},hint:'Keep Operations capitalized. Replace the active attribute. Remove the quotes around false.'},
 debrief:'Read back u-28 and verify disabled status with the original assignments preserved. Confirm the identity source agrees so a later sync cannot reactivate it. Check existing sessions separately with the app owner because SCIM status alone cannot guarantee session termination.',
 recall:['Who normally assigns the SCIM id and externalId?','The service provider assigns id. The provisioning client assigns externalId.'],
 ref:['RFC 7644 • SCIM protocol and PATCH','https://www.rfc-editor.org/rfc/rfc7644.html']
},
{
 id:'signing-rotation',title:'Rotate SSO trust without downtime',topic:'SAML SSO',stage:4,
 brief:'The IdP’s current signing certificate expires next week. Three service providers support overlapping trust but refresh metadata on different schedules. Build the cutover for this specific runbook.',
 lesson:[
 'Separate signing from trusting|The IdP signs statements. Each SP must already trust the corresponding signing certificate when a new statement arrives. Publishing a second certificate does not guarantee every SP has loaded it. The SP’s HTTPS server certificate has a different job.',
 'Gate the change|Here the IdP can publish a future key before activating it. The SPs accept two signing certificates concurrently. Compare the new fingerprint over an authenticated administrative channel. Keep old trust during a bounded rollback and in-flight assertion window, provided the old key is still valid and uncompromised.',
 'Plan for exceptions|A vendor supporting only one certificate might need a coordinated maintenance window. A suspected compromise can require emergency revocation and a different runbook. This exercise covers planned rotation only.'
 ],
 evidence:'SP-A refresh every 15 minutes\nSP-B refresh every 6 hours\nSP-C manual trust import\nPolicy: inventory first, publish only after fingerprint approval, then install from published metadata. No activation until all three confirm.',
 lab:{type:'order',goal:'Sequence the planned rotation using the stated change gates.',items:[
 'Record current trust, owners, expiry and rollback steps',
 'Approve the replacement fingerprint through the trusted channel',
 'Publish both certificates while the old signer remains active',
 'Load metadata at all three SPs and confirm dual trust',
 'Switch the active IdP signer to the new key',
 'Verify fresh sign-ins at each SP and monitor through the rollback window',
 'Retire the old trust after the window and record the new expiry'
 ],hint:'Publishing, loading and activating are separate gates. SP-C requires an explicit confirmation before activation.'},
 debrief:'Check a newly issued assertion at each SP. An existing application session can hide a broken sign-in path. Record the certificate identity and outcome without retaining raw assertions. On failure during the approved window, use the verified rollback plan.',
 recall:['Why can an IdP metadata update still leave one application unable to sign in?','That SP may not have refreshed or installed the newly published trust material.'],
 ref:['Microsoft Learn • Federation certificate lifecycle','https://learn.microsoft.com/en-us/entra/identity/enterprise-apps/tutorial-manage-certificates-for-federated-single-sign-on']
},
{
 id:'session-tail',title:'Access after offboarding',topic:'Identity lifecycle',stage:4,
 brief:'A user was disabled at noon, yet the audit log shows requests after noon. Reconstruct the access windows and determine when the final path closed under this application’s documented behavior.',
 lesson:[
 'Model each authority|Blocking new sign-ins stops fresh authentication after enforcement. Revoking renewal rights prevents further refreshes once effective. A resource server validating an already issued access token locally may still accept it until expiration. Some services perform additional revocation checks.',
 'Include the application|An app can issue a separate local session cookie. Disabling a directory account or sending a SCIM update need not revoke that session. Use the application’s own termination controls where available. Confirm revocation using safe test identities and authoritative event logs.',
 'Use the longest remaining path|For independent paths the last closing path sets the upper bound. If one request requires every gate, the earliest closing gate wins instead. This exercise has two independent paths, no new issuances after noon and no clock leeway.'
 ],
 evidence:'All times UTC\n12:00  Sign-in block and refresh revocation effective\n12:02  SCIM disabled account, checked only on new app login\nPath A   API token issued 11:54, lifetime 20 min, no online check\nPath B   Web session expires 15:00, server termination effective 12:08\nPolicy   Both paths must close within 5 minutes after 12:00',
 lab:{type:'fields',goal:'Enter the earliest rejection time for each path, then calculate the policy gap in minutes.',fields:[
 ['Path A cutoff (HH:MM)',['12:14','12:14 UTC'],'Add the token lifetime to issuance time.'],
 ['Path B cutoff (HH:MM)',['12:08','12:08 UTC'],'Compare app termination with session expiry.'],
 ['Minutes from noon until both paths are closed',['14'],'These paths operate independently. Choose the later cutoff.'],
 ['Minutes beyond the policy target',['9'],'Subtract the five-minute target from the total exposure window.']
 ]},
 debrief:'The API path stays open for 14 minutes and the app for eight. Both miss the target. Evaluate supported near-real-time revocation checks or shorter access lifetimes and automate app termination. Measure end-to-end propagation instead of relying on a directory success event.',
 recall:['Why can a revoked refresh token leave some API requests working?','An already issued access token may remain valid until its own expiry or an enforced revocation check.'],
 ref:['Microsoft Learn • Revoke user access','https://learn.microsoft.com/en-us/entra/identity/users/users-revoke-access']
}
]);

track('support','Support & security','Triage tickets, preserve evidence, protect users and coordinate an incident through recovery.',[
{
 id:'priority-desk',title:'Triage the morning queue',topic:'Support',stage:1,
 brief:'The first four tickets land at once. Assign each to the right queue using this service desk’s local priority policy.',
 lesson:[
 'Measure impact and urgency|Impact includes how many people are blocked and which workflows are affected. Urgency asks how quickly harm grows. A working alternative can lower urgency. A loud complaint from one user tells you little about the overall impact.',
 'Apply the local policy|This desk calls a critical company-wide outage with no workaround P1. A whole team blocked without an alternative is P2. A single-user interruption with a workaround is P3. Planned requests go to P4. Suspected security events use a separate immediate escalation route regardless of user count.'
 ],
 lab:{type:'match',goal:'Choose the highest applicable route for each ticket. Security escalation takes precedence.',pairs:[
 ['All offices unable to process orders, no fallback','P1 • Incident command'],
 ['Entire payroll team blocked, no alternative','P2 • Urgent team issue'],
 ['One broken monitor, working spare available','P3 • Individual support'],
 ['New keyboard requested for next month','P4 • Planned fulfillment'],
 ['One user reports approving an unfamiliar sign-in','Security • Escalate immediately']
 ],hint:'Start with suspected security impact, then consider the affected workflow, number of people and available alternatives.'},
 debrief:'Acknowledge each report, capture impact and assign an owner. Recheck the priority when new evidence changes the affected population. The labels in this lab belong to one fictional organization.',
 recall:['Why might a single-user incident warrant immediate escalation?','The report may imply a wider security risk or a critical time-sensitive impact.'],
 ref:['Google SRE • Managing incidents','https://sre.google/sre-book/managing-incidents/']
},
{
 id:'scope-matrix',title:'One laptop or one account?',topic:'Troubleshooting',stage:1,
 brief:'A user says the portal is down. The support lab has authorized test identities and two managed devices. Use controlled comparisons to narrow the scope.',
 lesson:[
 'Change one thing at a time|Hold the device, network and app version steady while comparing users. Then hold a user constant while comparing devices. A symptom that follows a user across devices points toward account-specific state. A symptom that stays on a device points elsewhere.',
 'Respect the evidence|A pattern can narrow the next check without proving a root cause. Use test accounts or have users perform their own sign-in. Never collect a password or authentication code to run a comparison.'
 ],
 evidence:'Same Wi-Fi, browser build and portal URL\nTest    User    Device    Result\nT1      Ana     Mac-1     denied\nT2      Bo      Mac-1     works\nT3      Ana     Mac-2     denied\nT4      Bo      Mac-2     works\nT5      Ana     Mac-1     denied again',
 lab:{type:'fields',goal:'Start from T1. Identify the comparison that isolates each variable, then record the pattern.',fields:[
 ['Test changing only the user from T1',['T2'],'Keep Mac-1 and select the other person.'],
 ['Test changing only the device from T1',['T3'],'Keep Ana and select the other device.'],
 ['User consistently affected',['Ana'],'Compare both rows on Mac-2 with Mac-1.'],
 ['Number of devices affected for that user',['2','two'],'Count distinct devices rather than attempts.']
 ]},
 debrief:'Check Ana’s provisioning and permission decisions against a known-good user with the same intended role. The matrix makes a single broken laptop less likely. It cannot tell you which entitlement, policy or account setting caused the denial.',
 recall:['What does a useful controlled comparison change?','One relevant variable while other conditions stay as consistent as possible.'],
 ref:['Google SRE • Effective troubleshooting','https://sre.google/sre-book/effective-troubleshooting/']
},
{
 id:'trace-handoff',title:'Follow a single failed export',topic:'Log analysis',stage:1,
 brief:'A customer reports an export error at 14:02 UTC. Find the downstream failure in sanitized support logs and capture evidence for the owning team.',
 lesson:[
 'Begin with a handle|A trace ID connects events from one request across components. Timestamps help but can overlap under load. Here logs carry the same trace ID at each service. An HTTP 502 tells you a gateway had trouble with an upstream response. Look for the earlier failure in that same trace.',
 'Search literal text|In these local fixtures `grep -F "trace=abc" api.log` searches for a literal string. Use quotes to keep spaces together. Each service in this exercise writes to a file named after itself. A literal search can match longer IDs, so confirm the entire field in each result. Read the next service name from each result.'
 ],
 evidence:'Ticket 443  |  export failed  |  receipt trace=tx-910\nAvailable logs: gateway.log, export.log, storage.log, billing.log',
 lab:{type:'terminal',shell:'bash',steps:[
 ['Search gateway.log for the literal trace field on the receipt.',['grep -F "trace=tx-910" gateway.log',"grep -F 'trace=tx-910' gateway.log",'grep -F trace=tx-910 gateway.log'],'14:02:04Z trace=tx-910 status=502 upstream=export','Use grep -F followed by the full trace field and gateway.log.'],
 ['Search the upstream service’s log for the same trace.',['grep -F "trace=tx-910" export.log',"grep -F 'trace=tx-910' export.log",'grep -F trace=tx-910 export.log'],'14:02:03Z trace=tx-910 dependency=storage result=write_failed','The gateway names export as its upstream. Keep the trace value intact.'],
 ['Find the storage decision in its log.',['grep -F "trace=tx-910" storage.log',"grep -F 'trace=tx-910' storage.log",'grep -F trace=tx-910 storage.log'],'14:02:02Z trace=tx-910 code=TENANT_QUOTA_LIMIT owner=capacity','Follow dependency=storage to storage.log.']
 ]},
 debrief:'Escalate to capacity with ticket 443, the UTC interval, trace ID and quota decision. Confirm the tenant’s usage and configured limit before suggesting a change. After remediation, verify a complete export and avoid sending raw logs to the customer.',
 recall:['Why follow a trace across services instead of using timestamps alone?','Unrelated requests can share timestamps, while a propagated trace ID connects the relevant events.'],
 ref:['OWASP • Interaction identifiers in application logs','https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html']
},
{
 id:'incident-radio',title:'Take the incident handoff',topic:'Incident response',stage:2,
 brief:'A payment incident spans two shifts. Read the shared incident state and prepare the incoming commander’s handoff record without guessing the root cause.',
 lesson:[
 'Give the response clear owners|The incident commander coordinates decisions. Operations owns changes. Communications handles stakeholder updates. A live record keeps impact, confirmed facts, hypotheses, mitigation results and next actions together. An incoming commander should explicitly acknowledge the handoff.',
 'Use an update clock|An update deadline can arrive before the cause is known. Say what is affected, what responders are doing and when the next update will come. Here updates are due at fixed intervals from the last published message. Keep the clock running through shift changes.'
 ],
 evidence:'INC-73 • All times UTC\n17:14   Card payments failing in West, cause unknown\n17:20   Last customer update sent, cadence 15 minutes\n17:23   Operations starts rollback R7, result pending\n17:27   Shift plan: Rae → Lin as commander on acknowledgment\n        Jo stays on operations, Ivo on communications\n17:29   Lin explicitly accepts command\n17:31   One test succeeds, aggregate verification pending',
 lab:{type:'json',goal:'Update the record at 17:31. Use the exact names and region, HH:MM UTC without suffix and the status labels investigating or resolved. Use unknown for an unconfirmed cause.',start:{incident:'INC-73',commander:'Rae',operations:'Jo',communications:'Ivo',region:'All',status:'resolved',cause:'release',nextUpdate:'17:46'},solution:{incident:'INC-73',commander:'Lin',operations:'Jo',communications:'Ivo',region:'West',status:'investigating',cause:'unknown',nextUpdate:'17:35'},hint:'Use the acknowledged transfer, the confirmed region and the last published update. One test cannot establish full recovery.'},
 debrief:'A useful message would say, “Some card payments in West are failing. We’re checking the results of a rollback and will update you by 17:35 UTC.” Keep hypotheses in the responder record until evidence supports them.',
 recall:['What closes the loop during a change of incident commander?','The incoming commander explicitly accepts and the team is informed of the transfer.'],
 ref:['Google SRE • Incident handoffs','https://sre.google/sre-book/managing-incidents/']
},
{
 id:'log-allowlist',title:'Keep the trace, drop the secret',topic:'Data protection',stage:2,
 brief:'A debugging change copied entire request objects to a support stream. Implement the approved output list for a reduced diagnostic event using the existing Python structure.',
 lesson:[
 'Minimize before writing|Access tokens, cookies, passwords and private message bodies can leak through logs, exports and downstream search tools. Dropping a few known keys leaves future fields exposed. An explicit allowlist keeps the output contract narrow.',
 'Build from trusted fields|For this fixture an upstream validator guarantees that trace_id, status and duration_ms are safe scalar values. Python’s dictionary comprehension `{k: event[k] for k in allowed if k in event}` copies only present keys from the list. In production validate content, bounds and output encoding too.'
 ],
 evidence:'Input keys: trace_id, status, cookie, body, duration_ms, new_header\nAllowed in order: trace_id, status, duration_ms\nMissing allowed keys should be skipped.',
 lab:{type:'edit',lang:'Python',goal:'Keep the function name and three-line format. Replace the tuple and return a filtered dictionary comprehension using k and event.',start:'def support_event(event):\n    allowed = ("trace_id", "cookie", "body")\n    return dict(event)',solution:'def support_event(event):\n    allowed = ("trace_id", "status", "duration_ms")\n    return {k: event[k] for k in allowed if k in event}',checks:[
 ['Approved tuple only',/^def support_event\(event\):\n    allowed\s*=\s*\(\s*(['"])trace_id\1\s*,\s*(['"])status\2\s*,\s*(['"])duration_ms\3\s*,?\s*\)\s*$/m,'Use the three approved names in order. Omit cookie, body and unknown keys.'],
 ['Project only present keys',/^    return\s+\{\s*k\s*:\s*event\[k\]\s+for\s+k\s+in\s+allowed\s+if\s+k\s+in\s+event\s*\}\s*$/m,'Iterate over allowed, test membership in event, and fetch the value by key.']
 ]},
 debrief:'Test with missing keys and unexpected nested fields. Check all downstream sinks. If real secrets reached logs, notify security, restrict access, follow incident and retention procedures, and coordinate credential revocation. A code fix only protects future writes.',
 recall:['Why prefer an allowlist for diagnostic output?','New source fields remain excluded until someone explicitly approves them.'],
 ref:['OWASP • Data to exclude from logs','https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html']
},
{
 id:'recovery-desk',title:'The urgent recovery request',topic:'Account recovery',stage:2,
 brief:'A caller claims to be a director with a lost phone and an urgent deadline. Sort the available evidence and actions according to the organization’s account recovery policy.',
 lesson:[
 'Recovery changes who controls the account|A help desk can become the weakest part of an otherwise strong sign-in system. Caller ID, a familiar name or a reporting relationship can provide context. They do not establish control of an approved recovery method.',
 'Use independent channels|This organization requires its approved recovery service to verify identity and authorize any factor change. When no enrolled option is available, the identity team handles re-verification. Send recovery notifications to established contacts. Staff must never ask a caller to read out a password or one-time sign-in code.'
 ],
 lab:{type:'match',goal:'Map each observation to the response required by this policy.',pairs:[
 ['Director’s name appears on caller ID','Treat as unverified context'],
 ['Caller supplies a new callback number','Use a pre-established contact route instead'],
 ['Caller offers their one-time sign-in code','Decline to collect the code'],
 ['No enrolled recovery option remains','Escalate for approved identity re-verification'],
 ['Recovery service confirms a completed change','Notify the established account contacts']
 ],hint:'A new contact supplied in the same request cannot independently verify the caller. The recovery service owns the identity check.'},
 debrief:'Log the request ID, approved verification outcome and action taken, excluding secrets. Escalate unusual pressure or signs of impersonation through the security channel. Preserve a path for a legitimate user who has lost every factor.',
 recall:['Why avoid a callback number supplied during the same recovery request?','The person requesting access may also control that new number.'],
 ref:['NIST SP 800-63B • Account recovery','https://pages.nist.gov/800-63-4/sp800-63b.html']
},
{
 id:'clock-correlation',title:'Three clocks, one incident',topic:'Incident analysis',stage:3,
 brief:'The support timeline suggests recovery happened before mitigation. Normalize three source clocks against UTC and compute the actual impact and response intervals.',
 lesson:[
 'Record offsets with signs|For this trace, offset means source clock minus reference UTC. A fast clock has a positive offset, so subtract it. A slow clock has a negative offset, so add its magnitude. The sources already display UTC. Their clocks are inaccurate by a fixed measured amount.',
 'Keep original evidence|Preserve the original events and record corrected times in a separate timeline. Arrival time can differ from event time because of buffering. If drift or measurement uncertainty exceeds the gap between events, record uncertainty instead of asserting a causal order.'
 ],
 evidence:'All times on one day, exact offsets in this fixture\nClient   +90s   11:01:30   first affected request\nMonitor  -20s   11:01:40   alert fired\nDeploy   +80s   11:06:20   rollback completed\nMonitor  -20s   11:05:10   sustained recovery began',
 lab:{type:'fields',goal:'Enter corrected UTC times as HH:MM:SS and elapsed intervals in whole seconds.',fields:[
 ['Corrected impact start',['11:00:00'],'Subtract 90 seconds from the client event.'],
 ['Seconds from first impact to alert',['120'],'Move the slow monitor forward 20 seconds before subtracting the start.'],
 ['Corrected rollback completion',['11:05:00'],'The deploy clock runs 80 seconds fast.'],
 ['Corrected recovery start',['11:05:30'],'Use the same correction for both monitor entries.'],
 ['Seconds between rollback completion and recovery',['30'],'Compare the corrected deploy and final monitor entries.'],
 ['Total observed impact in seconds',['330'],'Five and a half minutes separate first impact and recovery.']
 ]},
 debrief:'Recovery began 30 seconds after rollback completion. That ordering supports a hypothesis, but other changes could also explain recovery. Add clock health monitoring and compare with deployment IDs and request-level evidence before drawing conclusions.',
 recall:['How do you correct a clock that reads 75 seconds ahead of UTC?','Subtract 75 seconds from its recorded timestamp.'],
 ref:['OWASP • Event timestamps and time synchronization','https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html']
},
{
 id:'secret-inventory',title:'A credential in an attachment',topic:'Secrets management',stage:3,
 brief:'A service credential appeared in a ticket attachment. Security has revoked the affected version and restricted the ticket. Trace exact dependencies to prepare the recovery handoff using sanitized inventory records.',
 lesson:[
 'Identify without copying|A credential ID and a version can identify an affected object without sharing its secret value. Search the approved inventory for exact references. Beware substring collisions such as version 2 versus version 20. Separate active workloads from historical references.',
 'Check independent evidence|A deployment record describes what an application should use. A runtime attestation reports what it loaded. Compare them. Here the tabular exports use spaces and the second column is always the exact reference. In awk, `awk \'$2 == "db:v1"\' live.txt` prints rows with that value in column two.'
 ],
 evidence:'Affected reference  export:v2\nApproved replacement export:v3\nFiles: declared.txt, live.txt, next.txt\nFormat: workload  reference  owner\nAll three are read-only captures of the same four workloads.',
 lab:{type:'terminal',shell:'bash',steps:[
 ['Find exact declarations of the revoked version in declared.txt. Use awk and column two.',[`awk '$2 == "export:v2"' declared.txt`,`awk '$2=="export:v2"' declared.txt`],'worker-a   export:v2   reports\nworker-b   export:v2   reports','Replace db:v1 in the example and select declared.txt.'],
 ['Find workloads actually using the revoked version in live.txt.',[`awk '$2 == "export:v2"' live.txt`,`awk '$2=="export:v2"' live.txt`],'worker-a   export:v2   reports\nworker-b   export:v2   reports\nnightly    export:v2   finance','Keep the same predicate and change the inventory file.'],
 ['Check which workloads report the approved replacement after recovery in next.txt.',[`awk '$2 == "export:v3"' next.txt`,`awk '$2=="export:v3"' next.txt`],'worker-a   export:v3   reports\nworker-b   export:v3   reports\nnightly    export:v3   finance','Use the replacement version and next.txt.'],
 ['Check next.txt specifically for lingering references to the revoked version.',[`awk '$2 == "export:v2"' next.txt`,`awk '$2=="export:v2"' next.txt`],'','Keep next.txt and switch back to export:v2. No rows is the expected result.']
 ]},
 debrief:'The nightly workload was using an undeclared reference. Include finance in the handoff, repair the inventory drift and test all three consumers. Check exposure and usage logs with security. An empty local result cannot establish that every external copy is gone.',
 recall:['Why compare declared and live secret references during recovery?','A process may still use a stale or undeclared version even after configuration changes.'],
 ref:['OWASP • Secret lifecycle and incident response','https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html']
},
{
 id:'queue-recovery',title:'The dashboard is green too early',topic:'Incident command',stage:4,
 brief:'Mail delivery resumed after an outage. The live success rate looks healthy, but thousands of messages are waiting. Estimate a defensible recovery time under a downstream rate limit.',
 lesson:[
 'Account for new traffic|When a service processes 120 jobs per minute and receives 90 new jobs per minute, only 30 jobs per minute reduce the backlog. Divide the backlog by this net rate. If the net rate is zero or negative, the queue cannot drain under current conditions.',
 'Respect the bottleneck|The sustainable completion rate is bounded by the smallest capacity in the path. Increasing worker count can trigger errors if a downstream quota is tighter. These rates count unique completed messages. Retries are already included in the measured capacity.',
 'Separate two milestones|This desk declares full recovery only after the backlog clears and a five-minute healthy window follows. The rate model is constant within each time block, with no bursts or failures. Treat its output as an estimate in a real incident.'
 ],
 evidence:'14:00 UTC   12,000 messages waiting\nArrivals    600/min throughout\nWorkers     800/min until 14:10, then 1,200/min\nProvider    hard ceiling 1,000/min throughout\nCurrent observed errors zero, no other bottlenecks',
 lab:{type:'fields',goal:'Calculate a recovery forecast. Use whole numbers and HH:MM UTC.',fields:[
 ['Backlog at 14:10',['10000','10,000'],'The first ten minutes remove 200 messages per minute.'],
 ['Sustainable completion rate after 14:10 per minute',['1000','1,000'],'Use the lower of the new worker limit and the provider limit.'],
 ['Net backlog reduction per minute after 14:10',['400'],'Subtract arrivals from the sustainable completion rate.'],
 ['Minutes after 14:10 to empty the backlog',['25'],'Divide the remaining backlog by the net rate.'],
 ['Earliest full recovery declaration',['14:40','14:40 UTC'],'After draining, observe another five healthy minutes.']
 ]},
 debrief:'Forecast clearance at 14:35 and verification at 14:40 UTC. Tell users delivery is recovering while older messages remain delayed. Monitor oldest-message age, retries, failed deliveries and actual arrival rates. Recalculate if throughput changes.',
 recall:['How do you estimate backlog drain time under constant load?','Divide pending jobs by sustainable completions minus arrivals per unit time, provided that difference is positive.'],
 ref:['Google SRE • Handling overload','https://sre.google/sre-book/handling-overload/']
},
{
 id:'incident-review',title:'Close the incident with evidence',topic:'Postmortems',stage:4,
 brief:'An empty access mapping reached production. Sign-ins failed until rollback. Turn the review into a testable prevention plan and remove one unsupported causal claim.',
 lesson:[
 'Build a causal account|Explain the triggering change, the missing protection, the impact and the recovery mechanism. Distinguish a demonstrated cause from a simultaneous event. A blameless review examines the information and systems available to responders. It can still give a named team responsibility for a repair.',
 'Measure impact consistently|Count affected users once even when a client retries. State whether a percentage measures users or attempts. For prevention work, define a reproducible test that would have caught the original fault, an owner, a due date and a verifiable closure condition.',
 'Require negative and positive tests|Replay the bad configuration against the proposed validation gate. It should stop before release. A valid control should pass. A guard that rejects every change would also reject the failing case and still be unusable.'
 ],
 evidence:'Postmortem PM-8\nAffected unique users 270 of 900 active users\nFailed attempts 620 of 2,000\nReplay E0: empty map reproduces failure\nReplay C1: normal map succeeds\nSimultaneous office move: no evidence of contribution\nApproved owner: Identity Platform   Due: 2027-02-12\nApproval requires both tests in CI. No fix has shipped.',
 lab:{type:'json',goal:'Complete the review record. Use integer percentages, evidence ID E0 for the confirmed trigger, null for an unsupported cause and block or pass for expected gate outcomes. Keep the task open.',start:{review:'PM-8',userImpactPct:0,attemptFailurePct:0,trigger:'',otherCause:'office move',action:{owner:'Service Desk',due:'',expected:{E0:'pass',C1:'block'},status:'closed'}},solution:{review:'PM-8',userImpactPct:30,attemptFailurePct:31,trigger:'E0',otherCause:null,action:{owner:'Identity Platform',due:'2027-02-12',expected:{E0:'block',C1:'pass'},status:'open'}},hint:'Use the right denominator for each rate. Remove the unsupported claim with JSON null. An empty mapping must fail before deployment and the control must proceed.'},
 debrief:'The issue affected 30% of active users and 31% of attempts. Verify both CI results and confirm the gate is enforced on the production release path before closing the action. A separate detection improvement could alert on failed sign-ins by application.',
 recall:['Why pair a failing regression fixture with a valid control?','The control proves the new guard still allows a legitimate change.'],
 ref:['Google SRE • Postmortem culture','https://sre.google/sre-book/postmortem-culture/']
}
]);
