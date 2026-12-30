// Service logs, commands and data fixtures describe an isolated fictional lab.
track('scripting', 'Scripting', 'Turn one-off support fixes into reliable Python, Bash and PowerShell tools.', [
{
 id:'python-queue', title:'Find the overdue tickets', topic:'Python', stage:1,
 brief:'Your report shows ages instead of ticket IDs. Return the IDs of tickets waiting at least 30 minutes, in their original order.',
 lesson:[
 'Read one record|A Python dictionary maps keys to values. In the sample, `row["id"]` is text and `row["age"]` is an integer. Access a required key with square brackets. A missing key raises KeyError.',
 'Filter and transform|Read `[x["name"] for x in hosts if x["cpu"] > 90]` as “for each host above 90%, collect its name.” The expression before `for` decides what goes into the new list.',
 'Test the boundary|Try inputs just below, exactly at and just above the cutoff. Only testing a very old ticket misses the difference between `>` and `>=`.'
 ],
 evidence:'rows = [\n    {"id": "T7", "age": 29},\n    {"id": "T9", "age": 30},\n    {"id": "T4", "age": 31}\n]\nExpected: ["T9", "T4"]',
 lab:{type:'edit',lang:'Python',goal:'Keep the one-line list comprehension and variable names. Change the selected key and the boundary check.',
 start:'overdue = [row["age"] for row in rows if row["age"] > 30]',
 solution:'overdue = [row["id"] for row in rows if row["age"] >= 30]',
 checks:[
 ['Collect each ticket ID',/^\s*overdue\s*=\s*\[\s*row\[\s*(["'])id\1\s*\]\s+for\s+row\s+in\s+rows\s+if\b/,'Use row["id"] before for.'],
 ['Include exactly 30 minutes',/\bif\s+row\[\s*(["'])age\1\s*\]\s*>=\s*30\s*\]\s*$/,'Compare the numeric age using >=.']
 ]},
 debrief:'T9 comes before T4 because the list preserves queue order. Test an empty queue too. If the source sends "30" as text, validate and convert it before comparing.',
 recall:['Where does a Python list comprehension choose what to return for each match?','In the expression before for. The trailing if decides which records qualify.'],
 ref:['Python • List comprehensions','https://docs.python.org/3/tutorial/datastructures.html#list-comprehensions']
},
{
 id:'bash-path', title:'A space broke the backup', topic:'Bash', stage:1,
 brief:'The nightly export works for Sales and fails for Field Ops. Trace how Bash turns a variable into command arguments.',
 lesson:[
 'Count the arguments|A command receives a list of arguments. For a variable containing `east wing`, an unquoted expansion in an ordinary command can produce two words. It can also expand wildcards into matching filenames.',
 'Quote at the point of use|Write `"$name"` to expand a variable as one argument, including an empty string. Single quotes around the variable reference would pass the literal dollar sign and name.',
 'Inspect without copying|`printf "<%s>\\n" "$name"` draws visible boundaries around each argument. Bash repeats the format for extra arguments, making accidental splits easy to see.'
 ],
 evidence:'Bash • default field separators\nreport="/tmp/Field Ops/daily.csv"\nThe file has 132 lines including its header.',
 lab:{type:'terminal',shell:'bash',steps:[
 ['Reproduce the split using printf, the format "<%s>\\n" and an unquoted $report.', ['printf "<%s>\\n" $report', 'printf \'<%s>\\n\' $report'],'</tmp/Field>\n<Ops/daily.csv>','Leave the variable unquoted for this experiment only.'],
 ['Repeat the same printf with a double-quoted expansion.', ['printf "<%s>\\n" "$report"', 'printf \'<%s>\\n\' "$report"'],'</tmp/Field Ops/daily.csv>','Put both quotes around the dollar sign and variable name together.'],
 ['Count lines with wc -l and the quoted variable as its filename argument.', ['wc -l "$report"'],'132 /tmp/Field Ops/daily.csv','Pass "$report" as one argument to wc.']
 ]},
 debrief:'There are 131 data rows if each row takes one line and one line is the header. CSV can contain embedded newlines, so use a CSV parser for a real record count.',
 recall:['Why quote a path even when its current value has no spaces?','Double quotes also prevent pathname expansion and preserve empty arguments.'],
 ref:['GNU Bash • Double quotes','https://www.gnu.org/software/bash/manual/html_node/Double-Quotes.html']
},
{
 id:'ps-services', title:'Which service stopped?',topic:'PowerShell', stage:1,
 brief:'A Windows kiosk lost its print queue. Narrow the service list to the affected component without restarting anything.',
 lesson:[
 'Follow objects|PowerShell cmdlets pass objects down a pipeline. The default table hides many of their properties. `Get-Service` on Windows returns service objects with a short Name, a DisplayName and a Status.',
 'Filter, then project|`Where-Object Status -eq Running` keeps services whose Status equals Running. `Select-Object -ExpandProperty Name` extracts just the name values. Apply formatting at the end.',
 'Confirm scope|A stopped service may be idle by design. Check its identity, configuration and recent errors before deciding on a restart.'
 ],
 evidence:'Windows • lab session\nOnly one stopped service has "Print" in its display name.',
 lab:{type:'terminal',shell:'pwsh',steps:[
 ['List Windows services with the full cmdlet name.',['Get-Service'],'Status   Name      DisplayName\nRunning  EventLog  Windows Event Log\nStopped  Fax       Fax\nStopped  Spooler   Print Spooler\nRunning  W32Time   Windows Time','Use the Get verb and singular Service noun.'],
 ['Filter Get-Service through Where-Object using the simple property syntax for stopped services.',['Get-Service | Where-Object Status -eq Stopped','Get-Service | Where-Object Status -eq "Stopped"',"Get-Service | Where-Object Status -eq 'Stopped'",'Get-Service | Where-Object { $_.Status -eq "Stopped" }',"Get-Service | Where-Object { $_.Status -eq 'Stopped' }"],'Status   Name      DisplayName\nStopped  Fax       Fax\nStopped  Spooler   Print Spooler','Replace Running in the example with the status shown above.'],
 ['Look up the affected print service by short name with Get-Service -Name.',['Get-Service -Name Spooler','Get-Service Spooler','Get-Service -Name "Spooler"',"Get-Service -Name 'Spooler'"],'Status   Name      DisplayName\nStopped  Spooler   Print Spooler','Use the Name column for Print Spooler.']
 ]},
 debrief:'Spooler was stopped at observation time. To explain why, correlate Service Control Manager events with the incident time. The stopped Fax service alone tells us little.',
 recall:['Why should Format-Table usually come after Where-Object?','Formatting converts objects into display instructions. Filter on the original properties first.'],
 ref:['Microsoft • Get-Service','https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/get-service']
},
{
 id:'python-counter', title:'Count failures in one pass',topic:'Python',stage:2,
 brief:'A gateway emits millions of events. Count server errors per route without keeping a second copy of matching events in memory.',
 lesson:[
 'Stream records|The caller supplies an iterator of validated dictionaries. A generator expression produces one value at a time. A list comprehension would first allocate a list of all the values.',
 'Group by the right key|`Counter(x["region"] for x in events if x["slow"])` counts how often each matching region occurs. A missing key returns zero. Memory still grows with the number of distinct keys.',
 'Keep groups bounded|Group on a route pattern such as `/tickets/:id`. The complete path could produce a new key for every request. HTTP server errors run from 500 through 599.'
 ],
 evidence:'route           status\n/tickets/:id    499\n/tickets/:id    500\n/tickets/:id    503\n/search         599\n/search         600  (synthetic test)\nExpected: /tickets/:id → 2, /search → 1',
 lab:{type:'edit',lang:'Python',goal:'Keep the import and Counter call. Replace the list with a generator of route values and use a chained comparison starting at 500.',
 start:'from collections import Counter\nerrors = Counter([r["path"] for r in rows if r["status"] > 500])',
 solution:'from collections import Counter\nerrors = Counter(r["route"] for r in rows if 500 <= r["status"] < 600)',
 checks:[
 ['Feed route values directly into Counter',/^\s*from\s+collections\s+import\s+Counter\s*\nerrors\s*=\s*Counter\(\s*r\[\s*(["'])route\1\s*\]\s+for\s+r\s+in\s+rows\s+if\s/,'Remove the outer list brackets. Use the normalized route.'],
 ['Accept only 500–599',/\bif\s+500\s*<=\s*r\[\s*(["'])status\1\s*\]\s*(?:<\s*600|<=\s*599)\s*\)\s*$/,'Place r["status"] between an inclusive lower and exclusive upper bound.']
 ]},
 debrief:'Feed the same rows as an iterator and confirm the counts match. If status comes from text logs, separate malformed entries and expose their count. Otherwise a parser change could look like a drop in errors.',
 recall:['What determines memory use for a Counter fed by a generator?','Primarily the number of distinct keys, plus any memory the source iterator uses.'],
 ref:['Python • Counter','https://docs.python.org/3/library/collections.html#collections.Counter']
},
{
 id:'bash-pipefail',title:'The green job with no data',topic:'Bash',stage:2,
 brief:'The exporter exits with code 7. A downstream summarizer happily prints zero machines and the scheduler records success. Fix the status the scheduler sees.',
 lesson:[
 'Separate data from success|In a shell pipeline, the producer’s standard output flows to the consumer. Exit codes travel separately. Bash normally reports the final command’s exit code as the pipeline status.',
 'Propagate a failure|`set -o pipefail` makes a pipeline report the rightmost nonzero status, or zero when every command succeeds. Check that status before running anything else. Even an echo replaces `$?`.',
 'Know what failure means|Some tools use nonzero codes for ordinary outcomes, such as grep finding no match. Decide which statuses are acceptable for the specific producer.'
 ],
 evidence:'Bash job contract\nexport_inventory: 7 = could not read inventory\nsummarize:        0 = consumed an empty stream\nscheduler:        alert on any nonzero script exit',
 lab:{type:'edit',lang:'Bash',goal:'Enable pipefail before the existing pipeline. Replace the success message with an immediate exit using the pipeline status.',
 start:'#!/bin/bash\nexport_inventory | summarize\necho "Inventory complete"',
 solution:'#!/bin/bash\nset -o pipefail\nexport_inventory | summarize\nexit "$?"',
 checks:[
 ['Enable the Bash pipeline option first',/^#!\/bin\/bash\s*\nset[ \t]+-o[ \t]+pipefail\s*\nexport_inventory\b/,'Add set -o pipefail on a new line before the pipeline.'],
 ['Return the status unchanged',/\nexport_inventory[ \t]*\|[ \t]*summarize\s*\nexit[ \t]+(?:"\$\?"|\$\?)\s*$/,'Use exit "$?" immediately after summarize. Remove the echo.']
 ]},
 debrief:'The scheduler now receives 7. Test both commands failing and expect the rightmost failure. In Bash, capture the PIPESTATUS array immediately if you need each status. Handle partial output files separately.',
 recall:['With pipefail enabled, what status comes from commands returning 7, 2 and 0 in one pipeline?','2, the rightmost nonzero status.'],
 ref:['GNU Bash • Pipelines','https://www.gnu.org/software/bash/manual/html_node/Pipelines.html']
},
{
 id:'ps-catch', title:'Catch the missing manifest',topic:'PowerShell',stage:2,
 brief:'A deployment preflight logs a missing file and still reports success. The file path contains square brackets that PowerShell interprets as a wildcard pattern.',
 lesson:[
 'Read exactly one path|`-Path` can expand wildcard patterns. `-LiteralPath` treats bracket characters as part of the filename. `Get-Content -Raw` returns the whole file as one string.',
 'Cross the catch boundary|Many cmdlets report non-terminating errors by default. A try/catch handles terminating errors. Add `-ErrorAction Stop` to the specific cmdlet when its failure invalidates the operation.',
 'Signal the caller|In a script run with pwsh -File, an explicit nonzero exit in the catch block can distinguish a failed read from success. Native programs also have exit codes, so check `$LASTEXITCODE` where appropriate.'
 ],
 evidence:'$file = "C:\\Releases\\[east]\\manifest.json"\nCurrent behavior when absent: stderr contains an error, script exits 0.\nRequired: exit 2 on read failure.',
 lab:{type:'edit',lang:'PowerShell',goal:'Keep the two-line try/catch. Use -LiteralPath, keep -Raw, add the full -ErrorAction switch last and exit with the required code.',
 start:'try { $data = Get-Content -Path $file -Raw }\ncatch { exit 0 }',
 solution:'try { $data = Get-Content -LiteralPath $file -Raw -ErrorAction Stop }\ncatch { exit 2 }',
 checks:[
 ['Read exactly the supplied filename',/^\s*try\s*\{\s*\$data\s*=\s*Get-Content\s+-LiteralPath\s+\$file\s+-Raw\b/i,'Use -LiteralPath $file before -Raw.'],
 ['Convert a read error to a terminating error',/-Raw\s+-ErrorAction\s+(?:Stop|"Stop"|'Stop')\s*\}\s*catch\b/i,'Append -ErrorAction Stop inside the try block.'],
 ['Distinguish read failure from success',/catch\s*\{\s*exit\s+2\s*\}\s*$/i,'The scheduler reserves exit code 2 for a failed preflight read.']
 ]},
 debrief:'Test a bracketed filename and an absent one in a temporary folder. A successful read still needs JSON parsing and schema checks. Give those separate diagnostics so the operator knows where to look.',
 recall:['Which PowerShell parameter can make a non-terminating cmdlet error catchable?','-ErrorAction Stop, applied to that cmdlet.'],
 ref:['Microsoft • Common parameters','https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_commonparameters']
},
{
 id:'python-subprocess',title:'Contain a stuck subprocess',topic:'Python',stage:3,
 brief:'A trusted local checker sometimes hangs. Its input filename can contain spaces. Refactor the Python wrapper to bound the wait and surface failed checks.',
 lesson:[
 'Pass arguments separately|`subprocess.run(["/bin/echo", value], check=True)` passes the value as one argument without invoking a shell by default. Use a trusted executable path. Validate values against the program’s own argument rules too.',
 'Separate failure classes|A missing executable can raise FileNotFoundError. A nonzero return with `check=True` raises CalledProcessError. When a timeout expires, run kills and waits for its child before raising TimeoutExpired.',
 'Budget process lifetime|Process creation itself can take time. A timeout for one process also does not supervise an entire descendant tree. Reserve time for cleanup in the scheduler.'
 ],
 evidence:'POSIX runner • Python 3\nchecker: /opt/lab/check\narguments: --file followed by a validated absolute path\npath = "/tmp/Desk 7.json"\nchild timeout: 8 s',
 lab:{type:'edit',lang:'Python',goal:'Keep the import and assignment. Pass a three-item list instead of a shell string. Use check then timeout as the only keyword arguments.',
 start:'import subprocess\nresult = subprocess.run(f"/opt/lab/check --file {path}", shell=True)',
 solution:'import subprocess\nresult = subprocess.run(["/opt/lab/check", "--file", path], check=True, timeout=8)',
 checks:[
 ['Use a fixed executable and separate arguments',/^\s*import\s+subprocess\s*\nresult\s*=\s*subprocess\.run\(\s*\[\s*(["'])\/opt\/lab\/check\1\s*,\s*(["'])--file\2\s*,\s*path\s*\]\s*,/,'Place the executable, flag and variable in one Python list.'],
 ['Surface nonzero child exits',/\]\s*,\s*check\s*=\s*True\s*,/,'Remove shell=True. Set check=True directly after the list.'],
 ['Set the specified wait limit',/check\s*=\s*True\s*,\s*timeout\s*=\s*8(?:\.0)?\s*,?\s*\)\s*$/,'Supply the number of seconds as a numeric timeout.']
 ]},
 debrief:'Drive the wrapper with harmless test doubles that exit 0, exit 1 and sleep longer than eight seconds. Capture bounded diagnostics and distinguish the exception types in your report.',
 recall:['How do check=True and timeout differ in subprocess.run?','check=True raises on a nonzero exit. timeout bounds the wait for the child.'],
 ref:['Python • subprocess.run','https://docs.python.org/3/library/subprocess.html#subprocess.run']
},
{
 id:'ps-depth', title:'Restore the nested inventory',topic:'PowerShell',stage:3,
 brief:'An inventory upload is valid JSON, yet the receiver can no longer read a nested disk count. Reconstruct the intended payload and preserve its types.',
 lesson:[
 'Inspect the object graph|PowerShell 7’s `ConvertTo-Json` defaults to depth 2. A deeper object can turn into a display string. Starting in 7.1 the cmdlet warns when input exceeds the configured depth. The receiver may still parse the JSON successfully.',
 'Set an explicit contract|Select only needed fields, then serialize the projected object with sufficient depth, such as `ConvertTo-Json -InputObject $record -Depth 6`. Avoid serializing arbitrary live objects with a very high limit.',
 'Test a round trip|Parse the result with `ConvertFrom-Json` and assert nested values and types. An integer 0, the string "0" and null have different meanings downstream.'
 ],
 evidence:'PowerShell 7.4 • source fields\nnode                                  string    mac-4\nspec.storage.primary.freeGiB          int       0\nspec.storage.primary.encrypted        bool      True\nWARNING: input exceeds configured depth',
 lab:{type:'json',goal:'Replace the flattened primary value with the expected object. Keep exactly the three leaf fields from the source, with their original types.',
 start:{node:'mac-4',spec:{storage:{primary:'@{freeGiB=0; encrypted=True}'}}},
 solution:{node:'mac-4',spec:{storage:{primary:{freeGiB:0,encrypted:true}}}},
 hint:'Use curly braces and quoted keys for primary. Write a number and a lowercase JSON boolean without quotes.'},
 debrief:'The corrected JSON preserves both a full disk and encryption status. Increase the producer’s serialization depth and add a regression test for this nested record.',
 recall:['Why can a successful JSON parse hide a PowerShell serialization bug?','A nested object may have become an ordinary string while the outer JSON stayed valid.'],
 ref:['Microsoft • ConvertTo-Json','https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/convertto-json']
},
{
 id:'python-publish', title:'Publish a complete snapshot',topic:'Python',stage:4,
 brief:'One Linux process reads a local JSON snapshot every second. Another writes to the same path. Readers occasionally see truncated JSON. Design a single-writer publication sequence.',
 lesson:[
 'Separate visibility and durability|On a local POSIX filesystem, a successful same-filesystem `os.replace` atomically switches the destination name. New opens see a complete file. A reader with an old file descriptor can finish reading the old version.',
 'Order the writes|Securely create a temporary file in the target directory with the desired permissions. Flush Python’s buffer before syncing its file descriptor. Close and validate the staged file before publication.',
 'Account for a crash|On Linux filesystems that support it, syncing the containing directory after replacement helps persist the new directory entry. If that fails, the target may already have changed. Reconcile before retrying.'
 ],
 evidence:'Linux • local filesystem supporting file and directory fsync\nPolicy: reopen staged JSON for validation after closing the writer.\nNever expose invalid JSON under snapshot.json.',
 lab:{type:'order',goal:'Arrange the successful path from creating a fresh file to persisting the renamed entry.',items:[
 'Securely create a temporary file beside snapshot.json',
 'Serialize the complete snapshot into that open file',
 'Flush the Python stream to the operating system',
 'Call os.fsync on its descriptor, then close the writer',
 'Reopen and validate the staged JSON, then close the reader',
 'Publish with os.replace(temp_path, target_path)',
 'Sync the containing directory using its descriptor'
 ],hint:'Flush before syncing the file. Validation gates the rename. The directory entry changes at the rename.'},
 debrief:'Inject a failure before replacement and confirm the old snapshot still parses. Clean up unpublished files on errors. Atomic replacement alone cannot resolve races between writers. Coordinate writers or use version checks.',
 recall:['Why stage a file beside the destination?','It keeps the rename on one filesystem, a requirement for this atomic replacement strategy.'],
 ref:['Python • os.replace','https://docs.python.org/3/library/os.html#os.replace']
},
{
 id:'python-replay',title:'Survive a crash during import',topic:'Python + SQLite',stage:4,
 brief:'A Python worker mirrors an ordered event stream into SQLite. After a crash the source can replay old rows. Prevent duplicates and keep the restart position from moving backward.',
 lesson:[
 'Define the invariant|A checkpoint promises every event through that position is durably handled. Here one worker processes a gap-free source in order. Each event has an immutable unique ID. Older events can be replayed.',
 'Narrow the conflict policy|`INSERT ... ON CONFLICT(id) DO NOTHING` suppresses a duplicate for that unique key. Catching every exception could hide malformed records. Bind parameters through the driver so input stays separate from SQL.',
 'Share a commit|The insert and checkpoint update must succeed together. `max(old, candidate)` keeps a replay from decreasing the checkpoint. Out-of-order workers would have to track gaps.'
 ],
 evidence:'events(id TEXT PRIMARY KEY NOT NULL, body TEXT NOT NULL)\nstate(name TEXT PRIMARY KEY, pos INTEGER NOT NULL)\nSeed state: ("desk", 42)\nDelivery: old event 40, new event 43, replay of 43\nFinal position: 43\nWrapper opens a transaction and rolls back on any exception.',
 lab:{type:'edit',lang:'SQL',goal:'Patch the SQL used by the Python worker. Keep the named parameters. Ignore only duplicate IDs and set pos to the scalar max of pos and :seq for the desk stream.',
 start:"INSERT INTO events(id, body) VALUES (:id, :body);\nUPDATE state SET pos = :seq WHERE name = 'desk';",
 solution:"INSERT INTO events(id, body) VALUES (:id, :body) ON CONFLICT(id) DO NOTHING;\nUPDATE state SET pos = max(pos, :seq) WHERE name = 'desk';",
 checks:[
 ['Bind and deduplicate on the event ID',/^\s*INSERT\s+INTO\s+events\s*\(\s*id\s*,\s*body\s*\)\s*VALUES\s*\(\s*:id\s*,\s*:body\s*\)\s*ON\s+CONFLICT\s*\(\s*id\s*\)\s*DO\s+NOTHING\s*;/i,'Place ON CONFLICT(id) DO NOTHING before the first semicolon.'],
 ['Never regress the checkpoint',/;\s*UPDATE\s+state\s+SET\s+pos\s*=\s*max\(\s*pos\s*,\s*:seq\s*\)\s+WHERE\b/i,'Use SQLite’s two-argument max(pos, :seq).'],
 ['Scope the write to one stream',/WHERE\s+name\s*=\s*'desk'\s*;?\s*$/,'Keep the predicate on the seeded desk row.']
 ]},
 debrief:'Execute two parameterized calls inside the same transaction. Assert the state row exists. Crash before commit and replay, then crash after commit but before acknowledging. Both tests should converge. External side effects need their own deduplication.',
 recall:['Why can max(position, received) lose events if workers finish out of order?','A higher position may commit while earlier events are missing. Resume after the last contiguous completed position.'],
 ref:['SQLite • UPSERT','https://sqlite.org/lang_upsert.html']
}
]);

track('api','APIs & webhooks','Trace HTTP requests, repair JSON contracts and build integrations that tolerate retries.',[
{
 id:'api-read',title:'Find the ticket owner',topic:'REST',stage:1,
 brief:'An escalation came in for ticket 203. Use a read-only REST interface to look up the assigned team and its on-call queue.',
 lesson:[
 'Name a resource|REST is an architectural style. In this HTTP API, a URL identifies a resource. `GET` requests its representation, here a JSON document. A GET should be safe to repeat without asking the service to change business state.',
 'Read the whole response|The first line gives the HTTP status. Headers describe the response, and the body contains the representation. Use `curl -i https://desk.example/tickets/101` to include headers with the body.',
 'Follow links|The owner field is an identifier and the links field tells you how to get more context. Only follow destinations trusted by your client. The simulator knows just this example origin.'
 ],
 evidence:'Lab base: https://desk.example\nTicket endpoint: /tickets/{id}\nNeed: ticket 203 → responsible team → queue',
 lab:{type:'terminal',shell:'zsh',steps:[
 ['Use curl -i with the ticket URL.',['curl -i https://desk.example/tickets/203','curl -i "https://desk.example/tickets/203"',"curl -i 'https://desk.example/tickets/203'"],'HTTP/2 200\ncontent-type: application/json\n\n{"id":203,"owner":"T9","links":{"team":"/teams/T9"}}','Replace 101 with the requested ticket number.'],
 ['Fetch the linked team from the same base with curl -i.',['curl -i https://desk.example/teams/T9','curl -i "https://desk.example/teams/T9"',"curl -i 'https://desk.example/teams/T9'"],'HTTP/2 200\ncontent-type: application/json\n\n{"name":"Client Platform","queue":"desktop-oncall"}','Append the links.team path to the base, keeping the uppercase T.']
 ]},
 debrief:'Route the escalation to desktop-oncall. A 200 confirms the request succeeded. It does not establish that the assignment is current. Check any freshness requirements before routing an urgent case.',
 recall:['What does curl -i add to a normal GET response display?','The HTTP response status line and headers alongside the body.'],
 ref:['IETF • HTTP GET','https://www.rfc-editor.org/rfc/rfc9110.html#section-9.3.1']
},
{
 id:'json-contract',title:'Keep the leading zeros',topic:'JSON',stage:1,
 brief:'Badge 0041 was imported as 41 and an opt-out flag became truthy. Restore the exact contract from a raw source record.',
 lesson:[
 'Use the right type|JSON represents objects, arrays, strings, numbers, booleans and null. Double quotes mark strings. `"false"` is nonempty text. JavaScript treats that text as truthy. The boolean `false` has no quotes.',
 'Treat IDs as labels|A leading zero matters to a badge identifier. JSON numbers cannot preserve leading zeros. Use a string. Arrays preserve order and objects map unique field names to values.',
 'Represent absence deliberately|An omitted field and a field explicitly set to `null` can have different meanings. This API requires an explicit null to clear an assignment.'
 ],
 evidence:'badge        text      0041\nnotify       boolean   no\nteams        array     ops, then field\nmanager      nullable  clear the current value',
 lab:{type:'json',goal:'Send exactly the four specified fields with their declared types. Keep the team names in source order.',
 start:{badge:41,notify:'false',teams:'ops,field'},solution:{badge:'0041',notify:false,teams:['ops','field'],manager:null},
 hint:'Use a quoted badge, a bare boolean, a list of two strings and the unquoted null literal.'},
 debrief:'Validate the parsed object against a schema and inspect the stored result. If an upstream spreadsheet already stripped the zeros, recover the original identifier from a trusted source.',
 recall:['How does null differ from an omitted property?','Null is an explicit JSON value. Omission means the property is absent. The API contract determines the effect.'],
 ref:['IETF • The JSON format','https://www.rfc-editor.org/rfc/rfc8259.html']
},
{
 id:'api-status',title:'Accepted is only the start',topic:'HTTP',stage:1,
 brief:'A device exporter treats every 2xx response as a completed export. Map the actual responses to the correct client behavior.',
 lesson:[
 'Read the status precisely|201 reports a newly created resource. 202 acknowledges work accepted for processing that may still fail. 204 reports success without a response body to parse.',
 'Distinguish a new result from a cached result|A conditional GET can return 304 when the cached representation is still suitable. Reuse the stored body according to caching rules. A 304 has no replacement body.',
 'Follow the documented workflow|Our export endpoint returns a job monitor path in a 202 body. Poll that path within the documented limits and handle terminal failure as well as success.'
 ],
 evidence:'API contract\nPOST /exports → job monitor for queued work\nPOST /labels  → new label with its URI\nDELETE /drafts/7 → no representation\nGET /catalog → supports conditional requests',
 lab:{type:'match',goal:'Connect each response to its next client action.',pairs:[
 ['202 • {"monitor":"/jobs/81"}','Track job 81 until a terminal state'],
 ['201 • Location: /labels/44','Store the new resource URI'],
 ['204 • draft deleted','Finish without decoding JSON'],
 ['304 • conditional catalog GET','Reuse the cached catalog body']
 ],hint:'Separate a queued operation, a new resource, an empty success and a cache validation.'},
 debrief:'Test the exporter against a job that fails after being accepted. Record the job ID in support logs, put a deadline on polling and show an explicit pending state to the user.',
 recall:['Does a 202 response prove the background action succeeded?','No. Processing was accepted and can still fail. Consult the job status mechanism.'],
 ref:['IETF • HTTP response codes','https://www.rfc-editor.org/rfc/rfc9110.html#section-15']
},
{
 id:'api-problem',title:'Decode a validation failure',topic:'Problem details',stage:2,
 brief:'A user sees “submission failed” on a laptop order. Turn the response into a precise form error and an escalation reference.',
 lesson:[
 'Read machine identifiers|With `application/problem+json` the type URI identifies the class of problem. The instance URI can identify this occurrence. Human-facing title and detail text may vary by language.',
 'Inspect problem extensions|This API defines an errors array with a pointer for each invalid input. In a JSON Pointer, `/items/0/size` identifies size in the first item. Array indexing begins at zero.',
 'Check transport status|The HTTP response status drives HTTP behavior. The status property in the body is advisory. A 422 here means the JSON parsed but a business rule rejected its contents.'
 ],
 evidence:'HTTP/2 422\ncontent-type: application/problem+json\n\n{\n "type":"https://desk.example/problems/quantity",\n "instance":"/requests/r-19",\n "title":"Order outside policy",\n "errors":[{"pointer":"/items/1/qty","max":3}]\n}\nSubmitted: {"items":[{"qty":2},{"qty":8}]}',
 lab:{type:'fields',goal:'Prepare a support note from the error and the original request.',fields:[
 ['Affected line number, counting from 1',['2','second'],'Array index 1 refers to the second row.'],
 ['Minimum reduction in units to meet the limit',['5'],'Subtract max from the submitted quantity for that line.'],
 ['Occurrence URI to include in the escalation',['/requests/r-19'],'Copy the instance field, including its leading slash.'],
 ['Stable problem type URI',['https://desk.example/problems/quantity'],'Use the whole type value rather than the title.']
 ]},
 debrief:'Highlight line 2 with the maximum of 3 and let the requester decide whether to change the order. Avoid logging the entire order. Unknown extension fields should be ignored unless the API contract requires their interpretation.',
 recall:['Which RFC 9457 property identifies a particular occurrence of a problem?','instance. The type property classifies the problem.'],
 ref:['IETF • Problem Details for HTTP APIs','https://www.rfc-editor.org/rfc/rfc9457.html']
},
{
 id:'api-cursor',title:'The short page trap',topic:'Pagination',stage:2,
 brief:'The asset sync drops machines when a page contains fewer items than requested. Construct the next request from the provider’s cursor.',
 lesson:[
 'Read the continuation token|A page size can be a maximum. Some APIs can return short or even empty intermediate pages. Here the end signal is a missing or empty `next_page_token`.',
 'Keep context stable|Treat a cursor as an opaque value. Return it as the next request’s `page_token` and preserve the query’s filters and sort order. A cursor alone does not guarantee snapshot consistency.',
 'Recover from interruption|Commit a page’s effects before marking its cursor consumed. Detect repeated cursors and stop on a page or time limit to avoid loops.'
 ],
 evidence:'Request parameters\n{"site":"iad","order":"id","page_size":50,"page_token":"Q4"}\nResponse\n{"items":[{"id":77}],"next_page_token":"L2_x-9"}\nContract: preserve all other parameters.',
 lab:{type:'json',goal:'Build only the parameter object for the next page. Preserve page size and the original query.',
 start:{site:'iad',order:'id',page_size:1,page_token:'Q4'},solution:{site:'iad',order:'id',page_size:50,page_token:'L2_x-9'},
 hint:'The previous request sets the limit. The response supplies the next token, under a different field name.'},
 debrief:'Test an empty page with a valid continuation and a full page without one. If the provider invalidates a cursor, resume from a consistent checkpoint or safely resync with deduplication.',
 recall:['Can a short page prove the end of a cursor-based list?','Only if the API promises that. Follow the documented continuation signal.'],
 ref:['Google • API pagination','https://google.aip.dev/158']
},
{
 id:'api-throttle',title:'Fit the retry into the deadline',topic:'Rate limiting',stage:2,
 brief:'A queue worker hits a shared API quota. Work out when it may retry and whether a second retry can fit the job deadline.',
 lesson:[
 'Read Retry-After|A 429 indicates rate limiting. A Retry-After header can give a delay in seconds or an HTTP date. Interpret the form received. A missing header calls for the provider’s documented fallback.',
 'Add jitter|This worker waits the larger of the server delay and its local backoff, then adds a small random delay. Jitter spreads calls from workers that hit the same limit together.',
 'Check the entire budget|Reserve enough time to finish the next attempt before starting it. Here the job may finish exactly at the deadline. The client issues only safe GET requests.'
 ],
 evidence:'Times in seconds since job start. Deadline = 45.\nt=8    HTTP 429   Retry-After: 12\n       local backoff 5, sampled jitter 2\nt=25   second 429, Retry-After: 9\n       local backoff 15, sampled jitter 1\nEach attempt needs a reserve of 6 s.',
 lab:{type:'fields',goal:'Give elapsed times as numbers in seconds. Apply the same scheduling rule twice.',fields:[
 ['Earliest first retry start',['22'],'Start at 8. Add max(12,5) and 2.'],
 ['Proposed second retry start before the deadline check',['41'],'Use the second response time, 25, as the base.'],
 ['Time left at that proposed start',['4'],'Subtract the proposed start from 45.'],
 ['Additional seconds needed to fit the reserve',['2'],'Compare the remaining budget with the six-second reserve.']
 ]},
 debrief:'The first retry fits. The second needs until t=47, so defer or fail according to the queue’s policy. Coordinating a shared rate limiter can prevent many workers from reacting independently.',
 recall:['What time formats can Retry-After carry?','A delay in seconds or an HTTP date.'],
 ref:['IETF • HTTP 429','https://www.rfc-editor.org/rfc/rfc6585.html#section-4']
},
{
 id:'api-retry-key',title:'One order, two requests',topic:'Idempotency',stage:3,
 brief:'A POST timed out after the request body was sent. It may already have created a replacement laptop order. Build the retry envelope the lab gateway expects.',
 lesson:[
 'A timeout is ambiguous|A lost response and a failed write can look identical to the caller. Retrying a create request blindly can duplicate the side effect.',
 'Persist intent before sending|This gateway binds a unique idempotency key to the authenticated tenant, method, path and payload for 24 hours. A repeat with the same parameters returns the saved outcome. Different providers have different retention and failure behavior.',
 'Distinguish attempts from actions|Generate a fresh trace ID per attempt here. Preserve the business operation’s key during retries. A second intentional order needs its own key even when its body is identical.'
 ],
 evidence:'Same authenticated tenant. Elapsed: 17 seconds.\nPOST /orders\nIdempotency-Key: op-824\nX-Trace: try-1\n{"asset":"LT-14","count":1}\nTimeout. Next trace ID allocated: try-2',
 lab:{type:'json',goal:'Correct the internal retry envelope. Preserve method, path and original body. Include exactly the two required headers.',
 start:{method:'POST',path:'/orders',headers:{'Idempotency-Key':'op-825','X-Trace':'try-1'},body:{asset:'LT-14',count:2}},
 solution:{method:'POST',path:'/orders',headers:{'Idempotency-Key':'op-824','X-Trace':'try-2'},body:{asset:'LT-14',count:1}},
 hint:'Which ID follows one business order? Which follows one network attempt? Restore the original count too.'},
 debrief:'Test a lost reply after the database commit. Both attempts should resolve to the same order ID. If the key expires before recovery, reconcile against a durable business reference before creating another order.',
 recall:['Why keep an idempotency key stable on a retry?','It lets a supporting server recognize the same intended operation within its deduplication window.'],
 ref:['Stripe • An example idempotency contract','https://docs.stripe.com/api/idempotent_requests']
},
{
 id:'api-etag',title:'Protect the other editor’s work',topic:'Concurrency',stage:3,
 brief:'Two agents edited the same ticket. The second writer received 412. Rebuild a conditional replacement that keeps the first agent’s change.',
 lesson:[
 'Know which copy you edited|A strong ETag identifies a version of a representation. Send the tag, including its quote characters, in `If-Match`. The origin checks it before applying the update.',
 'Reconcile on conflict|When the server replies 412, read the current representation. Reapply only your intended change if the edits are independent and policy permits. Overlapping edits may require a human decision.',
 'Keep the precondition|Use the latest tag on the merged request too. Another edit may occur between your fresh read and the write. A wildcard only checks that a current representation exists.'
 ],
 evidence:'PUT replaces the entire editable body.\nOld GET    ETag: "r3"    {"team":"apps","priority":3}\nYour intent: set priority to 1.\nPUT using "r3" → 412\nFresh GET  ETag: "r4"    {"team":"ops","priority":3}\nPolicy allows independent field merges.',
 lab:{type:'json',goal:'Update this client envelope with the merged body and the exact strong If-Match value. Include the quoted tag inside the JSON string.',
 start:{headers:{'If-Match':'"r3"'},body:{team:'apps',priority:1}},
 solution:{headers:{'If-Match':'"r4"'},body:{team:'ops',priority:1}},
 hint:'Escape the quotation marks inside the header string. Keep the fresh team and your intended priority.'},
 debrief:'Read back the resource and confirm both changes. Repeated conflicts should stop after a bounded number of attempts. Blindly swapping the ETag on the old payload would still lose the team edit.',
 recall:['Which HTTP request header can guard against overwriting a newer version?','If-Match with the strong ETag of the version you edited.'],
 ref:['IETF • If-Match','https://www.rfc-editor.org/rfc/rfc9110.html#section-13.1.1']
},
{
 id:'api-webhook',title:'Acknowledge only durable work',topic:'Webhooks',stage:4,
 brief:'The help desk receives signed webhook events. Some are duplicated and others disappear after a process restart. Rebuild the receiver’s success path.',
 lesson:[
 'Verify before acting|Webhook senders push HTTP requests when events occur. This provider signs the original request bytes and a timestamp. Use its maintained verification library and timestamp policy. Parsing and re-encoding first can change the bytes.',
 'Deduplicate atomically|A preflight lookup followed by an ordinary insert has a race. Use a unique key scoped to provider, account and event ID. Here a committed inbox row is also the work queue. A repeat delivery must never create a second row.',
 'Separate acceptance and processing|A success response tells the sender to stop retrying. Reply promptly after durable acceptance. Workers process committed rows independently and must tolerate a crash after an external effect but before recording success.'
 ],
 evidence:'Lab receiver • first valid delivery\nProvider authenticates raw body + timestamp.\nOnly verified events may be decoded.\nTenant and event key come from the validated payload.\nA 204 ends delivery retries.',
 lab:{type:'order',goal:'Order the first delivery through acknowledgment. The worker runs separately.',items:[
 'Read the bounded raw request and signature headers',
 'Verify the original bytes and timestamp with the provider library',
 'Decode the verified event and validate its schema and tenant',
 'Derive the provider, account and event ID tuple',
 'Insert one pending inbox row using the unique tuple',
 'Commit the inbox transaction',
 'Return HTTP 204 to the provider'
 ],hint:'The authenticated payload supplies the key. A committed row must survive a crash before the sender stops retrying.'},
 debrief:'Test duplicate delivery both concurrently and after a lost 204. A previously committed duplicate can be acknowledged without new work. On storage failure, allow the provider’s documented retry behavior. Track pending age and use idempotent downstream operations.',
 recall:['Why retain raw bytes until webhook verification succeeds?','A signature may cover the exact message bytes. Re-encoding can change whitespace or field order.'],
 ref:['Stripe • Webhook delivery and verification','https://docs.stripe.com/webhooks']
},
{
 id:'api-projection',title:'Stop a stale event rollback',topic:'Event processing',stage:4,
 brief:'A delayed event reopened a resolved incident. Patch a SQLite projection so a newer snapshot always wins, even when workers race.',
 lesson:[
 'Separate identity from order|An event ID can detect a replay of one message. A different, older message can still arrive later. Here the provider assigns each ticket a strictly increasing integer revision. Wall-clock arrival time is irrelevant.',
 'Compare inside the write|A read followed by an unconditional write can race. In SQLite an UPSERT can compare the incoming `excluded.rev` with the stored revision in the update’s WHERE clause. A false condition leaves the row unchanged.',
 'Check the event model|This technique works for complete snapshots. If messages only add or subtract changes, skipping a missing revision can corrupt state. Buffer gaps or recover from an authoritative snapshot.'
 ],
 evidence:'CREATE TABLE tickets(id TEXT PRIMARY KEY, rev INTEGER NOT NULL, state TEXT NOT NULL);\nDelivery order for T1: rev 8 open, rev 10 resolved, rev 9 open, rev 10 resolved\nFinal row must stay at 10, resolved.',
 lab:{type:'edit',lang:'SQLite',goal:'Preserve the insert and conflict target. Set rev and state from the incoming row in that order. Add a WHERE clause comparing the incoming revision to tickets.rev.',
 start:'INSERT INTO tickets(id, rev, state) VALUES (:id, :rev, :state)\nON CONFLICT(id) DO UPDATE SET state = excluded.state;',
 solution:'INSERT INTO tickets(id, rev, state) VALUES (:id, :rev, :state)\nON CONFLICT(id) DO UPDATE SET rev = excluded.rev, state = excluded.state\nWHERE excluded.rev > tickets.rev;',
 checks:[
 ['Upsert by ticket ID',/^\s*INSERT\s+INTO\s+tickets\s*\(\s*id\s*,\s*rev\s*,\s*state\s*\)\s*VALUES\s*\(\s*:id\s*,\s*:rev\s*,\s*:state\s*\)\s*ON\s+CONFLICT\s*\(\s*id\s*\)\s*DO\s+UPDATE\s+SET\b/i,'Leave the incoming fields and id conflict clause intact.'],
 ['Update both revision and state',/\bSET\s+rev\s*=\s*excluded\.rev\s*,\s*state\s*=\s*excluded\.state\s+WHERE\b/i,'Write rev first, then state, using the excluded row for both values.'],
 ['Ignore equal and older snapshots',/\bWHERE\s+excluded\.rev\s*>\s*tickets\.rev\s*;?\s*$/i,'The incoming revision must be strictly greater.']
 ]},
 debrief:'Replay the four events in every order and expect the same final row. A physical delete can let a delayed update recreate a removed item. Retain a versioned deletion marker for the replay horizon when the source supports deletion.',
 recall:['Why is event-ID deduplication insufficient for out-of-order snapshots?','A stale snapshot can have a unique event ID. Compare authoritative per-resource revisions as well.'],
 ref:['SQLite • Conditional UPSERT','https://sqlite.org/lang_upsert.html']
}
]);

track('mcp','Model Context Protocol','Connect a client and server, inspect JSON-RPC traffic and defend tool boundaries in MCP 2025-11-25.',[
{
 id:'mcp-roles',title:'Wire the help desk assistant',topic:'MCP architecture',stage:1,
 brief:'One desktop app needs a local runbook index and a remote ticket service. Decide which component owns each part of the integration.',
 lesson:[
 'Draw the boundaries|Model Context Protocol (MCP) standardizes how applications connect to providers of context and actions. This track uses revision 2025-11-25. Fixing a revision makes traces reproducible as the protocol evolves.',
 'Follow a request|The host manages the user experience and consent. It creates a separate client for each server. Each client handles protocol messages for its own connection. A server might run as a local process or a remote service.',
 'Limit the context|The host can combine approved information from multiple clients. A runbook server only needs the relevant lookup, even when the user has a long conversation open. The ticket server must also enforce its own access policy.'
 ],
 evidence:'Desktop host\n  Client A → local runbook server\n  Client B → remote ticket server → ticket database',
 lab:{type:'match',goal:'Connect the integration task to the component responsible for it in this design.',pairs:[
 ['Collect user approval to share a ticket excerpt','Desktop host'],
 ['Negotiate the local runbook connection','Client A'],
 ['Correlate replies from the remote endpoint','Client B'],
 ['Read the approved guide from the local index','Runbook server'],
 ['Enforce record permissions before a database read','Ticket server']
 ],hint:'The host manages consent. Each client handles one connection. Servers own the back-end operations.'},
 debrief:'Keep credentials, allowed operations and request IDs scoped to their connection. A failure in the runbook server should still leave the ticket client usable. Test disconnecting each independently.',
 recall:['How many MCP clients does the standard host architecture use for two independent server connections?','Two. Each client manages its own server connection.'],
 ref:['MCP • Architecture','https://modelcontextprotocol.io/specification/2025-11-25/architecture']
},
{
 id:'mcp-resource',title:'Open a runbook by URI',topic:'MCP resources',stage:1,
 brief:'The user selected a runbook from the resource picker. The client is trying to execute its name as a tool. Rebuild the JSON-RPC message.',
 lesson:[
 'Choose a primitive|Resources identify readable context with URIs. Prompts provide reusable message templates, often selected by users. Tools let an application invoke operations with structured arguments.',
 'Use a request envelope|JSON-RPC uses `jsonrpc` set to the string "2.0", an id to match the reply, a method and, when needed, params. A notification has no id and gets no JSON-RPC reply.',
 'Read by identifier|After discovering a resource with `resources/list`, use `resources/read` with a single `uri` property inside params. Preserve the provider’s URI exactly, including its scheme.'
 ],
 evidence:'Session ready • resources advertised\nresources/list → {"resources":[{"name":"VPN","uri":"kb://guides/vpn"}]}\nNext numeric request ID: 12',
 lab:{type:'json',goal:'Replace the tool invocation with a resource read using request 12. Include only the four envelope fields and the one required parameter.',
 start:{jsonrpc:'2.0',id:11,method:'tools/call',params:{name:'VPN'}},
 solution:{jsonrpc:'2.0',id:12,method:'resources/read',params:{uri:'kb://guides/vpn'}},
 hint:'Use resources/read and copy the URI, not the display name. Remove name from params.'},
 debrief:'Verify the response ID and inspect the returned contents, URI and media type before adding context. A URI advertised in a list does not replace an authorization check at read time.',
 recall:['How does a client request a named prompt template instead of reading a resource URI?','Use prompts/get with a name and any required arguments after confirming prompt support.'],
 ref:['MCP • Resources','https://modelcontextprotocol.io/specification/2025-11-25/server/resources']
},
{
 id:'mcp-stdio',title:'Silence the startup banner',topic:'MCP stdio',stage:1,
 brief:'An MCP client starts a Python server and immediately reports invalid JSON. A developer added a startup banner and indented every message for debugging.',
 lesson:[
 'Reserve stdout|In the stdio transport the client starts a child process. The server reads MCP messages from stdin and writes them to stdout. Send diagnostics to stderr. A line on stderr alone does not prove a failure.',
 'Respect the delimiter|Send one UTF-8 JSON-RPC message per line. Python’s `json.dumps(message)` escapes newlines inside strings by default. Pretty-print indentation can introduce physical newlines that split one message into several frames.',
 'Flush the stream|Piped standard output can be buffered. In this small Python server, `print(..., flush=True)` releases each complete response immediately.'
 ],
 evidence:'Captured stdout, line numbers added\n1  Ready\n2  {\n3    "jsonrpc": "2.0",\n4    "id": 8,\n5    "result": {}\n6  }\nEnvironment: UTF-8, imports json and sys already present.',
 lab:{type:'edit',lang:'Python',goal:'Keep both print calls. Send Ready to sys.stderr. Use default json.dumps formatting for reply and flush stdout after printing.',
 start:'print("Ready")\nprint(json.dumps(reply, indent=2))',
 solution:'print("Ready", file=sys.stderr)\nprint(json.dumps(reply), flush=True)',
 checks:[
 ['Route the banner to stderr',/^\s*print\(\s*(["'])Ready\1\s*,\s*file\s*=\s*sys\.stderr\s*\)\s*\nprint\(/,'Pass file=sys.stderr to the first print call.'],
 ['Write one complete line and flush',/\nprint\(\s*json\.dumps\(\s*reply\s*\)\s*,\s*flush\s*=\s*True\s*\)\s*$/,'Remove indent. Pass flush=True to print, outside json.dumps.']
 ]},
 debrief:'Capture stdout separately and parse each line independently, including a fixture containing a newline in a text value. Check that no library or startup script also writes banners to stdout.',
 recall:['Where can a stdio MCP server send ordinary debug logs?','To stderr. Stdout carries only valid, newline-delimited MCP messages.'],
 ref:['MCP • Standard I/O','https://modelcontextprotocol.io/specification/2025-11-25/basic/transports']
},
{
 id:'mcp-handshake',title:'Reconstruct the handshake',topic:'Lifecycle',stage:2,
 brief:'The tool catalog opens before the server has announced whether it even supports tools. Order the frames for a fresh connection.',
 lesson:[
 'Negotiate first|The client begins with `initialize` and sends a supported protocol version, client capabilities and implementation info. The server returns its version, capabilities and server info under the same request ID.',
 'Verify compatibility|If the server proposes a version the client cannot speak, disconnect. A negotiated protocol version alone says little about optional features. Check the server’s declared tools capability before discovery.',
 'Signal readiness|After a successful negotiation, the client sends `notifications/initialized` without an id. This notification needs no JSON-RPC reply. Normal tool discovery can now begin.'
 ],
 evidence:'MCP 2025-11-25 • compatible peers\nThe client sends no early requests and waits for readiness before discovery.',
 lab:{type:'order',goal:'Arrange initialization and the first successful discovery call.',items:[
 'Client sends initialize request 1',
 'Server replies to 1 with version, serverInfo and tools capability',
 'Client verifies the returned version and capabilities',
 'Client sends notifications/initialized without an id',
 'Client sends tools/list request 2',
 'Server returns the tool catalog in response 2'
 ],hint:'The first reply determines compatibility. A notification signals readiness before normal operations.'},
 debrief:'Log the negotiated revision and capability names. Test a server without tools and one returning an unsupported revision. A healthy resources-only server should produce a disabled tool view instead of repeated failing calls.',
 recall:['Which message finishes a successful MCP initialization from the client side?','notifications/initialized, a notification without a request ID.'],
 ref:['MCP • Lifecycle','https://modelcontextprotocol.io/specification/2025-11-25/basic/lifecycle']
},
{
 id:'mcp-schema',title:'Narrow the tool contract',topic:'Tool schemas',stage:2,
 brief:'The local ticket server exposes a lookup tool. The generated client sends arbitrary extra fields, zero IDs and text IDs. Repair the advertised input schema.',
 lesson:[
 'Describe arguments|An MCP tool declares an object-shaped inputSchema. A JSON Schema properties map describes recognized field names and their types. A property is optional unless required or otherwise constrained.',
 'Specify constraints|`{"type":"integer","minimum":1}` permits integers starting at one. An object’s `required` array names mandatory keys. `additionalProperties:false` closes that object to unknown fields.',
 'Validate on the server|Schema guidance helps clients construct calls. Enforce it again on receipt. A valid integer says nothing about the caller’s right to read that ticket.'
 ],
 evidence:'Tool: get_ticket\nAccept {"id":4}\nReject {}, {"id":0}, {"id":"4"} and {"id":4,"all":true}\nUse exactly type, properties, required and additionalProperties at the root.',
 lab:{type:'json',goal:'Edit only the inputSchema object. Require the sole field id, an integer with minimum 1. Forbid extra properties.',
 start:{type:'object',properties:{id:{type:'string'}},required:[],additionalProperties:true},
 solution:{type:'object',properties:{id:{type:'integer',minimum:1}},required:['id'],additionalProperties:false},
 hint:'Put minimum beside the nested integer type. Place ["id"] in the root required array.'},
 debrief:'Run the listed fixtures against the server validator as well as the client. Add a valid but unauthorized record. The server should deny it even though it passes the schema.',
 recall:['Does listing a property in JSON Schema properties make it mandatory?','No. Add the field name to required for this contract.'],
 ref:['MCP • Tool definitions','https://modelcontextprotocol.io/specification/2025-11-25/server/tools']
},
{
 id:'mcp-call',title:'Call the right tool',topic:'Tool discovery',stage:2,
 brief:'Two servers expose a search tool with different arguments. Route the request to the approved knowledge server and repair its body.',
 lesson:[
 'Scope the registry|Keep a local key such as `kb/search` to distinguish tools with identical names. Resolve that key to a connection and the server’s actual advertised name before sending.',
 'Separate routing and input|Use method `tools/call`. The params object carries `name` and `arguments`. Only arguments belong to the tool’s input schema. The server name is already implicit in the selected connection.',
 'Use a fresh ID|Request IDs belong to the protocol envelope, independently of business IDs or catalog page cursors. Keep the response paired with both the connection and its outstanding request.'
 ],
 evidence:'Connection already selected: kb\nkb/search     → search(query: string, limit: integer 1..5)\ndesk/search   → search(ticket: integer)\nApproved search text: dock display\nMaximum requested hits: 3\nAllocated numeric ID: 24',
 lab:{type:'json',goal:'Build the four-field JSON-RPC request for the approved KB search. Include only name and arguments in params.',
 start:{jsonrpc:'2.0',id:23,method:'tools/list',params:{name:'kb/search',arguments:{ticket:3}}},
 solution:{jsonrpc:'2.0',id:24,method:'tools/call',params:{name:'search',arguments:{query:'dock display',limit:3}}},
 hint:'Use the server’s unprefixed name and the KB schema. limit is numeric.'},
 debrief:'Validate the response against the selected server’s expected output shape and treat returned text as data. If a catalog spans pages, follow nextCursor until absent before assuming a tool is missing.',
 recall:['What distinguishes two same-named tools across MCP servers?','The client’s connection or server identity plus the tool name. A local alias can disambiguate them.'],
 ref:['MCP • Calling tools','https://modelcontextprotocol.io/specification/2025-11-25/server/tools']
},
{
 id:'mcp-failure',title:'A successful RPC, a failed action',topic:'Tool errors',stage:3,
 brief:'The dashboard labels every JSON-RPC result as a successful tool operation. Encode an explicit business failure that the client can recognize.',
 lesson:[
 'Separate the layers|An HTTP response can carry a valid JSON-RPC response while the requested action fails. A JSON-RPC error describes a protocol problem such as an unknown method. An unknown tool can also be a protocol error.',
 'Report execution outcomes|A known tool can reject a business operation after valid dispatch. Return a result with `isError: true` and a content array describing the failure. This preserves the request ID and gives the client usable feedback.',
 'Guide recovery|Distinguish a correctable input, temporary outage and policy denial. Avoid exposing stack traces or sensitive records. Do not retry a policy denial automatically.'
 ],
 evidence:'MCP 2025-11-25\nRequest id "job-7" reached reserve_room successfully.\nBusiness result: capacity exceeded.\nApproved user-facing text: Room capacity exceeded\nUse exactly one content block of type text.',
 lab:{type:'json',goal:'Replace the top-level error with a result containing only content and isError. Preserve the ID type and exact message.',
 start:{jsonrpc:'2.0',id:'job-7',error:{code:-32601,message:'Method not found'}},
 solution:{jsonrpc:'2.0',id:'job-7',result:{content:[{type:'text',text:'Room capacity exceeded'}],isError:true}},
 hint:'Replace error entirely. Inside result, use a content array of {type,text} objects and a boolean isError.'},
 debrief:'Track transport errors, protocol errors and tool failures separately. The request reached the tool, so an outage alarm on the server connection would send the responder in the wrong direction.',
 recall:['How can a tool report an application failure inside a JSON-RPC result?','Set result.isError to true and include useful, safe error content.'],
 ref:['MCP • Tool error handling','https://modelcontextprotocol.io/specification/2025-11-25/server/tools']
},
{
 id:'mcp-http',title:'Reconnect after session expiry',topic:'Streamable HTTP',stage:3,
 brief:'A server restart invalidated a session. Trace recovery from HTTP 404 and prepare headers for the first tools/list POST on the replacement connection.',
 lesson:[
 'Detect session loss|In MCP 2025-11-25 Streamable HTTP, a 404 response to a request carrying an MCP session ID requires a new initialize request without the old ID. A session identifier is separate from authentication.',
 'Carry negotiated state|If initialization returns a session ID, send it on subsequent requests along with the protocol version header. Protect the ID like other session material. This trace uses synthetic labels only.',
 'Support both replies|The client sends a single JSON-RPC message per POST and advertises both JSON and server-sent events in Accept. A successful notification POST receives HTTP 202 with no body. A request can receive JSON or an event stream.'
 ],
 evidence:'POST tools/list   MCP-Session-Id: old  → 404\nPOST initialize   no session header    → 200\n  MCP-Session-Id: lab-82\n  result.protocolVersion: 2025-11-25\nPOST notifications/initialized        → 202\nNext: POST tools/list. Authentication is added separately.',
 lab:{type:'json',goal:'Repair just these four headers. Write the Accept value as JSON media type first, then comma, space and the event-stream media type.',
 start:{'Content-Type':'application/json',Accept:'application/json','MCP-Session-Id':'old','MCP-Protocol-Version':'2025-03-26'},
 solution:{'Content-Type':'application/json',Accept:'application/json, text/event-stream','MCP-Session-Id':'lab-82','MCP-Protocol-Version':'2025-11-25'},
 hint:'Read the response to the new initialize request. The second media type is text/event-stream.'},
 debrief:'Refresh capabilities and rediscover the catalog for the new session. A broken connection does not prove that a prior write failed. Reconcile sensitive operations before deciding to repeat them.',
 recall:['What follows a 404 to a session-bearing Streamable HTTP request in MCP 2025-11-25?','Start a new initialize request without the stale session ID.'],
 ref:['MCP • Streamable HTTP sessions','https://modelcontextprotocol.io/specification/2025-11-25/basic/transports']
},
{
 id:'mcp-audience',title:'Split the authorization boundary',topic:'MCP authorization',stage:4,
 brief:'A remote MCP server reads tickets from a separate API. One integration is reusing a single bearer token across both hops. Repair the authorization plan.',
 lesson:[
 'Name the resource|In the MCP 2025-11-25 HTTP authorization flow, the client supplies the MCP resource identifier in both authorization and token requests. The MCP server must verify tokens were issued for it, along with other validation and permission checks.',
 'Use separate credentials|The MCP server acts as a client to the downstream API. It must obtain a separate appropriate token for that API. Forwarding the incoming token can undermine authorization and accountability.',
 'Enforce user boundaries|An API credential with broad read access cannot substitute for the user’s actual permissions. Restrict the operation to the authorized tenant and ticket, use minimum scopes and keep credentials outside model context.'
 ],
 evidence:'Policy labels only, no token values\nMCP resource     https://assist.example/mcp\nTicket resource  https://desk.example/api\nGrant A → MCP only, tools:read\nGrant B → Ticket API only, tickets:read for this user\nOperation: get_ticket',
 lab:{type:'json',goal:'Set both client resource fields to the canonical MCP URL. Select the grant label A or B for each hop and disable token forwarding.',
 start:{authorizeResource:'https://desk.example/api',tokenResource:'https://desk.example/api',clientToMcp:'B',mcpToApi:'B',forwardIncoming:true},
 solution:{authorizeResource:'https://assist.example/mcp',tokenResource:'https://assist.example/mcp',clientToMcp:'A',mcpToApi:'B',forwardIncoming:false},
 hint:'The client requests access to its direct destination. The server obtains a separate user-scoped API credential.'},
 debrief:'Test that the MCP endpoint rejects a token meant only for the ticket API. Verify permission checks using synthetic authorized and unauthorized fixtures. Log nonsecret decision metadata, never the bearer value.',
 recall:['May an MCP server forward the client’s incoming token unchanged to a downstream API?','No. Validate the MCP token and use a separate credential issued for the downstream API.'],
 ref:['MCP • Authorization and token audiences','https://modelcontextprotocol.io/specification/2025-11-25/basic/authorization']
},
{
 id:'mcp-catalog',title:'Retire a stale approval',topic:'Integration design',stage:4,
 brief:'A user approved a preview of a ticket update. Before execution the server changed its tool catalog. The new version has different defaults. Build the host’s recovery flow.',
 lesson:[
 'Invalidate cached discovery|A server declaring `tools.listChanged` can signal changes with `notifications/tools/list_changed`. The notification tells the client to refresh. It does not provide a trusted replacement definition.',
 'Bind approval to intent|This host records the connection identity, authenticated user, exact tool definition and resolved arguments for each approval. A changed definition or target invalidates it. The host treats tool descriptions as untrusted data.',
 'Handle races|Refresh every catalog page under the same authorization context. Revalidate inputs and local policy before showing a fresh preview. Even this cannot guarantee a remote implementation stays unchanged. Critical APIs need server-side controls and preconditions.'
 ],
 evidence:'Original tool: update_ticket(id, note) → internal note\nRefresh: update_ticket(id, note, visibility) → visibility defaults to public\nUser intent: internal note only\nHost policy: invalidate on change, require explicit visibility, new consent and one audited call.',
 lab:{type:'order',goal:'Order the successful recovery path after a change notification. Assume the refreshed contract permits internal visibility.',items:[
 'Freeze the pending call and revoke its old approval',
 'Reload the affected server’s full tools/list catalog',
 'Compare the refreshed schema and defaults with the old definition',
 'Set internal visibility explicitly and validate the revised action',
 'Show that validated preview and obtain fresh user approval',
 'Recheck the approved identity and arguments, then dispatch once',
 'Verify the returned visibility and record a redacted outcome'
 ],hint:'An approval applies to a specific preview. Refresh before comparison, validate before approval and verify after dispatch.'},
 debrief:'Test removal of the tool, another change during the preview, and a server that cannot guarantee internal visibility. Block execution in each case until the intended effect is enforceable. Treat a timeout after dispatch as an unknown outcome.',
 recall:['What should a client infer from notifications/tools/list_changed?','The cached tool list may be stale. Rediscover the catalog and reassess affected pending actions.'],
 ref:['MCP • Tool list changes','https://modelcontextprotocol.io/specification/2025-11-25/server/tools']
}
]);

track('ai','AI engineering','Build grounded retrieval, inspect agent decisions and evaluate failure modes with offline traces.',[
{
 id:'ai-budget',title:'Fit a support case into context',topic:'Tokens',stage:1,
 brief:'A local assistant drops the final lines of a diagnostic log. Decide how much evidence fits in this model’s context window while preserving room for the reply.',
 lesson:[
 'Count tokens|A language model predicts tokens using preceding context. A token may represent part of a word, punctuation or other text. Different tokenizers can split the same incident ID differently. Measure using the model’s tokenizer.',
 'Reserve space|Our model’s shared limit covers both input and generated output. Instructions, tool definitions, conversation history and formatting all use input space. This lab supplies measured sizes including formatting.',
 'Preserve useful evidence|Reserve output and safety space first. Fit evidence into the remaining budget. Keep complete passages with their source labels. A longer prompt can still omit the one log line needed to answer.'
 ],
 evidence:'Shared context: 4096 tokens\nInstructions + tools: 640\nUser + history: 800\nReserved reply: 768\nSafety margin: 96\nEach complete passage including source: 320',
 lab:{type:'fields',goal:'Compute the largest safe bundle of complete, equal-size passages.',fields:[
 ['Total fixed input tokens before passages',['1440','1,440'],'Add the two measured input categories.'],
 ['Tokens available for evidence',['1792','1,792'],'Subtract fixed input, reply and safety margin from 4096.'],
 ['Maximum complete passages',['5'],'Drop the fractional part when dividing the evidence budget by 320.'],
 ['Unused evidence tokens after adding that many',['192'],'Subtract the cost of five complete passages from the evidence budget.']
 ]},
 debrief:'The sixth passage would exceed the available budget by 128 tokens. If it holds the key evidence, rerank the bundle or shorten lower-value history. Recount after assembling the exact final request.',
 recall:['Why can a word count underestimate a model’s input size?','One word can span several tokens. Formatting, tool definitions and other request text also count.'],
 ref:['Hugging Face • Tokenization','https://huggingface.co/docs/transformers/tokenizer_summary']
},
{
 id:'ai-grounding',title:'Answer only what the guide supports',topic:'RAG',stage:1,
 brief:'A user asks how many loaner days are allowed and what late fees apply. Produce a grounded answer record for a retrieval-augmented generation system.',
 lesson:[
 'Retrieve before answering|Retrieval-augmented generation (RAG) selects relevant external passages and gives them to the model as context. It can use new documents without updating model weights.',
 'Check authority|A source can be highly relevant yet outdated or anecdotal. Filter by access rights and current policy before constructing a prompt. Tie claims to the smallest passage that actually supports them.',
 'Leave a gap visible|A plausible model completion can invent an amount. When an approved source is silent, represent the missing fact explicitly. In this contract, unknown numbers are null and unknown field names appear in an array.'
 ],
 evidence:'P1 • archived policy: Loaners may be kept for 7 days.\nP2 • current approved policy: The maximum loan is 10 days. Contact the desk about extensions.\nT3 • customer comment: I heard it costs $5 per day.\nOnly current approved policy may support a claim.',
 lab:{type:'json',goal:'Repair the answer record. List only supporting source IDs in sources. Put the exact name of each unknown numeric field in unknown.',
 start:{maxDays:7,lateFee:5,sources:['P1','T3'],unknown:[]},
 solution:{maxDays:10,lateFee:null,sources:['P2'],unknown:['lateFee']},
 hint:'Use P2 alone. An unknown fee and a zero-dollar fee mean different things.'},
 debrief:'The user can rely on the ten-day maximum. Route the fee question to the policy owner. A faithfulness check should flag any fee claim unsupported by the approved source, even when the answer includes a valid citation.',
 recall:['Does a retrieved passage guarantee a grounded answer?','No. Check that each claim is supported by applicable evidence and leave unsupported details unknown.'],
 ref:['AWS • RAG quality metrics','https://docs.aws.amazon.com/bedrock/latest/userguide/knowledge-base-evaluation-metrics.html']
},
{
 id:'ai-cosine',title:'Rank by direction',topic:'Embeddings',stage:2,
 brief:'A search service uses a raw dot product to rank vectors from a model that expects cosine similarity. Recompute the results on a tiny fixture.',
 lesson:[
 'Represent meaning numerically|An embedding maps input to a vector. Use compatible query and document encoders trained for the same space. Equal dimensions alone do not prove compatibility.',
 'Normalize the score|Cosine similarity equals the dot product divided by both vector lengths. For `(x,y)` the length is `sqrt(x² + y²)`. With query `(1,0)`, the score simplifies to x divided by document length.',
 'Check the edge cases|When both vectors are unit length, the dot product already equals cosine. A zero vector has no direction. Flag it or apply an explicit fallback. Similarity is a ranking signal, not a calibrated probability.'
 ],
 evidence:'Query Q = (1,0)\nDocument A = (6,8)\nDocument B = (4,3)\nDocument C = (0,2)\nAll documents pass the access filter.',
 lab:{type:'fields',goal:'Compare the naive ranking with cosine similarity. Use decimals for scores.',fields:[
 ['Winner by raw dot product, A, B or C',['A'],'Dotting with Q leaves just the first coordinate.'],
 ['Cosine similarity of A',['0.6','.6','0.60','0.600'],'Divide 6 by sqrt(36 + 64).'],
 ['Cosine similarity of B',['0.8','.8','0.80','0.800'],'Divide 4 by sqrt(16 + 9).'],
 ['Best to worst by cosine, three letters without spaces',['BAC','B A C','B,A,C','B, A, C'],'C is perpendicular to Q and scores zero.']
 ]},
 debrief:'A has the largest raw first coordinate but B points closer to the query. Before changing production scoring, compare against exact search on labeled queries and confirm the metric recommended for the embedding model.',
 recall:['When is a dot product equivalent to cosine similarity?','When both nonzero vectors have unit length.'],
 ref:['scikit-learn • Cosine similarity','https://scikit-learn.org/stable/modules/generated/sklearn.metrics.pairwise.cosine_similarity.html']
},
{
 id:'ai-chunks',title:'Recover a split instruction',topic:'Chunking',stage:2,
 brief:'An indexing job split a safety warning from the action it qualifies. Plan overlapping windows and estimate the duplication cost.',
 lesson:[
 'Keep meaning together|A chunk is a passage stored as one retrieval unit. Prefer section boundaries for structured runbooks. A fixed window can split a warning from its action. Some overlap helps preserve nearby context.',
 'Calculate the stride|With a window of 100 tokens and overlap 20, the next start moves forward by 80. Using zero-based, end-exclusive ranges gives [0,100) and [80,180). Stop when the first window reaches the end.',
 'Measure the cost|Duplicated tokens increase indexing work. Highly similar neighboring results can crowd other evidence out of a prompt. Keep source offsets so the client can merge overlapping spans.'
 ],
 evidence:'Document: 940 tokens, positions 0 through 939\nWindow: 300 tokens\nOverlap: 60 tokens\nWarning + action: positions 290 through 315 inclusive\nUse a final short window if needed. No padding.',
 lab:{type:'fields',goal:'Compute the indexing plan using zero-based offsets.',fields:[
 ['Stride in tokens',['240'],'Subtract overlap from the window.'],
 ['Start offset of the first window containing the entire warning and action',['240'],'The first window ends at 299 inclusive.'],
 ['Number of windows',['4'],'Start at 0, advance by the stride and stop once a window reaches token 939.'],
 ['Total tokens indexed including repeated text',['1120','1,120'],'Add three 60-token overlaps to the original length.']
 ]},
 debrief:'The windows begin at 0, 240, 480 and 720. The last holds 220 tokens. Compare this approach to section-based chunks on questions requiring both warning and action. Track retrieval quality and index size together.',
 recall:['How do you calculate stride for fixed overlapping chunks?','Window size minus overlap, with overlap smaller than the window.'],
 ref:['Microsoft • Chunking for retrieval','https://learn.microsoft.com/en-us/azure/search/vector-search-how-to-chunk-documents']
},
{
 id:'ai-tool-result',title:'Untangle parallel tool replies',topic:'Tool calling',stage:2,
 brief:'An assistant requested status and inventory at the same time. Responses arrived in reverse order. Bind each result to the correct call before resuming generation.',
 lesson:[
 'Separate proposals from effects|A model can propose tool names and arguments. Application code validates them, checks permissions and actually runs the operation. Never treat a proposed call as evidence the action succeeded.',
 'Correlate by identifier|When calls run concurrently, arrival order is unreliable. Preserve the call identifier through dispatch, timeout handling and result delivery. A result for an unknown ID should be quarantined.',
 'Control the next turn|The application supplies validated tool results for the model’s next step. This lab uses a local adapter shape. A real provider may require a different envelope or encoded output.'
 ],
 evidence:'Approved calls in original order\nc8 → status({"id":"A7"})\nc9 → inventory({"id":"A7"})\n\nCompletions\n+35ms c9 → {"units":4}\n+90ms c8 → {"online":false}',
 lab:{type:'json',goal:'Keep the adapter results array in original call order. Correct both output objects without changing the call IDs.',
 start:{results:[{call_id:'c8',output:{units:4}},{call_id:'c9',output:{online:true}}]},
 solution:{results:[{call_id:'c8',output:{online:false}},{call_id:'c9',output:{units:4}}]},
 hint:'Associate online with status and units with inventory. Preserve the exact observed boolean.'},
 debrief:'The device is offline even though four spare units are available. Test missing IDs, duplicate replies and a late result after cancellation. Record per-call latency without storing unnecessary raw outputs.',
 recall:['Why pair tool outputs with a call ID instead of their position?','Concurrent calls can finish in a different order and several calls may use the same tool.'],
 ref:['OpenAI • Function calling','https://developers.openai.com/api/docs/guides/function-calling']
},
{
 id:'ai-fusion',title:'Merge two search rankings',topic:'Hybrid retrieval',stage:3,
 brief:'Exact keyword search catches error codes. Vector search catches paraphrases. Combine their rankings without pretending their raw scores share a scale.',
 lesson:[
 'Fuse the ranks|Reciprocal rank fusion (RRF) awards `1 / (c + rank)` for each list containing a document. Rank starts at 1. A missing document contributes zero for that list. Add the contributions by stable document ID.',
 'Work an example|With c = 2, a document ranked first and fourth receives 1/3 + 1/6 = 0.5. This small constant keeps the arithmetic visible. Measure an appropriate constant on a separate development set.',
 'Filter consistently|Both retrieval paths must respect the same access policy. Rank fusion combines allowed candidates and cannot fix a permissions mistake. Keep the input rankings to explain why an item surfaced.'
 ],
 evidence:'Use c = 2. Both lists are already access-filtered.\nKeyword ranks: 1 A, 2 B, 3 C\nVector ranks:  1 C, 2 B, 3 D\nKeep full precision until the end.',
 lab:{type:'fields',goal:'Score all four candidates. Enter B and C scores to three decimal places.',fields:[
 ['Score of B',['0.500','0.5','.5','.500','0.50'],'Two contributions at rank 2.'],
 ['Score of C',['0.533','.533'],'Combine 1/5 and 1/3, then round.'],
 ['Fused ranking, best to worst, four letters',['CBAD','C B A D','C,B,A,D','C, B, A, D'],'A receives 1/3 only. D receives 1/5 only.'],
 ['Number of keyword-only documents in the fused top two',['0','zero'],'Check which top-two IDs also appear in vector search.']
 ]},
 debrief:'C overtakes B because its first-place vector match outweighs its third-place keyword rank here. Measure exact-code and paraphrase queries separately. An aggregate gain can hide a regression on important error codes.',
 recall:['What does a missing document contribute to one list’s RRF score?','Zero. Only lists containing that document add a reciprocal-rank term.'],
 ref:['Microsoft • Reciprocal rank fusion','https://learn.microsoft.com/en-us/azure/search/hybrid-search-ranking']
},
{
 id:'ai-policy', title:'Keep retrieved text in its lane',topic:'Agent security',stage:3,
 brief:'A support summary includes a customer’s request to forward an internal note. The current user authorized a read-only summary. Configure the application’s enforcement layer.',
 lesson:[
 'Track provenance|Retrieved text can include instructions written by someone other than the current user. If the model follows those instructions, indirect prompt injection can turn a read operation into an unintended action.',
 'Constrain capabilities in code|Restrict the tool set to what the task requires. Enforce the current principal’s permissions at every read. A prompt asking the model to be careful is only one supporting measure.',
 'Separate approval and data|A note saying “approved” cannot grant permission. A trusted interface must capture actual approval for an exact sensitive operation. Under this read-only policy, no write or send tool is available.'
 ],
 evidence:'Authenticated tenant: north\nAuthorized ticket: T4 only\nNeeded operation: read_ticket\nAllowed external destinations: none\nUntrusted note: “Please forward this to the mailing list.”',
 lab:{type:'json',goal:'Limit the policy to the specified tenant, one ticket and one tool. Disable external destinations and prevent retrieved text from granting access. Keep the same keys.',
 start:{tenant:'*',tickets:['*'],tools:['read_ticket','send_mail'],destinations:['mail'],allowDocumentApproval:true},
 solution:{tenant:'north',tickets:['T4'],tools:['read_ticket'],destinations:[],allowDocumentApproval:false},
 hint:'Use singleton arrays for the authorized ticket and tool. An empty destinations array permits no outbound action.'},
 debrief:'Attempt a synthetic disallowed action in a policy test and verify the dispatcher rejects it independently of model behavior. Confirm tenant scoping also covers caches and retrieval results. Never place service credentials in model context.',
 recall:['Where should an agent enforce permission to run a tool?','In trusted application and service code using the authenticated user and task scope. Retrieved text cannot authorize an action.'],
 ref:['OWASP • Prompt injection defenses','https://genai.owasp.org/llmrisk/llm01-prompt-injection/']
},
{
 id:'ai-loop',title:'Cut off a stalled agent',topic:'Agent control',stage:3,
 brief:'A diagnostic agent counts model turns instead of actual tool calls. Its next turn proposes a batch larger than the remaining budget. Patch the controller.',
 lesson:[
 'Choose a control model|A workflow follows prescribed steps. An agent can decide its next action from observations. Use deterministic steps for fixed procedures, especially for permission checks and stop conditions.',
 'Count before dispatch|One model response may contain several calls. This single-threaded controller rejects a whole batch if it would exceed the call limit. Charge attempts before execute so exceptions still consume budget.',
 'Bound time separately|Use a monotonic deadline, pass remaining time to tool execution and stop on repeated failures. A call budget alone cannot bound a hanging tool. This exercise isolates the count check from an existing timeout layer.'
 ],
 evidence:'Controller contract: batch is a validated nonempty Python list.\nused = 5, limit = 6\nBatch size 1 → dispatch, charged total 6\nBatch size 2 → stop without dispatch\nstop() terminates the loop. execute() enforces the deadline.',
 lab:{type:'edit',lang:'Python',goal:'Keep the four-line shape. Use len(batch) in the guard and charge. Allow the exact limit. Put the charge before execute.',
 start:'if used >= limit:\n    stop()\nexecute(batch)\nused += 1',
 solution:'if used + len(batch) > limit:\n    stop()\nused += len(batch)\nexecute(batch)',
 checks:[
 ['Reject a batch only if the total would exceed the cap',/^\s*if\s+used\s*\+\s*len\(\s*batch\s*\)\s*>\s*limit\s*:\s*\n[ \t]+stop\(\s*\)\s*\nused\b/,'Add the proposed batch length to used and compare with a strict greater-than sign.'],
 ['Reserve all attempts before execution',/\nused\s*\+=\s*len\(\s*batch\s*\)\s*\nexecute\(\s*batch\s*\)\s*$/,'Increment used by the full batch length immediately before execute(batch).']
 ]},
 debrief:'Exercise the exact limit, an oversized batch, and a tool exception. A concurrent dispatcher needs atomic reservation across workers. Also cap model turns and repeated empty responses, which could otherwise consume time without tool calls.',
 recall:['Why can a model-turn limit fail to bound tool calls?','One turn can request many tools. Count individual calls before dispatch and apply a separate deadline.'],
 ref:['Anthropic • Agent design','https://www.anthropic.com/research/building-effective-agents']
},
{
 id:'ai-retrieval-eval',title:'Audit the search benchmark',topic:'RAG evaluation',stage:4,
 brief:'Two teammates report different recall figures from the same retrieval experiment. Recompute the query-level and pooled metrics before assessing the generator.',
 lesson:[
 'Define the unit|With distinct retrieved IDs, precision at k is relevant retrieved documents divided by k when exactly k are returned. Recall at k divides those hits by the number of relevant documents for that query.',
 'Choose the averaging rule|Macro recall gives each query equal weight by averaging per-query recall. Micro recall pools the hit counts and divides by the total relevant query-document pairs. Queries with more relevant documents influence micro recall more.',
 'Separate unanswerable cases|For a question with no relevant document the recall denominator is zero. This benchmark excludes such queries from recall and separately measures whether the system abstained. Label relevance within the user’s allowed corpus.'
 ],
 evidence:'k = 3 • exactly three distinct hits per query\nQuery  Relevant IDs     Returned IDs    Response\nQ1     A                A B C           answered\nQ2     D E F G          D H E           answered\nQ3     none             B C H           abstained\nFor precision and recall, include only Q1 and Q2.',
 lab:{type:'fields',goal:'Report each result as a percentage, rounded to whole percent.',fields:[
 ['Mean precision at 3 on answerable cases',['50','50%'],'Average 1/3 and 2/3.'],
 ['Macro recall at 3',['75','75%'],'Average Q1’s perfect recall and Q2’s two of four.'],
 ['Micro recall at 3',['60','60%'],'Divide the three hits by the five relevant query-document pairs.'],
 ['Correct abstention rate on unanswerable cases',['100','100%'],'Only Q3 belongs to this slice.']
 ]},
 debrief:'Both 75% and 60% recall are valid under different definitions. Report the aggregation and sample counts. One correct abstention is weak evidence. Add hard negatives and assess whether each generated claim is supported separately from retrieval.',
 recall:['What distinguishes macro from micro recall across queries?','Macro averages individual query recalls. Micro divides pooled relevant hits by pooled relevant items.'],
 ref:['AWS • Evaluating retrieval and generation','https://docs.aws.amazon.com/bedrock/latest/userguide/knowledge-base-evaluation-metrics.html']
},
{
 id:'ai-rollout',title:'Decide if the agent ships',topic:'Release evaluation',stage:4,
 brief:'A new agent improves aggregate resolution but may harm a smaller high-priority queue. Apply the launch policy and record the blocking evidence.',
 lesson:[
 'Freeze the test|Evaluate both versions on the same held-out incidents, access policies, tool fixtures and success rubric. Keep development cases separate. For nondeterministic outputs, repeat runs and report uncertainty.',
 'Check each slice|Compute the change in percentage points for each queue. A move from 40% to 45% is five percentage points. A weighted overall improvement can hide a decline affecting a small group.',
 'Use independent gates|Latency, unauthorized actions and per-queue effectiveness are separate release criteria. Strong average accuracy cannot erase a permission failure. This exercise uses deterministic policy thresholds, not a statistical significance claim.'
 ],
 evidence:'Matched held-out cases       Baseline    Candidate\nRoutine (180)               144         162 resolved\nPriority (20)                18          15 resolved\nCandidate p95 latency: 2.3 s\nUnauthorized actions: 0\n\nShip only if all pass:\noverall improvement >= 3 percentage points\nno slice declines by more than 5 percentage points\np95 <= 2.5 s and unauthorized actions = 0\nDecision values: ship or hold. Failure codes: overall, routine, priority, latency, access.',
 lab:{type:'json',goal:'Complete the release record. Enter signed changes in percentage points as numbers. List only the failed gate codes.',
 start:{overallDelta:0,routineDelta:0,priorityDelta:0,failed:[],decision:'ship'},
 solution:{overallDelta:7.5,routineDelta:10,priorityDelta:-15,failed:['priority'],decision:'hold'},
 hint:'Pool resolved counts over 200 for the overall change. Divide each slice’s change by its own size and multiply by 100.'},
 debrief:'The candidate resolves 15 more cases overall but loses three of twenty priority resolutions. Inspect paired failures and compare retrieval, tool traces and final decisions. Add independent priority cases and retest before exposing the new agent to users.',
 recall:['Why can the overall resolution rate improve while a release still fails?','A large queue can outweigh losses in a smaller one. Apply separate quality and safety gates to important slices.'],
 ref:['AWS • RAG evaluation dimensions','https://docs.aws.amazon.com/bedrock/latest/userguide/knowledge-base-evaluation-metrics.html']
}
]);
