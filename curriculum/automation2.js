// Independent incident simulations. All service behavior and measurements are local fixtures.
casesFor('scripting', [
{
 id:'scripting-dispatch', title:'Three lines, two parcels', topic:'Python CSV', stage:1,
 brief:'A dispatch import loses the first column on one laptop and counts an extra parcel on another. Preserve the address exactly.',
 lesson:'A UTF-8 signature can become an invisible character at the start of a header. A CSV reader tracks quotes across physical lines. Opening with newline="" lets that reader handle the line endings.',
 inspect:[['Bytes','EF BB BF 69 64 2C 61 64 64 72\nSome exports start at 69 instead.'],['Preview','id,addr\nA,"Shop 6,\nWest"\nB,Depot'],['Trace','KeyError: id\nobserved keys = ["\\ufeffid", "addr"]\nCurrent loop splits each line on commas.']],
 fix:[
  ['Input encoding','utf-8-sig',['utf-8','The signature still prefixes id.'],['utf-16','These bytes encode single-byte ASCII letters after a UTF-8 signature.']],
  ['Reader','csv.DictReader over the open stream',['csv.DictReader per line','Each line starts a new header and loses quote state.'],['Split on the first comma per line','West becomes a separate parcel.']]
 ],
 verify:['Read both variants and compare two IDs and the embedded newline','Count newline bytes','Check B in the unsigned export'],
 debrief:'The signature-aware decoder consumes the optional prefix. One parser over the entire stream keeps the comma and line break inside A.',
 recall:['Why can a CSV record span several lines?','A quoted field can contain line breaks. Keep parser state across physical lines.'],
 ref:['Python • CSV readers','https://docs.python.org/3/library/csv.html']
},
{
 id:'scripting-singleton', title:'Only the small branches fail', topic:'PowerShell 7', stage:1,
 brief:'A branch export works for two printers. Repair the zero and one printer cases without changing the receiving app.',
 lesson:'A PowerShell pipeline can emit zero, one or many objects. The array subexpression @() collects all of them. Passing an array as a parameter keeps the collection together, while piping it usually enumerates the members.',
 inspect:[['Contract','Body must be a JSON array of printer objects.\nNo matches means [].'],['Exporter','$rows = Find-Printer\n$rows | ConvertTo-Json'],['Sample','East: [{"id":4},{"id":7}]\nWest: {"id":9}\nNorth: no text']],
 fix:[
  ['Collect','$rows = @(Find-Printer)',['$rows = (Find-Printer)','Parentheses alone still allow a scalar result.'],['$rows = @(Find-Printer | Select-Object -First 1)','East loses a printer.']],
  ['Serialize','ConvertTo-Json -InputObject $rows',['$rows | ConvertTo-Json','A single item becomes one object again.'],['ConvertTo-Json -InputObject $rows -AsArray','Wrapping an existing array adds another level.']]
 ],
 verify:['Parse all three bodies and check array lengths and member IDs','Check the first character at East','Compare formatted console output'],
 debrief:'This contract includes an empty collection. Capture results before serialization so every branch sends exactly one array value.',
 recall:['How can a PowerShell function call always yield an array at assignment?','Collect its output in @() and pass that collection intact.'],
 ref:['Microsoft • ConvertTo-Json','https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/convertto-json']
},
{
 id:'scripting-labels', title:'Preserve the shelf labels', topic:'Bash read', stage:1,
 brief:'The Mac and Linux label previews strip indentation and backslashes. Fix the line reader without changing splitting in other parts of the script.',
 lesson:'Bash read uses IFS for field boundaries. Leading and trailing IFS whitespace can disappear even with one named variable. Backslash processing is a separate part of reading.',
 inspect:[['Input','LF-terminated text. Brackets mark boundaries only.\n[  C:\\lab  ]\n[Plain]'],['Loop','while read label; do\n  printf "[%s]\\n" "$label"\ndone < labels.txt'],['Output','[C:lab]\n[Plain]\nLater step uses the default IFS.']],
 fix:[
  ['Field handling','IFS= before each read',['IFS=" " before each read','Spaces at the edges still count as separators.'],['Set IFS empty for the script','The later field parser loses its separators.']],
  ['Reader','read -r label',['read label','Backslash escapes the next character.'],['read -d "" label','The reader waits for a NUL delimiter, which the file lacks.']]
 ],
 verify:['Compare bracketed lines byte for byte and run the later parser','Count preview rows','Test Plain with the default reader'],
 debrief:'IFS= read -r label preserves the input between line endings and scopes the IFS change to read. Keep the quoted expansion on output.',
 recall:['In Bash read, which option preserves literal backslashes?','-r. An empty IFS separately preserves edge whitespace.'],
 ref:['GNU Bash • read','https://www.gnu.org/software/bash/manual/html_node/Bash-Builtins.html']
},
{
 id:'scripting-archives', title:'Find the real archive stem', topic:'Python pathlib', stage:1,
 brief:'A restore preview proposes the wrong folder for dotted backup names. Accept only exact lowercase .tar.gz endings and preserve the parent folder.',
 lesson:'Path.suffix gives the final extension and Path.stem removes only that extension. A name may have several periods that belong to the asset. with_name changes the final path component.',
 inspect:[['Inventory','Path("east/db.v2.tar.gz")\nPath("west/db.tar.gz.old")'],['Current preview','east/db.v2.tar\nwest/db.tar.gz'],['Naming contract','Keep the version. Skip unrelated files.\nEach archive has a nonempty asset prefix.']],
 fix:[
  ['Filter','p.name.endswith(".tar.gz")',['p.suffix == ".tar.gz"','The last suffix is just .gz.'],['".tar.gz" in p.name','The .old copy passes.']],
  ['Folder','p.with_name(p.name[:-7])',['p.with_name(p.stem)','The proposed name ends in .tar.'],['p.with_name(p.name.split(".")[0])','db.v2 collides with db.v1.']]
 ],
 verify:['Preview v1, v2 and the old copy and compare relative paths','Check the number of periods','Confirm both parents exist'],
 debrief:'The exact filter makes removing seven characters predictable. For a more readable implementation, Python 3.9+ also offers str.removesuffix.',
 recall:['What does Path("db.v2.tar.gz").stem return?','db.v2.tar. Only the last suffix is removed.'],
 ref:['Python • Path components','https://docs.python.org/3/library/pathlib.html']
},
{
 id:'scripting-cli', title:'Reject a mixed run mode', topic:'Python argparse', stage:2,
 brief:'A scheduling template sometimes sends both run modes. A shortened flag also started working by accident. Implement the signed-off CLI behavior before opening the local database.',
 lesson:'An argparse option marked required must appear on every invocation. A required mutually exclusive group applies that rule across alternatives. Long-option prefix matching has a separate parser setting.',
 inspect:[['Approved examples','plan.py --preview → 0\nplan.py --apply → 0'],['Failure matrix','Neither mode, both modes or --app alone → usage error, exit 2'],['Code','p = ArgumentParser()\nfor flag in ("--apply","--preview"):\n    p.add_argument(flag, action="store_true")']],
 fix:[
  ['Register both flags on','p.add_mutually_exclusive_group(required=True)',['p.add_mutually_exclusive_group()','An empty invocation is still valid.'],['p with each flag required','Each approved invocation lacks the other flag.']],
  ['Parser option','allow_abbrev=False',['allow_abbrev=True','--app still expands to --apply.'],['add_help=False','Removing help leaves prefix matching intact.']]
 ],
 verify:['Run all five invocations against a database spy and compare exit codes','Run both approved modes only','Check --help for both flag names'],
 debrief:'A syntax error now ends processing before any database access. Rejecting abbreviations also keeps future options from changing the meaning of an old command.',
 recall:['Which argparse construct requires exactly one of two switches?','Add both switches to a mutually exclusive group with required=True.'],
 ref:['Python • Argument groups','https://docs.python.org/3/library/argparse.html#mutual-exclusion']
},
{
 id:'scripting-output', title:'Why is the count three?', topic:'PowerShell streams', stage:2,
 brief:'The monitoring module must return one structured record. Keep its optional progress message and its internal list of processed IDs.',
 lesson:'An ordinary PowerShell function emits every uncaptured success value. A later return exits the function but leaves prior output in the stream. Some .NET collection methods return a value of their own.',
 inspect:[['Function','"checking"\n$seen.Add($id)\nreturn [pscustomobject]@{Id=$id;Ok=$true}'],['Types','System.String\nSystem.Int32\nPSCustomObject'],['Module contract','$seen is an ArrayList. Add returns the inserted index.\nAdvanced function. Progress requested through -Verbose.']],
 fix:[
  ['Progress','Write-Verbose "checking"',['Write-Output "checking"','The text is still a success value.'],['return "checking"','The function exits before recording the ID.']],
  ['Bookkeeping','[void]$seen.Add($id)',['$seen.Add($id) | Write-Output','The index still reaches consumers.'],['$null = $seen.Contains($id)','The membership test never inserts the new ID.']]
 ],
 verify:['Capture success output with verbose on and off and inspect the list','Count all lines in an interactive session','Read only the last success object'],
 debrief:'The index is discarded while the mutation still occurs. Test with the actual stream routing used by the caller because merging diagnostics into success output can break the contract again.',
 recall:['Why can an explicit PowerShell return still yield extra objects?','Earlier uncaptured success values also flow to the caller.'],
 ref:['Microsoft • Function output','https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_return']
},
{
 id:'scripting-wrapper', title:'Forward an empty argument', topic:'Bash wrappers', stage:2,
 brief:'A launcher consumes a site name and must hand the remaining arguments to a local formatter. Preserve empty captions, spaces and the original order.',
 lesson:'Bash stores user arguments in positional parameters. shift removes entries from the front. Inside double quotes, $* joins entries with a separator while $@ preserves each as its own word.',
 inspect:[['Call','wrap east "Desk 4" "" final'],['Formatter trace','argc=1\narg1=<Desk 4  final>'],['Wrapper','site=$1\nshift\nformat "$*"\nSite is used separately in the log.']],
 fix:[
  ['After site=$1','shift',['shift 2','Desk 4 is a formatter field, not a launcher field.'],['Leave positions intact','east becomes the first caption.']],
  ['Delegate','format "$@"',['format "$*"','All fields become a single string.'],['format $@','Desk 4 splits and the empty field disappears.']]
 ],
 verify:['Log argument count and boundaries with three fields and with site alone','Join arguments and compare the resulting sentence','Check the site log'],
 debrief:'Keep the existing single shift. After that, quoted $@ expands to three arguments here and zero when only a site was passed.',
 recall:['What happens to an empty positional argument inside "$@"?','It stays a separate empty argument.'],
 ref:['GNU Bash • Special parameters','https://www.gnu.org/software/bash/manual/html_node/Special-Parameters.html']
},
{
 id:'scripting-offset', title:'The hour happened twice', topic:'Python datetime', stage:2,
 brief:'A call center measures a negative wait during the autumn clock change. Compute elapsed minutes from ISO timestamps. Route incomplete time records to review.',
 lesson:'An offset describes how a wall time relates to UTC. Converting each instant to UTC preserves the event while changing the displayed clock. Replacing the zone label leaves the displayed clock unchanged.',
 inspect:[['Call C8','queued  2025-11-02T01:50:00-04:00\nreplied 2025-11-02T01:10:00-05:00'],['Call C9','queued  2025-11-02T01:50:00\nreplied 2025-11-02T02:01:00-05:00'],['Current code','Reads the first 19 characters.\nC8 = -40 min. Runner zone varies by branch.']],
 fix:[
  ['Parse full timestamps','Require offsets then use astimezone(timezone.utc)',['Use replace(tzinfo=timezone.utc)','Relabeling both times still gives −40.'],['Assume the runner zone for missing offsets','C9 changes across machines and its repeated hour is ambiguous.']],
  ['Expected report','C8 20 min, C9 review',['C8 40 min, C9 review','Absolute clock difference ignores the changed offset.'],['C8 20 min, C9 11 min','C9 could also have waited 71 minutes.']]
 ],
 verify:['Replay on two host zones and assert minutes and review IDs','Confirm no wait is negative','Compare wall times in source order'],
 debrief:'C8 runs from 05:50 to 06:10 UTC. C9 needs an offset from the source before it can enter a response-time report.',
 recall:['How does astimezone differ from replacing tzinfo?','It converts the displayed clock to preserve the instant. Replacing the label can change the instant.'],
 ref:['Python • Time zone conversion','https://docs.python.org/3/library/datetime.html#datetime.datetime.astimezone']
},
{
 id:'scripting-nomatch', title:'A quiet day pages the team', topic:'GNU grep', stage:2,
 brief:'A Bash summary counts exact FAIL records with GNU grep -c. An unreadable input must fail the job, but a readable empty log should produce a normal zero.',
 lesson:'GNU grep uses exit status 0 for a match, 1 when no line matched and 2 on error in this mode. Bash $? reflects the last command, including a successful print. This script has errexit off.',
 inspect:[['Current script','count=$(grep -cx FAIL "$file")\nprintf "scan complete\\n"\nrc=$?'],['Dry run','quiet.log    output=0  grep_rc=1\nmissing.log  output="" grep_rc=2'],['Policy','Emit a count only for a complete scan.\nSend input failures to stderr with nonzero exit.']],
 fix:[
  ['Capture status','rc=$? immediately after assignment',['rc=$? after printf','The diagnostic succeeds even on a missing file.'],['Use assignment || true then save $?','Both failure paths now look successful.']],
  ['Branch','0 or 1 publish count, 2 fail',['Only 0 publishes','A quiet day still pages the team.'],['Map every nonzero status to zero matches','A missing file looks healthy.']]
 ],
 verify:['Check counts, stderr and exit codes for hits, no hits and a missing file','Compare two readable logs with hits','Inspect the final status message'],
 debrief:'The assignment takes the status of the substitution. Capturing that value immediately separates empty data from an incomplete scan.',
 recall:['What does grep -c status 1 mean on a readable file?','No lines matched. Its printed count can legitimately be zero.'],
 ref:['GNU grep • Exit status','https://www.gnu.org/software/grep/manual/html_node/Exit-Status.html']
}
]);

casesFor('scripting', [
{
 id:'scripting-bounds', title:'A pool of four consumes a gigabyte', topic:'Python futures', stage:3,
 brief:'A converter submits a whole scan spool before reading any results. Keep all four threads busy when possible, obey the payload budget and record individual conversion failures.',
 lesson:'A worker limit caps simultaneous execution. Queued jobs and completed futures can still retain their arguments or results. wait with FIRST_COMPLETED returns a set of finished futures and a set still pending.',
 inspect:[['Memory model','Dedicated payload budget 96 MiB\nEach submitted job holds 12 MiB until its result is handled. No other payload copies.'],['Source','Generator yields 100 large scans.\nCurrent code builds a list of every submit().'],['Timing','Scan 1 stalls 8 s. Others take 1 s.\nOutput order is free. Maximize prefetch.']],
 fix:[
  ['Outstanding cap','8 including active jobs',['8 queued plus 4 running','Twelve scans use 144 MiB.'],['4 including active jobs','Safe, but half the prefetch budget is unused.']],
  ['Refill','Drain finished futures, record outcomes, release references and refill',['Wait on the oldest future first','Scan 1 holds up refills while other threads idle.'],['Submit replacements before draining a full window','The old results still count toward 96 MiB.']]
 ],
 verify:['Delay scan 1, fail scan 6 and trace peak payloads and all 100 outcomes','Measure thread count only','Run four successful scans'],
 debrief:'Eight outstanding jobs fill the measured budget. Real memory also includes interpreter overhead, and a lazy source is essential to keep unscheduled data out of memory.',
 recall:['What extra limit can a thread pool need when inputs are large?','Bound all submitted jobs whose payloads have yet to be released.'],
 ref:['Python • Waiting for futures','https://docs.python.org/3/library/concurrent.futures.html#concurrent.futures.wait']
},
{
 id:'scripting-savepoint', title:'Keep the valid transfers', topic:'SQLite savepoints', stage:3,
 brief:'A Python batch moves supplies between lab cabinets. Reject invalid pairs, keep valid pairs and publish all accepted changes in one commit.',
 lesson:'A savepoint marks a position inside a transaction. ROLLBACK TO undoes changes after that mark and leaves it active. RELEASE removes the mark. A failed statement can leave earlier successful statements intact.',
 inspect:[['Starting stock','A=10 B=3 C=9. Maximum 10 per cabinet.\nDefault CHECK constraint behavior.'],['Batch','1. A → B 2\n2. A → C 3\n3. B → C 1\nEach pair debits first, then credits.'],['Trace','BEGIN\nPair 2 credit fails CHECK(stock<=10)\nHandler logs error and continues. Total drops by 3.']],
 fix:[
  ['Inside BEGIN','SAVEPOINT pair before each debit, RELEASE on success',['SAVEPOINT after each debit','A failed transfer still costs three units.'],['COMMIT after each good pair','Readers can observe a partial batch.']],
  ['Pair constraint failure','ROLLBACK TO pair then RELEASE pair',['RELEASE pair only','The debit survives.'],['ROLLBACK entire transaction','Pair 1 is discarded too.']]
 ],
 verify:['Confirm A=8 B=4 C=10 after commit and unchanged stock on outer rollback','Check total stock only','Check that pair 2 raised an exception'],
 debrief:'Rolling back one pair restores its debit. The last valid transfer fills C exactly. If the entire run must be abandoned, the outer transaction still controls every accepted change.',
 recall:['Does SQLite ROLLBACK TO remove the named savepoint?','No. RELEASE removes it after the rollback.'],
 ref:['SQLite • Savepoints','https://sqlite.org/lang_savepoint.html']
},
{
 id:'scripting-preview', title:'A preview changes the demo inventory', topic:'PowerShell approvals', stage:3,
 brief:'A PowerShell function archives local training labels. A preview should list eligible records without writing. An operator must be able to decline each item separately.',
 lesson:'SupportsShouldProcess adds the common preview and confirmation parameters to an advanced function. ShouldProcess(target, action) returns a Boolean that the function must honor around the operation. An ordinary .NET method cannot infer this decision.',
 inspect:[['Current loop','foreach ($row in $rows) {\n  $store.Archive($row.Id)\n  Write-Verbose $row.Id\n}'],['Fixture','P1 retired, P2 active, P3 retired\nOnly retired labels qualify. Archive is a .NET method.'],['Acceptance','-WhatIf lists P1 and P3.\n-Confirm with answers No then Yes archives P3 only.']],
 fix:[
  ['Function declaration','[CmdletBinding(SupportsShouldProcess)]',['[CmdletBinding()]','The preview and confirmation switches are missing.'],['[OutputType([bool])]','Type metadata supplies no preview behavior.']],
  ['After filtering retired rows','Guard each Archive with $PSCmdlet.ShouldProcess($row.Id,"Archive")',['Guard the entire loop once','P1 and P3 share a decision.'],['Call ShouldProcess after each Archive','The store has already changed.']]
 ],
 verify:['Use a recording store for preview and mixed confirmation and inspect IDs','Check that help lists WhatIf','Preview active labels only'],
 debrief:'Filter first so the preview matches the eligible set. Keeping the guard beside the write also prevents a future refactor from treating the confirmation as a log message.',
 recall:['Which part of a PowerShell preview prevents an ordinary .NET write?','Branch on the return value of ShouldProcess before invoking the method.'],
 ref:['Microsoft • ShouldProcess','https://learn.microsoft.com/en-us/powershell/scripting/learn/deep-dives/everything-about-shouldprocess']
},
{
 id:'scripting-subshell', title:'Totals disappear after done', topic:'Bash pipelines', stage:3,
 brief:'A Bash audit prints the right running total and then reports zero. Keep the script portable across the two installed Bash versions and include the last record.',
 lesson:'With lastpipe off, the loop in a pipeline runs in a separate shell environment. Input redirection can feed a loop in the caller. A read ending at EOF can set a partial final value while returning failure.',
 inspect:[['Script','n=0\ncat "$list" | while IFS= read -r row; do\n  n=$((n+1))\ndone\nprintf "%s\\n" "$n"'],['Input bytes','41 0a 42 0a 43\nA, B and C. Last line has no LF.'],['Runners','Bash 3.2 and 5.x, lastpipe off.\nReadable files only. Empty file counts as 0.']],
 fix:[
  ['Feed loop','while ...; do ...; done < "$list"',['Keep pipeline and export n inside','A child cannot export its changes back to its parent.'],['Turn on lastpipe globally','The older runner lacks that option.']],
  ['Condition','IFS= read -r row || [[ -n $row ]]',['IFS= read -r row','The partial C record is skipped.'],['IFS= read -r row && [[ -n $row ]]','The failed read prevents checking C.']]
 ],
 verify:['Check totals for empty, terminated and unterminated fixtures on both runners','Read n inside the loop','Compare only files ending in LF'],
 debrief:'The redirected loop updates the original n. The extra condition processes C once, then the next empty EOF stops the loop.',
 recall:['Why can a Bash variable reset after a pipeline loop?','The loop may have updated a subshell copy. Redirect its input to keep the loop in the caller.'],
 ref:['GNU Bash • Pipelines','https://www.gnu.org/software/bash/manual/html_node/Pipelines.html']
},
{
 id:'scripting-normalize', title:'Two folders look identical', topic:'Unicode in Python', stage:3,
 brief:'A cross-platform archive planner sees different strings for the same visible name. The target compares canonical Unicode forms, preserves case and distinguishes compatibility characters.',
 lesson:'Unicode NFC composes canonically equivalent spellings where possible. NFKC also folds compatibility distinctions, such as a circled numeral versus a plain one. Normalizing a key says nothing about whether the underlying files agree.',
 inspect:[['Manifest','A: Café   ends U+00E9, 11 bytes\nB: Café   ends U+0065 U+0301, 16 bytes'],['Controls','C: Bay①\nD: Bay1\nE: CAFÉ'],['Planner','destinations[raw_name] = source\nNever overwrite a colliding pair. Keep the source spelling for review.']],
 fix:[
  ['Comparison key','unicodedata.normalize("NFC", name)',['unicodedata.normalize("NFKC", name)','C and D would collide unnecessarily.'],['Normalize NFC then casefold','E would join a case-sensitive group.']],
  ['Build plan','Group sources by key and hold every group with multiple entries',['Keep the larger source','A would silently disappear.'],['Copy first and warn on later matches','One member of a held group reaches the target.']]
 ],
 verify:['Reverse input and confirm A and B held together while C, D and E remain separate','Compare rendered names visually','Count only unique original strings'],
 debrief:'A canonical comparison catches the two spellings without changing the source labels. Real destination rules vary, so confirm case handling and normalization before relying on this plan.',
 recall:['What risk comes with using NFKC for filenames?','It can merge compatibility characters that the destination treats as distinct.'],
 ref:['Python • Unicode normalization','https://docs.python.org/3/library/unicodedata.html#unicodedata.normalize']
},
{
 id:'scripting-decimal', title:'Find the missing hundredth', topic:'Python Decimal', stage:3,
 brief:'A print lab tracks material in hundredths of a gram. Reconcile its Python summary with the instrument specification at exact midpoint readings.',
 lesson:'Decimal built from text preserves the supplied base-ten value. Constructing it from a float instead captures the binary approximation. Quantizing each reading can produce a different total from quantizing their sum.',
 inspect:[['Readings','A 1.005 g\nB 1.005 g\nC 0.104 g'],['Instrument spec','Round each positive reading to 0.01 g.\nExact ties go up. Store the sum of displayed readings.'],['Current summary','sum(float(x) for x in values)\nformatted once at the end → 2.11 g']],
 fix:[
  ['Parse','Decimal(x) from each original string',['Decimal(float(x))','The binary approximation of 1.005 is slightly low.'],['Decimal(int(float(x) * 100)) / 100','Truncation discards digits needed for rounding.']],
  ['Quantize to Decimal("0.01")','Each reading with ROUND_HALF_UP',['Each reading with ROUND_HALF_EVEN','The two ties both round to 1.00.'],['Final sum with ROUND_HALF_UP','The raw 2.114 rounds once to 2.11.']]
 ],
 verify:['Assert displayed values 1.01, 1.01, 0.10 and total 2.12','Check only the decimal places','Compare against a rounded raw total'],
 debrief:'Precision and the point of rounding are separate requirements. Keep original readings for later recalculation when the display rule changes.',
 recall:['How can the sum of displayed readings differ from a displayed sum?','Each rounded reading contributes its own rounding difference.'],
 ref:['Python • Decimal arithmetic','https://docs.python.org/3/library/decimal.html']
}
]);

casesFor('scripting', [
{
 id:'scripting-dependencies', title:'Finish the independent branch', topic:'Python graphlib', stage:4,
 brief:'An offline release builder hangs after a failed step. Continue every independent job, never execute a failed dependency’s descendants and still finish the run with a failure report.',
 lesson:'TopologicalSorter.get_ready returns nodes whose predecessors have been marked done. The sorter tracks traversal, while the runner owns the outcome of each node. A yielded node left unmarked can keep is_active true.',
 inspect:[['Graph','A: source       B: labels\nC requires A    D requires B\nE requires C,D  F requires E'],['Trace','A failed, B passed, done(B)\nD passed, done(D)\nget_ready() = (), workers = 0, is_active() = True'],['Contract','All nodes must end as passed, failed or blocked.\nGraph validated acyclic before launch.']],
 fix:[
  ['On terminal outcome','Record outcome then call done for each yielded node',['Call done on successes only','A still keeps the traversal active.'],['Mark every descendant done immediately','Descendants that have not been yielded cannot be marked done.']],
  ['For each newly ready node','Block if any parent did not pass, otherwise run',['Block only if a direct parent failed','E would run despite C being blocked.'],['Run all ready nodes','Ready means all predecessors were processed, including failures.']]
 ],
 verify:['Inject A failure and check B,D pass, C,E,F block, no outstanding nodes and failure exit','Check that B starts','Complete a run with no failures'],
 debrief:'Blocked nodes must also advance traversal. A readiness check plus an outcome ledger allows useful work to finish and propagates the original reason through several levels.',
 recall:['Why track a separate status map with TopologicalSorter?','done releases dependencies without recording whether their work succeeded.'],
 ref:['Python • TopologicalSorter','https://docs.python.org/3/library/graphlib.html']
},
{
 id:'scripting-bursts', title:'Rebuild the rolling alarm', topic:'SQLite windows', stage:4,
 brief:'A Python monitor asks SQLite for the sum of the last three samples per machine, including the current sample. Show no alarm during warmup. Duplicate seconds have a stable sequence.',
 lesson:'A window partition isolates independent series. The ROWS frame counts observations while RANGE can group peers with equal ordering values. Window results can be filtered from an outer query after calculating the history.',
 inspect:[['Samples','host second seq errors\nA 10 1  4\nA 10 2  0\nB 10 1  9\nA 20 3  2\nA 21 4  3'],['Rule','Alarm at sum >= 6 with a full frame.\nZero readings occupy a slot.'],['Current query','WHERE errors>0\nSUM(errors) OVER (ORDER BY second)\nB triggers immediately.']],
 fix:[
  ['Window for SUM and COUNT','PARTITION BY host ORDER BY second,seq ROWS 2 PRECEDING',['PARTITION BY host ORDER BY second RANGE 2 PRECEDING','Second 20 loses both observations from second 10.'],['ORDER BY second,seq ROWS 2 PRECEDING','Machine B contributes to A.']],
  ['Filter','Keep every sample, then select count=3 AND sum>=6',['Drop zeros before windowing','The fourth A sample still includes the first reading.'],['Select sum>=6 without a count test','B has nine errors but only one sample.']]
 ],
 verify:['Shuffle insert order and confirm only A at sequence 3 alarms, with sequence 4 summing to 5','Compare daily totals by host','Check a series of three nonzero values'],
 debrief:'A reaches six at sequence 3. The next frame drops the initial four. Ordering by a stable pair makes this repeatable even when ingestion order changes.',
 recall:['For a three-observation SQL window ending at the current row, how many rows precede it?','Two. Use a ROWS frame and a deterministic order.'],
 ref:['SQLite • Window frames','https://www.sqlite.org/windowfunctions.html']
},
{
 id:'scripting-layers', title:'A delayed job changes its settings', topic:'Python configuration', stage:4,
 brief:'A dispatcher queues reports using three layers of flat, typed settings. A branch can disable retries with zero. Waiting jobs must keep the settings accepted at submission.',
 lesson:'ChainMap searches mappings from first to last and holds references to them. Boolean fallback expressions can skip explicit false or zero values. Copying a resolved mapping freezes its bindings but leaves nested mutable values shared.',
 inspect:[['At submission','defaults = {retries:3, width:80}\nbranch = {retries:2, width:96}\ncli = {retries:0}'],['Runner','view = ChainMap(defaults, branch, cli)\nqueue.append(view)\nbranch["width"] = 120'],['Contract','CLI overrides branch, branch overrides defaults.\nAll values are integers. Only provided flags appear in cli.']],
 fix:[
  ['Resolve','ChainMap(cli, branch, defaults)',['ChainMap(branch, cli, defaults)','Branch retries 2 masks the override.'],['Use cli.get(k) or branch.get(k) or defaults[k]','A valid retry count of zero disappears.']],
  ['Queue value','dict(view) at submission',['The view until start time','A later width change reaches the waiting job.'],['dict(cli) at submission','Width has no command-line override and disappears.']]
 ],
 verify:['Queue before and after the edit and assert (0,96) then (0,120), then omit the retry flag','Inspect the current branch mapping','Test a nonzero CLI override only'],
 debrief:'The shallow snapshot is sufficient for immutable integer values. When settings become nested, validate and copy the full structure or convert it into immutable records.',
 recall:['When can a copied Python dict still reflect a later change?','A shallow copy still references any nested mutable values.'],
 ref:['Python • ChainMap','https://docs.python.org/3/library/collections.html#collections.ChainMap']
},
{
 id:'scripting-parallel', title:'Reassemble the bench report', topic:'PowerShell 7 parallelism', stage:4,
 brief:'A PowerShell 7 test bench runs four checks at a time. A device can appear twice. Restore one result per request in submission order, including failures, while keeping parallel execution.',
 lesson:'ForEach-Object -Parallel can emit results out of order. A stable ticket assigned before dispatch can reconnect a result to its position. Formatting and string sorting can alter the order of numeric IDs.',
 inspect:[['Queue excerpt','Position 2  label D4 test print\nPosition 3  label D8 test scan\nPosition 10 label D4 test scan'],['Finish order','10 OK\n3 terminating exception\n2 OK\nOnly successful checks currently emit records.'],['Consumer','Expects numeric position, label, status. A failed check is a row.\nAt most 40 small records per run.']],
 fix:[
  ['Worker contract','Carry input position, emit one object from success or catch',['Allocate an index on completion','The fastest job takes the first position.'],['Group successful results by label','D4 loses a test and D8 disappears.']],
  ['Collector','Buffer, validate position coverage and Sort-Object on integer Position',['Sort by Position converted to text','Position 10 comes before 2.'],['Stream as received while recording completion time','The first displayed row still changes with timing.']]
 ],
 verify:['Reverse worker delays and compare ordered reports with a forced failure at 3 and both D4 rows','Check that four workers can start','Compare counts of distinct device labels'],
 debrief:'Buffering trades early display for stable output. A larger run could release only the next contiguous positions and limit how many later jobs are pending.',
 recall:['Why attach an ordinal before dispatch to parallel workers?','It preserves request order even when labels repeat and completions race.'],
 ref:['Microsoft • Parallel execution','https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/foreach-object']
},
{
 id:'scripting-asof', title:'Apply the right historical rate', topic:'Python + SQLite', stage:4,
 brief:'A meter replay applies today’s calibration to every old measurement. Rebuild the history using the active factor at each reading and keep gaps visible for review.',
 lesson:'For half-open validity intervals the start belongs to a version and the end belongs to the next interval or a gap. A LEFT JOIN preserves unmatched readings when validity tests belong to the join. Multiple matches signal ambiguity.',
 inspect:[['Versions for M','start end   factor\n0     10    2\n10    20    3\n22    NULL  4\nNULL end means open-ended.'],['Readings','id  meter t   raw\nr1  M     10  5\nr2  M     20  5\nr3  M     22  5'],['Audit','One row per reading ID. Same-meter matches only.\nNever pick arbitrarily between overlapping versions.']],
 fix:[
  ['LEFT JOIN on meter plus','t >= start AND (t < end OR end IS NULL)',['t BETWEEN start AND end','Both versions match r1 and the open version misses r3.'],['t >= start only','Expired factors stay active for every later reading.']],
  ['Group by reading ID','Count matched non-null starts and apply only when count=1',['COUNT(*)=1 means apply','An unmatched left row also counts as one.'],['Use the greatest matching factor','Overlaps would look like valid readings.']]
 ],
 verify:['Expect 15, review, 20 and inject a second factor at t=10 to force review','Compare newest readings only','Count distinct version start times'],
 debrief:'The join keeps the gap at 20. Counting a guaranteed non-null version column distinguishes that gap from exactly one match and catches overlapping history.',
 recall:['How does COUNT(right.id) help audit a LEFT JOIN when right.id is required?','It counts actual matches and returns zero for a preserved unmatched row.'],
 ref:['SQLite • Join processing','https://sqlite.org/lang_select.html']
}
]);

casesFor('api', [
{
 id:'api-negotiation', title:'The label printer speaks two formats', topic:'HTTP media types', stage:1,
 brief:'A print preview sends a JSON layout and expects an SVG image. The local renderer rejects the request before checking the layout.',
 lesson:'Content-Type describes the representation being sent. Accept describes the representations the caller can receive. A server can reject an unsupported body with 415 and an unacceptable response format with 406.',
 inspect:[['Request','POST /render\nContent-Type: image/svg+xml\nAccept: application/json\n\n{"text":"Desk 8"}'],['Renderer','Consumes application/json\nProduces image/svg+xml or image/png\nEnforces Accept. No conversion in client.'],['Trace','415 Unsupported Media Type\nPreview pane accepts SVG only.']],
 fix:[
  ['Content-Type','application/json',['image/svg+xml','The service tries to accept a drawing as its input.'],['text/plain','The JSON parser is never selected.']],
  ['Accept','image/svg+xml',['application/json','The service has no JSON preview format.'],['image/png','The pane cannot display a PNG response.']]
 ],
 verify:['Submit Desk 8 and confirm a successful SVG response that renders that label','Inspect only the outgoing layout','Check whether the service accepts PNG output'],
 debrief:'The request and response can have different media types. If a 415 becomes a 406, the input is now accepted and the remaining mismatch concerns the output.',
 recall:['Which HTTP request field describes acceptable response formats?','Accept. Content-Type describes the representation in the message itself.'],
 ref:['IETF • Content negotiation','https://www.rfc-editor.org/rfc/rfc9110.html#section-12.5.1']
},
{
 id:'api-form-query', title:'Find the C++ study group', topic:'Query strings', stage:1,
 brief:'The course search box drops plus signs and returns one campus instead of two. Build a query that the existing form decoder understands.',
 lesson:'A form-style query represents a space as + and a literal plus as %2B. Delimiters such as & separate parameters. A list may need repeated keys, depending on the endpoint contract.',
 inspect:[['Form','q = C++ & lab\ncampus = east, west (two checked values)'],['Failed URL','/search?q=C++ & lab&campus=east,west'],['Decoder','q: C followed by spaces\ncampus: ["east,west"]\nReads all occurrences of campus. Decodes once.']],
 fix:[
  ['q on the wire','C%2B%2B+%26+lab',['C+++%26+lab','The two literal plus signs decode as spaces.'],['C%252B%252B+%26+lab','Double encoding leaves literal %2B sequences.']],
  ['Campus fragment','campus=east&campus=west',['campus=east%2Cwest','A comma remains part of one value.'],['campus[]=east&campus[]=west','The receiver looks up campus without brackets.']]
 ],
 verify:['Compare decoded q and the complete campus list with the original form','Look for a plus in the URL','Search for lab on one campus'],
 debrief:'Use a query builder with repeated keys, such as Python urlencode with doseq=True and a list. Supply original values so escaping happens once.',
 recall:['How is a literal + represented in a form-style query?','%2B. A plain + normally decodes as a space.'],
 ref:['Python • URL encoding','https://docs.python.org/3/library/urllib.parse.html#urllib.parse.urlencode']
},
{
 id:'api-replacement', title:'Replace one locker schedule', topic:'HTTP methods', stage:1,
 brief:'A lab scheduler must change slot 4 from Tuesday to Thursday without creating a second booking or dropping its room. Work on a single-user fixture.',
 lesson:'Allow lists methods supported at a particular target. For this service, PUT replaces the stored schedule with the submitted representation. The collection endpoint creates new schedules using a different method.',
 inspect:[['Trace','PATCH /slots/4 → 405 Method Not Allowed\nAllow: GET, HEAD, PUT'],['Stored representation','GET /slots/4 → 200\n{"day":"Tue","room":"Lab B"}'],['API guide','POST /slots creates a new ID.\nPUT accepts day and room. Omitted room defaults to Unassigned.']],
 fix:[
  ['Target','PUT /slots/4',['POST /slots','A second schedule receives its own ID.'],['PATCH /slots/4','The target rejects partial update requests.']],
  ['Body','{"day":"Thu","room":"Lab B"}',['{"day":"Thu"}','Room becomes Unassigned.'],['{"room":"Lab B","day":"Tue"}','This restores the original day.']]
 ],
 verify:['Read slot 4 and compare day, room and total booking count','Check the Allow field again','Look for Thursday anywhere in the schedule'],
 debrief:'A replacement needs all the state you intend to preserve under this contract. With multiple editors, also use a supported precondition to protect against stale writes.',
 recall:['Where can a 405 response advertise methods supported at that URI?','In the Allow response header.'],
 ref:['IETF • Allow','https://www.rfc-editor.org/rfc/rfc9110.html#section-10.2.1']
},
{
 id:'api-empty', title:'Saved, then reported as failed', topic:'HTTP 204', stage:1,
 brief:'The status panel reports an error after every successful acknowledgment. Repair the client so it confirms the saved state and still surfaces invalid responses.',
 lesson:'A 204 indicates success with no response content. A JSON decoder needs a JSON value. Different successful status codes can require different processing even on the same screen.',
 inspect:[['Trace','PUT /alerts/A/ack → 204\nJSON parse error at byte 0\nUI: Save failed'],['Contract','204 → saved, read canonical alert from GET /alerts/A\n200 on GET → required JSON\n409 on PUT → show conflict'],['Code','if response.ok:\n    render(response.json())\nelse:\n    show_error(response)']],
 fix:[
  ['PUT 204','Skip body decoding and read the alert',['Retry PUT after parse failure','The original operation already succeeded.'],['Render an empty alert','The screen loses the saved state.']],
  ['GET 200 with empty body','Report invalid read response',['Treat as a successful acknowledgment','The mandatory representation is missing.'],['Use the old screen state as confirmed','The prior state predates this save.']]
 ],
 verify:['Simulate 204 plus a valid read, an empty read and a 409 and check all three screens','Confirm the PUT was sent','Check only that JSON errors vanish'],
 debrief:'The new flow distinguishes a rejected write from an unreadable confirmation. A read failure can be retried without repeating the saved change.',
 recall:['Should a client parse JSON from a 204 response?','No. A 204 has no content to decode.'],
 ref:['IETF • 204 No Content','https://www.rfc-editor.org/rfc/rfc9110.html#section-15.3.5']
},
{
 id:'api-merge', title:'Remove the pager, keep the radio', topic:'JSON Merge Patch', stage:2,
 brief:'A dispatch roster needs two edits in a single merge patch. Retire the pager and add night coverage while preserving all other values.',
 lesson:'An object merge patch recursively updates named members. A null member asks for removal. An array value replaces the previous array as a whole, even when only one new item is needed.',
 inspect:[['Current row','{"contact":{"pager":"P7","radio":"R4"},\n "shifts":["day","swing"],"team":"red"}'],['Endpoint','PATCH /roster/8\nContent-Type: application/merge-patch+json\nNo concurrent writers.'],['Audit','Delete the pager key entirely.\nKeep shift order. Append "night" once.']],
 fix:[
  ['contact value','{"pager":null}',['{"pager":""}','The key survives with an empty value.'],['{"radio":"R4"}','Omitting pager leaves it untouched.']],
  ['shifts value','["day","swing","night"]',['["night"]','Two existing shifts disappear.'],['{"2":"night"}','The array becomes an object with a numeric-looking key.']]
 ],
 verify:['Apply twice and check pager absence, radio, team and exact ordered shifts','Compare the number of top-level keys','Check only that night appears'],
 debrief:'Radio and team survive because they were left alone. A field that must literally store null may need another update format, since member-level null means removal here.',
 recall:['How does a JSON Merge Patch add one item to an existing array?','Supply the complete desired array. A merge patch replaces arrays wholesale.'],
 ref:['IETF • JSON Merge Patch','https://www.rfc-editor.org/rfc/rfc7396.html']
},
{
 id:'api-refresh', title:'The second refresh is blank', topic:'Cache validation', stage:2,
 brief:'A kiosk stores one public map and must validate it on each refresh. Unchanged maps should reuse their bytes. Changed maps must replace the saved copy.',
 lesson:'A conditional GET compares a stored validator with the current representation. A 304 lets a cache update applicable metadata while reusing the matching stored body. Without that body the validator alone cannot render the map.',
 inspect:[['Cache','GET /map → 200\nETag: "map-8"\nBody saved, 8120 bytes'],['Trace','GET /map\nIf-None-Match: "map-8"\n← 304, 0 content bytes\nCache size after refresh: 0'],['Recovery','Disk cleanup can evict the body separately.\nOrigin returns 200 and a new tag after a map edit.']],
 fix:[
  ['Conditional 304','Keep matching bytes and update applicable metadata',['Replace the body with response content','A 304 carries no map bytes.'],['Download again unconditionally each time','Every unchanged refresh now transfers the map.']],
  ['Before request if body lost','Send GET without the old validator',['Send the old If-None-Match','Another 304 leaves the kiosk blank.'],['Skip the request until the tag changes','The kiosk has no other source of map changes.']]
 ],
 verify:['Check unchanged, edited and evicted refreshes for displayed bytes and transfer sizes','Count 304 responses','Compare tags without rendering'],
 debrief:'The validator and cached representation belong together. On an edited map, the 200 response supplies the replacement content and its new validator.',
 recall:['What content does a cache display after a matching 304?','The body from the stored response that was just validated.'],
 ref:['IETF • Updating stored responses','https://www.rfc-editor.org/rfc/rfc9111.html#section-4.3.4']
},
{
 id:'api-see-other', title:'A receipt opens as a new submission', topic:'HTTP redirects', stage:2,
 brief:'A custom client sends the original form body to a read-only receipt URL. Follow the response correctly and make a screen refresh redisplay that same receipt.',
 lesson:'A 303 points to a different resource that can supply an indirect answer. A retrieval request follows the Location reference. A method-preserving redirect such as 307 has different semantics.',
 inspect:[['Initial call','POST /orders\n{"item":"kit"}\n← 303 See Other\nLocation: /receipts/41'],['Trace','POST /receipts/41 → 405\nAllow: GET, HEAD'],['Contract','GET /receipts/41 returns the receipt body.\nEvery POST /orders allocates another order. All URLs are same-origin.']],
 fix:[
  ['Follow-up','GET /receipts/41 without the form',['POST /receipts/41 with the form','The receipt route rejects creation.'],['HEAD /receipts/41','A HEAD reply has no receipt content to show.']],
  ['Refresh action','Repeat the receipt GET',['Replay the original POST','A second kit is ordered.'],['Replay the final status code locally','The screen never reloads receipt content.']]
 ],
 verify:['Submit once and refresh twice, then inspect methods, receipt IDs and order count','Check that Location exists','Count redirects before the first screen'],
 debrief:'The operation creates one order and navigation reads its receipt. Saving the resulting resource as the refresh target separates redisplay from resubmission.',
 recall:['Which redirect commonly points a completed POST to a separate result for GET?','303 See Other, with the result URI in Location.'],
 ref:['IETF • 303 See Other','https://www.rfc-editor.org/rfc/rfc9110.html#section-15.4.4']
},
{
 id:'api-formdata', title:'The second attachment disappears', topic:'Browser uploads', stage:2,
 brief:'A local browser client uploads two bench photos. A missing separator causes a 400 and a second bug leaves only the last file. Preserve both using the existing form contract.',
 lesson:'Multipart bodies contain a boundary also named in the Content-Type field. A browser sending FormData can generate both together. FormData.set replaces earlier values under a name while append adds another entry.',
 inspect:[['Browser','for (const f of files) data.set("photo", f)\nfetch("/bench", {method:"POST", body:data,\n headers:{"Content-Type":"multipart/form-data"}})'],['Server','400 boundary missing\nExpected repeated field photo in selection order.'],['Fixture','a.png 512 bytes\nb.png 819 bytes\nLogging data.getAll("photo").length gives 1.']],
 fix:[
  ['Request headers','Let fetch set Content-Type for FormData',['Keep the bare multipart type','The parser still lacks its delimiter.'],['Set boundary=bench manually','The browser generates unrelated delimiters in the body.']],
  ['Loop body','data.append("photo", f)',['data.set("photo", f)','Each iteration replaces the previous photo.'],['data.append(f.name, f)','The server finds no entries named photo.']]
 ],
 verify:['Inspect parsed photo names, order and sizes on the receiver','Check the local FileList length','Confirm multipart appears in the header'],
 debrief:'A successful parse only solves the first problem. Repeating the expected field name preserves both file objects and their selection order.',
 recall:['Why omit a manual Content-Type when fetch sends FormData?','The browser must include the boundary that matches its generated body.'],
 ref:['MDN • FormData uploads','https://developer.mozilla.org/en-US/docs/Web/API/XMLHttpRequest_API/Using_FormData_Objects']
},
{
 id:'api-variants', title:'The wrong language on a warm cache', topic:'HTTP variants', stage:2,
 brief:'A public kiosk cache occasionally gives French directions to English readers. Keep both versions reusable for five minutes without separate URLs.',
 lesson:'A cache normally starts with the method and target URI. Vary names request fields that also influenced representation selection. Content-Language describes the selected content, while Accept-Language can influence that selection.',
 inspect:[['Origin','GET /directions\nAccept-Language: fr → Bonjour\nAccept-Language: en or absent → Hello'],['Response','Cache-Control: public, max-age=300\nContent-Language: fr\nNo Vary field on either version.'],['Trace','fr MISS Bonjour\nen HIT Bonjour\nBypassing cache gives Hello for en.']],
 fix:[
  ['Origin header on every version','Vary: Accept-Language',['Vary: Content-Language','Requests do not carry the response language field.'],['Vary: Accept','Both callers accept the same media type.']],
  ['Deployment','Evict old unvaried entries once and warm both languages',['Refresh only the French entry after five minutes','The existing unvaried answer can still serve English requests now.'],['Clear the entire cache before every request','Readers lose all five-minute reuse.']]
 ],
 verify:['Alternate fr, en and absent headers through the warm cache and inspect hits and text','Query the origin twice in French','Check that Content-Language is present'],
 debrief:'Use the same selection rule on the default response too. Extra variants can reduce hit rates, so name only the request fields that affect the result.',
 recall:['Which request field should Vary name when language negotiation chooses the body?','Accept-Language when the server uses that request header.'],
 ref:['IETF • Cache keys and Vary','https://www.rfc-editor.org/rfc/rfc9111.html#section-4.1']
}
]);

casesFor('api', [
{
 id:'api-pointers', title:'Move the middle pickup', topic:'JSON Patch', stage:3,
 brief:'Move pickup B to the end of a route only if B still occupies the second slot. Use one atomic JSON Patch and keep the other stops in order.',
 lesson:'JSON Patch operations run in sequence on the evolving document. JSON Pointer uses / to separate tokens, ~1 for a literal slash and zero-based array indexes. A move removes its source then adds it at the destination, where a final dash appends.',
 inspect:[['Source','{"runs":{"am/1":["A","B","C","D"]}}'],['Race','Dispatch may replace slot 2 with X before this request arrives. Other stops may change too.'],['Service','PATCH /routes/3\napplication/json-patch+json\nFailed test aborts the whole change.']],
 fix:[
  ['First operation','test /runs/am~11/1 equals "B"',['test /runs/am/1/1 equals "B"','That path looks for a nested am member.'],['test /runs/am~11/2 equals "B"','Index 2 currently contains C.']],
  ['Second operation','move from /runs/am~11/1 to /runs/am~11/-',['copy from /runs/am~11/1 to /runs/am~11/-','B is present twice.'],['move from /runs/am~11/1 to /runs/am~11/2','The result is A,C,B,D.']]
 ],
 verify:['Check A,C,D,B on success and unchanged data when X replaces B','Confirm the response has four entries','Inspect only the last pickup'],
 debrief:'In am~11 the first two characters after am encode the slash and the final 1 belongs to the key. The test protects the exact slot named by the move.',
 recall:['How do you encode a slash inside one JSON Pointer token?','Use ~1. A literal tilde is encoded as ~0.'],
 ref:['IETF • JSON Patch','https://www.rfc-editor.org/rfc/rfc6902.html']
},
{
 id:'api-graphql', title:'A partial board looks fully staffed', topic:'GraphQL errors', stage:3,
 brief:'A roster UI labels every null owner as vacant. Retain usable cards and distinguish an unresolved owner from an actual vacancy.',
 lesson:'GraphQL can return data and execution errors together. An error path addresses response keys, including aliases and zero-based list positions. Nullable fields can also legitimately be null without an error.',
 inspect:[['Query','{ desks: stations { id owner } }\nowner is nullable. List order is preserved.'],['HTTP 200','{"data":{"desks":[{"id":"W","owner":null},{"id":"E","owner":null},{"id":"N","owner":"Lee"}]},"errors":[{"message":"directory unavailable","path":["desks",1,"owner"]}]}'],['UI policy','True null means vacant. Failed fields show Unknown.\nCards are sorted alphabetically after decoding.']],
 fix:[
  ['Resolve errors against','Original desks array before sorting',['Alphabetical card positions','Index 1 now refers to N.'],['The query field name stations','The response path uses desks.']],
  ['Render','E unknown, W vacant, N Lee',['W unknown, E vacant, N Lee','Position one is the second original record.'],['E and W unknown, N Lee','W has a valid null with no field error.']]
 ],
 verify:['Reorder source rows with corresponding error paths and check labels by ID after sorting','Confirm HTTP 200','Sort cards and count null owners'],
 debrief:'Resolve each error to a stable record ID before transforming the collection. A retry can target an unresolved field while operators still see useful neighboring data.',
 recall:['Which name goes in a GraphQL error path for an aliased field?','The alias appearing in the response. List positions start at zero.'],
 ref:['GraphQL • Errors','https://spec.graphql.org/October2021/#sec-Errors']
},
{
 id:'api-alternatives', title:'Both delivery modes pass', topic:'JSON Schema', stage:3,
 brief:'A booking must supply either a string room or a string meeting link. Reject both, neither, and a wrong-typed second field even if the first field is valid.',
 lesson:'A properties constraint applies when its key exists. required tests presence. oneOf accepts exactly one successful branch, so putting validation inside a branch can accidentally let malformed keys survive through a different branch.',
 inspect:[['Draft','type: object\nanyOf: [required room, required link]\nNo shared field constraints.'],['Accepted samples','{"room":"R2"}\n{"link":"local-room"}\nAdditional metadata is allowed.'],['Must reject','{}\n{"room":"R2","link":"a"}\n{"room":"R2","link":7}']],
 fix:[
  ['Presence rule','oneOf with separate required lists ["room"] and ["link"]',['anyOf with those lists','Two valid keys satisfy at least one branch.'],['required: ["room","link"]','Single-mode bookings fail.']],
  ['Value types','Shared properties require strings for each supplied key',['Use string checks only inside their own branches','The malformed second key could make exactly one branch pass.'],['Require strings on every property including metadata','Allowed numeric metadata fails.']]
 ],
 verify:['Test all five examples plus a numeric single mode and valid numeric metadata','Test one valid room','Validate a document with two strings only'],
 debrief:'Shared typing handles malformed values independently of the presence rule. This structure also keeps the two allowed modes easy to extend with optional metadata.',
 recall:['Why can properties alone accept an empty object?','Its constraints apply only to keys that are present. Use required to demand presence.'],
 ref:['JSON Schema • Combining schemas','https://json-schema.org/understanding-json-schema/reference/combining']
},
{
 id:'api-stream-decoder', title:'A city name breaks across packets', topic:'Streaming JSON', stage:3,
 brief:'A dashboard reads UTF-8 records separated by LF as they arrive. A slow connection produces replacement characters, parse errors and an occasional missing record.',
 lesson:'A stream read can end inside a character or between fields of one JSON value. A stateful decoder carries partial bytes. Record framing then needs its own buffer because an arbitrary read can contain part of a line or several lines.',
 inspect:[['Chunk trace','1: {"city":"M + bytes C3\n2: bytes BC + nchen"} LF {"id":\n3: 7} LF {"id":8} LF'],['Contract','Every record ends in LF. Reject incomplete tail at EOF.\nReport malformed UTF-8. Render each complete record promptly.'],['Code','For each chunk create TextDecoder(), decode, then JSON.parse(text).']],
 fix:[
  ['Decode','Reuse fatal UTF-8 decoder with stream:true, flush at EOF',['Decode each chunk independently','C3 and BC belong to the same character.'],['Replace undecodable bytes and continue','Corrupt city names pass silently.']],
  ['Frame','Drain all complete lines, retain suffix and reject a nonempty final suffix',['Parse the first line of each chunk only','A later complete record can be lost.'],['Read to EOF before processing','The live panel freezes on a long stream.']]
 ],
 verify:['Try every byte split and a truncated tail, checking München, IDs 7 and 8 and the failure signal','Compare byte counts','Test a single ASCII record'],
 debrief:'The decoder reconstructs the ü while the line buffer reconstructs the second object. In a deployed reader, cap the pending line length so a missing delimiter cannot consume all memory.',
 recall:['What two boundaries can a streaming JSON reader need to reconstruct?','UTF-8 character boundaries and application record boundaries.'],
 ref:['WHATWG • TextDecoder','https://encoding.spec.whatwg.org/#interface-textdecoder']
},
{
 id:'api-shared-age', title:'Two caches, two expiration times', topic:'HTTP freshness', stage:3,
 brief:'A public timetable stays old at a shared proxy. Calculate the remaining freshness at both the proxy and a private test client, then fix the shared policy.',
 lesson:'A shared cache uses s-maxage when present. A private cache uses max-age here. Current age includes age accumulated upstream plus residence time. A response is fresh only while age is strictly below its lifetime.',
 inspect:[['Headers','Cache-Control: public, max-age=120, s-maxage=45\nAge: 20\nETag: "t4"'],['Clock','At receipt corrected initial age is exactly 20 s for both fixtures. Now 15 s later. No other freshness rules.'],['Proxy trace','Sets expiry 120 s after local receipt.\nOrigin can validate unchanged schedules.']],
 fix:[
  ['Remaining now, shared / private','10 s / 85 s',['30 s / 105 s','Both clocks lost twenty seconds of upstream age.'],['85 s / 10 s','The shared directive applies to the proxy.']],
  ['Shared reuse when total age reaches 45 s','Require successful validation or a fresh replacement before reuse',['Serve once more at exactly 45 s','Freshness stops at equality.'],['Wait until the local copy is 45 s old','Total age would then be 65 seconds.']]
 ],
 verify:['Advance total age through 44, 45 and 120 and compare origin requests in separate cache runs','Check the proxy clock at receipt','Inspect only the private client at 35 seconds'],
 debrief:'Both copies are 35 seconds old. A shorter shared lifetime limits how long one cached update can affect many readers. A successful validation can update the age calculation.',
 recall:['Which freshness directive overrides max-age for shared HTTP caches?','s-maxage. Account for age already accumulated upstream.'],
 ref:['IETF • Caching freshness','https://www.rfc-editor.org/rfc/rfc9111.html#section-4.2']
},
{
 id:'api-links', title:'Follow the editor link after a move', topic:'HTTP Link headers', stage:3,
 brief:'A documentation client still constructs the editor URL from the page ID. The new API advertises the editor through a Link header and can reorder its links.',
 lesson:'A Link value associates a target with one or more relation tokens. A quoted parameter can contain a comma. Without an anchor override here, resolve a relative target against the effective request URI.',
 inspect:[['Request','GET https://lab.test/v2/pages/48\nNo redirect or anchor parameter.'],['Header','Link: <48.pdf>; rel="alternate"; title="Print, A4", <../editors/77>; rel="edit"'],['Failure','Legacy guess /v2/pages/48/edit → 404\nOnly the advertised edit relation opens the right draft.']],
 fix:[
  ['Choose target','Use a Link parser and select relation edit',['Take the second comma-separated fragment','The comma in the title creates an extra fragment.'],['Pick the final link','Reordering can select the PDF.']],
  ['Resolve to','https://lab.test/v2/editors/77',['https://lab.test/v2/pages/editors/77','48 is the last path component, not a directory.'],['https://lab.test/editors/77','That climbs one level too far.']]
 ],
 verify:['Reorder the two links, retain the quoted comma and inspect the selected URI on both runs','Open the PDF','Check that the header contains 77'],
 debrief:'Relative resolution first uses the containing directory /v2/pages/ and then climbs one level. The draft identifier comes from the service, so the client need not infer it.',
 recall:['Why is splitting an HTTP Link header on every comma unreliable?','A comma can occur inside a quoted parameter or a link target.'],
 ref:['IETF • Web Linking','https://www.rfc-editor.org/rfc/rfc8288.html']
}
]);

casesFor('api', [
{
 id:'api-resume', title:'Resume an interrupted map download', topic:'HTTP byte ranges', stage:4,
 brief:'A field tablet keeps a valid prefix of a map when a transfer fails. Reuse those bytes if the map is unchanged and never splice two revisions together.',
 lesson:'Byte positions start at zero and both range endpoints are inclusive. If-Range with a strong validator asks for a range only when the representation still matches. A server may return the full representation with 200 instead.',
 inspect:[['Local prefix','Stored bytes 0 through 4095 of 10000\nStrong ETag "a7". Identity encoding throughout.'],['Server','Unchanged → 206, Content-Range: bytes 4096-9999/10000\nRevised → 200, ETag "a8", 10100 bytes'],['Bug','Client always opens its partial file for append.\nSome revised downloads become 14196 bytes.']],
 fix:[
  ['Resume headers','Range: bytes=4096- and If-Range: "a7"',['Range: bytes=4095- and If-Range: "a7"','Byte 4095 is already present.'],['Range: bytes=4096- and If-Range: W/"a7"','A weak tag is unsuitable for this byte comparison.']],
  ['Assembly','Check a contiguous matching 206, append its bytes, replace from scratch on a complete 200',['Append any successful response','A 200 starts at byte zero.'],['Use the 206 body alone','The first 4096 bytes disappear.']]
 ],
 verify:['Compare complete files to both originals and inject a 206 starting at 4097 to ensure rejection','Check the final HTTP status','Verify only the number of transferred bytes'],
 debrief:'The unchanged response supplies 5,904 bytes. Assemble into staging and verify total length before publishing. A complete replacement can have a different length from the interrupted revision.',
 recall:['After saving bytes 0–799, what is the next requested byte?','800. Check the returned range before joining it to the prefix.'],
 ref:['IETF • If-Range','https://www.rfc-editor.org/rfc/rfc9110.html#section-13.1.5']
},
{
 id:'api-deadline', title:'Keep downstream work inside the deadline', topic:'gRPC deadlines', stage:4,
 brief:'A local reporting gateway calls two required services in parallel, then runs a formatter. Reserve the agreed formatting budget while giving each branch the longest useful runtime.',
 lesson:'A deadline limits the entire call. A stage that starts late has only the remaining time. Parallel branches share elapsed wall time. Cancellation signals must reach work that a downstream handler started itself.',
 inspect:[['Parent','Client allowance 900 ms from t=0\nGateway setup finishes t=180\nFormatting and delivery reserve 120 ms'],['Branches','Inventory starts t=180, history starts t=250.\nBoth results required. Ignore additional transport overhead.'],['Stall','History runs a long local loop after caller cancellation. Driver can check a cancellation flag between batches.']],
 fix:[
  ['Timeout at each branch start','Inventory 600 ms, history 530 ms',['Both 600 ms','History could consume 70 ms of the reserve.'],['Inventory 300 ms, history 300 ms','Dividing parallel time in half rejects useful work early.']],
  ['When either required call fails','Cancel the sibling and stop local loops on cancellation',['Return early and let both handlers finish','Discarded work still occupies the bench.'],['Give history a new 900 ms allowance','The parent can expire long before history stops.']]
 ],
 verify:['Use a fake clock to check the t=780 cutoff and early failure while counting batches after cancellation','Compare only average response time','Start both branches at t=0'],
 debrief:'Both branches aim at the same absolute cutoff. On a real network, include transport margins and confirm the chosen runtime propagates deadlines across calls.',
 recall:['How should a delayed downstream call compute its remaining timeout?','Subtract its start time from the shared cutoff, reserving any required later work.'],
 ref:['gRPC • Deadlines and cancellation','https://grpc.io/docs/guides/deadlines/']
},
{
 id:'api-sse', title:'Recover a live scoreboard after a drop', topic:'Server-sent events', stage:4,
 brief:'Build a local stream reader for a scoreboard. A reconnect loses one update and a heartbeat occasionally appears as an empty score. Use the fixture’s replay contract.',
 lesson:'An SSE block ends at a blank line. Lines beginning with a colon are comments. Multiple data fields in one event join with newlines. A reconnecting reader can use Last-Event-ID to tell the server where to resume.',
 inspect:[['Wire fragment','id: 41\ndata: East\ndata: 9\n\n: keepalive\n\nid: 42\ndata: West\n[connection drops before blank line]'],['Replay contract','Send last completed ID. The server may repeat that ID, then replays later scores. IDs are unique strings for this game.'],['Scoreboard','Custom reader, one game. Each accepted event must update the board once. First two scores are East 9 and West 7.']],
 fix:[
  ['At disconnect','Emit one East\\n9 event and discard the incomplete block',['Emit East and 9 separately','One score becomes two unrelated updates.'],['Commit 42 after its id line','The West score lacks its final data and boundary.']],
  ['Recovery','Last-Event-ID: 41 and ignore already applied game/ID pairs',['Last-Event-ID: 42 and ignore repeats','A server starting after 42 can omit West.'],['Last-Event-ID: 41 and apply every replay','A repeated 41 counts East twice.']]
 ],
 verify:['Split every line across reads, disconnect before the blank line and replay 41 and complete 42, checking two scores','Count id lines in the first stream','Reconnect with an empty scoreboard only'],
 debrief:'Transport resumption and applying a score are separate duties. If the board must survive a process restart too, persist the applied ID with the score change.',
 recall:['What dispatches a complete SSE block with data fields?','A blank line. A connection ending halfway through the block does not complete it.'],
 ref:['WHATWG • Server-sent events','https://html.spec.whatwg.org/multipage/server-sent-events.html']
},
{
 id:'api-protobuf', title:'Old parcels acquire new gate codes', topic:'Protocol Buffers', stage:4,
 brief:'Archived binary messages from retired scanners display a route label in the new gate field. Plan a schema correction while old readers still handle parcel IDs.',
 lesson:'A protobuf binary message identifies fields by number and wire type. Names in source files do not distinguish two string fields using the same tag. Reserving a retired number prevents future schema authors from assigning it again.',
 inspect:[['Legacy proto3','message Parcel {\n  string id = 1;\n  string route = 2;\n}'],['Unreleased draft','message Parcel {\n  string id = 1;\n  string gate = 2;\n}'],['Migration','No draft messages stored. Tags 3–9 unused.\nRetire route completely and reserve its name too. Existing id must round-trip.']],
 fix:[
  ['Revised definition','Keep id = 1, add string gate = 3',['Keep gate = 2 with a new source name','Old route bytes still land in gate.'],['Move id to 3 and place gate at 1','Old IDs are reinterpreted as gates.']],
  ['Retirement declaration','reserved 2; reserved "route";',['reserved "route"; only','A different field name can still claim tag 2.'],['reserved 3 to 9;','The new gate cannot use tag 3 and tag 2 remains exposed.']]
 ],
 verify:['Read an archived parcel with the new schema and a new parcel with the old schema, checking IDs and absent cross-mapped strings','Compare source field names','Encode and decode only the new schema'],
 debrief:'A new reader sees an empty default gate on an old proto3 record. Test binary and JSON bridges separately because field names can matter in text formats.',
 recall:['Why reserve a retired protobuf field number?','Old stored messages may still contain it. Reuse can give those bytes an unintended meaning.'],
 ref:['Protocol Buffers • Updating messages','https://protobuf.dev/programming-guides/proto3/']
},
{
 id:'api-sunset', title:'Move the final three export clients', topic:'API retirement', stage:4,
 brief:'A local service will retire a single legacy export route. Choose the earliest safe cutover after a full comparison period, keeping rollback available and unrelated routes unchanged.',
 lesson:'Deprecation announces that use is discouraged from a stated time. Sunset signals when a resource is expected to become unavailable. These fields do not switch a client to a replacement or, by themselves, describe its data model.',
 inspect:[['GET /v1/export','Deprecation: @1735689600  (1 Jan 2025 UTC)\nSunset: Sat, 01 Feb 2025 00:00:00 GMT\nScope limited to this route.'],['Parallel run','v1 codes "009", "042". v2 adapter drops zeros until 20 Jan 00:00 UTC. All three clients compare correctly from then onward.'],['Change policy','Require 7 complete matching days before cutover and 3 full days of working rollback afterward. Other v1 routes have separate owners.']],
 fix:[
  ['UTC cutover at midnight','27 January',['26 January','Only six complete days match.'],['30 January','Only two full days of rollback remain before sunset.']],
  ['Release control','Switch only export clients, compare exact strings and retain the v1 fallback for the window',['Switch all v1 traffic through the adapter','Other routes have separate contracts.'],['Compare numeric codes and retire the old client immediately','Numeric equality hides the original bug and rollback is lost.']]
 ],
 verify:['Compare all three exports over seven days and rehearse a client-level rollback before the deadline','Confirm the deprecation date passed','Check aggregate record counts after migration'],
 debrief:'January 27 through 30 gives three complete days with a working fallback and two days of margin. A new mismatch would restart the comparison period and require a schedule review.',
 recall:['Does the HTTP Deprecation date itself specify when a route will stop responding?','No. Sunset is the separate signal for anticipated unavailability.'],
 ref:['IETF • Deprecation and Sunset','https://www.rfc-editor.org/rfc/rfc9745.html']
}
]);

// Protocol exercises pin the 2025-11-25 specification. Local policies appear in the evidence.
casesFor('mcp', [
{
 id:'mcp-prompt-menu', title:'Restore the shift handoff command', topic:'MCP prompts', stage:1,
 brief:'A technician selects Shift Handoff from a menu. The local client reports an unknown name. Load the template for shift 07 and let the technician review it before use.',
 lesson:'A prompt definition can have a human-facing title and a machine name. prompts/get uses the name and a map of string arguments. Its result contains messages that the host can present for review.',
 inspect:[['prompts/list','{"prompts":[{"name":"handoff","title":"Shift Handoff","arguments":[{"name":"shift","required":true}]}]}'],['Trace','prompts/get params={"name":"Shift Handoff","arguments":{"id":7}}\nerror -32602'],['Roster','Shift codes are two characters. 07 is the morning shift.\nNo model call is needed to preview.']],
 fix:[
  ['Lookup','prompts/get with name handoff',['prompts/get with name Shift Handoff','The label is absent from the server name index.'],['tools/call with name handoff','There is no tool by that name.']],
  ['arguments','{"shift":"07"}',['{"shift":"7"}','The server expects a two-character code.'],['{"id":"07"}','The required shift argument is missing.']]
 ],
 verify:['Select the menu item, inspect returned messages for 07 and confirm no automatic model call','Compare the menu title','Check that prompts/list succeeds'],
 debrief:'Bind the selection to its machine name when building the menu. The title can then change or be translated without breaking retrieval.',
 recall:['What does prompts/get return to an MCP host?','The selected prompt’s messages, which the host can preview before using them.'],
 ref:['MCP • Prompts','https://modelcontextprotocol.io/specification/2025-11-25/server/prompts']
},
{
 id:'mcp-liveness', title:'A healthy connection looks offline', topic:'MCP ping', stage:1,
 brief:'A server checks whether a desktop client is alive while an index operation runs. The client receives the probe but the server times out.',
 lesson:'Either peer can send an MCP ping request. The receiver replies promptly with an empty result object and the original request ID. A notification has no ID and receives no RPC reply.',
 inspect:[['Incoming','{"jsonrpc":"2.0","method":"ping","id":"08"}'],['Outgoing','{"jsonrpc":"2.0","method":"notifications/pong"}\nNo other response for 3 seconds.'],['Dispatcher','UI worker busy for 5 s.\nServer probe expires after 2 s. I/O dispatcher is free.']],
 fix:[
  ['Response fields after jsonrpc','"id":"08","result":{}',['"id":8,"result":{}','Number 8 does not match the string 08.'],['"method":"pong","id":"08"','A new request cannot settle the pending ping.']],
  ['Schedule','Reply in the I/O dispatcher',['Wait until the UI worker finishes','Five seconds exceeds the two-second limit.'],['Reply after the next inbound ping','The first probe can time out before another arrives.']]
 ],
 verify:['Hold the UI busy for five seconds and trace a correlated response within two seconds','Run ping while idle only','Check for any outgoing bytes'],
 debrief:'Separating short protocol work from long rendering tasks avoids false disconnects. A successful ping establishes responsiveness, while index correctness still needs a separate check.',
 recall:['What result should a peer return to an MCP ping?','An empty result object with the same JSON-RPC ID.'],
 ref:['MCP • Ping','https://modelcontextprotocol.io/specification/2025-11-25/basic/utilities/ping']
},
{
 id:'mcp-binary', title:'The sensor dump displays as letters', topic:'Binary resources', stage:1,
 brief:'An MCP viewer shows four letters where a technician expects three raw sample bytes. Repair the preview without changing ordinary text notes.',
 lesson:'A resource content entry can carry text directly or carry binary data as a base64 string in blob. Encoding binary as text makes it possible to transport it in JSON. The application must restore bytes before interpreting the format.',
 inspect:[['Entry A','{"uri":"bench://samples/4","mimeType":"application/octet-stream","blob":"AAH/"}'],['Entry B','{"uri":"bench://notes/4","mimeType":"text/plain","text":"AAH/"}'],['Reference','Sample 4 hex: 00 01 FF\nThe note should literally say AAH/.']],
 fix:[
  ['Select decoder by','Presence of the blob field',['Whether the value looks like base64','The note happens to look encoded too.'],['Length divisible by four','Both examples have the same length.']],
  ['Binary display path','Base64 decode once, then format bytes as hex',['Show UTF-8 bytes of the JSON string value','The encoded letters produce 41 41 48 2F.'],['Decode bytes as UTF-8 text first','FF is not a valid standalone UTF-8 byte.']]
 ],
 verify:['Open both entries and compare three sample bytes and the unchanged four-character note','Confirm the payload is valid JSON','Count visible characters in the raw response'],
 debrief:'The field identifies the transport encoding. The MIME type helps select a viewer after decoding. Keep arbitrary bytes out of text conversions.',
 recall:['Which field carries base64 data in a binary MCP resource entry?','blob. A text field already carries the text itself.'],
 ref:['MCP • Resource contents','https://modelcontextprotocol.io/specification/2025-11-25/server/resources']
},
{
 id:'mcp-loglevel', title:'Trim the console without losing warnings', topic:'MCP logging', stage:1,
 brief:'The operator panel is buried under routine log traffic. Configure the local server to stop transmitting notices and lower levels while retaining warnings and worse.',
 lesson:'A server can advertise logging and accept logging/setLevel. The selected level is a minimum severity. Log messages arrive as notifications and do not occupy a request slot.',
 inspect:[['Capabilities','{"logging":{},"tools":{}}'],['Severity order','debug < info < notice < warning < error < critical < alert < emergency'],['Wire sample','notifications/message\nlevels in order: info, warning, notice, error\nAll four currently reach the client.']],
 fix:[
  ['Control','Send logging/setLevel as a request',['Send a notifications/message event','A log entry does not configure the sender.'],['Filter the display only','Low-level messages still cross the connection.']],
  ['params.level','warning',['notice','Routine notices still arrive.'],['error','Warnings are hidden too.']]
 ],
 verify:['Replay the four messages and inspect the wire for exactly warning and error after the setting succeeds','Count visible panel rows','Check for a logging capability only'],
 debrief:'The setting request receives a response. Subsequent log notifications require none. Restoring a lower threshold during diagnosis increases traffic again.',
 recall:['What does the MCP logging level warning retain?','Warning and higher severities, including error and critical.'],
 ref:['MCP • Logging','https://modelcontextprotocol.io/specification/2025-11-25/server/utilities/logging']
},
{
 id:'mcp-progress', title:'Separate two progress bars', topic:'MCP progress', stage:2,
 brief:'Two parallel imports share a progress bar and one bar jumps back to zero at a phase change. Keep each request visible through its real completion.',
 lesson:'A caller can supply an active-request-unique progressToken in params._meta. Notifications echo that token with increasing progress values. The total is optional and a notification cannot replace the final RPC response.',
 inspect:[['Outgoing','id 12 import A, progressToken "load"\nid 13 import B, progressToken "load"'],['Units','A reads 4 pages then validates 2 pages.\nB reads 3 pages. Each page counts as one step.'],['UI trace','load 1, 2, 1, 3, 4, 1\nUI closes whenever it sees progress equal total.']],
 fix:[
  ['Token routing','Use load-A and load-B mapped to their respective requests',['Use load plus the latest visible request','Interleaved notifications can land on either bar.'],['Route by notification id','Notifications do not carry a request id field.']],
  ['A validation phase','Report 5 then 6 of 6 and wait for the RPC result',['Restart at 1 of 2 with load-A','Progress goes backward within the same request.'],['Close the request at 4 of 4','Two validation steps and any final failure are lost.']]
 ],
 verify:['Interleave both runs and return a final validation error after A reaches 6, checking each bar and result','Watch one import finish','Compare only the final percentage'],
 debrief:'Progress data is optional. Keep the real response handler active even when no progress events arrive or a bar already shows 100 percent.',
 recall:['Where does the caller place an MCP progress token?','In params._meta.progressToken. It must be unique among active requests.'],
 ref:['MCP • Progress','https://modelcontextprotocol.io/specification/2025-11-25/basic/utilities/progress']
},
{
 id:'mcp-cancel-race', title:'Stop one search without closing the other', topic:'MCP cancellation', stage:2,
 brief:'A technician closes a slow search tab. Keep the neighboring search running and prevent a late response from reopening the dismissed result.',
 lesson:'For an ordinary in-flight request, its sender can issue notifications/cancelled with the original requestId. Completion can race that notification. The peer may have already finished, so the sender should ignore a late result.',
 inspect:[['Pending client calls','RPC id 31: parts, progressToken "a"\nRPC id 32: manuals, progressToken "b"\nNeither uses tasks.'],['Operator event','Close parts tab. Keep manuals.'],['Race trace','t=30 operator closes tab\nt=31 reply for 31 arrives\nt=35 reply for 32 arrives']],
 fix:[
  ['Outbound action','notifications/cancelled with params.requestId 31',['notifications/cancelled with params.requestId "a"','The progress token is not the request ID.'],['Close the transport','The manuals tab loses its pending call too.']],
  ['Local handling','Retire 31 immediately and still resolve 32',['Wait for a cancellation acknowledgment','A notification has no RPC response.'],['Render every successful result','The late parts reply reopens the closed tab.']]
 ],
 verify:['Race a late 31 against 32 and repeat with no response for 31, checking both tab states','Check only whether the server saw a message','Run with no overlapping calls'],
 debrief:'Cancellation expresses intent and cannot guarantee that work was undone. Track retired IDs long enough to discard late results and never reuse request IDs within the session.',
 recall:['Which identifier goes in notifications/cancelled for a normal MCP call?','The original RPC request ID, preserving its value and type.'],
 ref:['MCP • Cancellation','https://modelcontextprotocol.io/specification/2025-11-25/basic/utilities/cancellation']
},
{
 id:'mcp-resource-watch', title:'The runbook title stayed the same', topic:'MCP subscriptions', stage:2,
 brief:'An open procedure never changes when an editor replaces its contents. Refresh only the displayed document on change and avoid polling.',
 lesson:'Resource list changes concern discovery. Subscriptions concern particular resources. An updated notification carries a URI, which can be used to read current contents again.',
 inspect:[['Server','resources: {subscribe:true, listChanged:true}\nbench://guide/2 currently open at revision 4.'],['Client','Handles notifications/resources/list_changed by refreshing sidebar.\nNo active subscriptions.'],['Editor','Revision 5 replaces text at the same URI.\nNo title, URI or catalog membership changes.']],
 fix:[
  ['While guide is open','Subscribe with resources/subscribe for bench://guide/2',['Wait for resources/list_changed only','The catalog may stay unchanged.'],['Subscribe to bench://guide/','The fixture accepts only exact resource URIs.']],
  ['On matching notifications/resources/updated','Issue resources/read and render its current revision',['Render params.text','The notification contains a URI without a replacement body.'],['Refresh resources/list only','The sidebar still shows the same title.']]
 ],
 verify:['Change the body at the same URI, verify revision 5 and confirm a different URI triggers no read','Rename the guide','Check the server capability flag'],
 debrief:'Subscribe before the initial read to reduce the chance of missing a change during opening. Unsubscribe when the last viewer closes, and guard against late read responses.',
 recall:['What is the difference between resources/list_changed and resources/updated?','One signals discovery changes. The other identifies content to refresh for a subscription.'],
 ref:['MCP • Resource subscriptions','https://modelcontextprotocol.io/specification/2025-11-25/server/resources']
},
{
 id:'mcp-complete', title:'Autocomplete offers the wrong campus', topic:'MCP completions', stage:2,
 brief:'A prompt form suggests West campus rooms after East has been selected. Supply the missing context without retrieving the unfinished prompt.',
 lesson:'completion/complete identifies a prompt or resource template, the argument being edited and its current partial value. For dependent fields the caller can include earlier selections in context.arguments.',
 inspect:[['Prompt','name: reserve_lab\narguments: campus, room\nServer capabilities: prompts and completions'],['Form','campus already selected: east\nroom being typed: "L"\nEast: L1,L2    West: L7'],['Trace','ref={"type":"ref/prompt","name":"reserve_lab"}\nargument={"name":"room","value":"L"}\nvalues=["L1","L2","L7"]']],
 fix:[
  ['Method and reference','completion/complete for ref/prompt reserve_lab',['prompts/get with room L','The form is incomplete and needs suggestions.'],['completion/complete for ref/resource reserve_lab','This name describes a prompt, not a resource template.']],
  ['Preserve partial room and add','context.arguments = {"campus":"east"}',['context.arguments = {"room":"L"}','The server still lacks a campus.'],['argument.value = "east"','The room search prefix is overwritten.']]
 ],
 verify:['Type L under East and West in turn and compare exact suggestion lists without a prompt fetch','Complete campus only','Check that L1 appears somewhere'],
 debrief:'Treat prior arguments as part of any completion cache key. Reusing results based only on the room prefix recreates the original bug when a user switches campuses.',
 recall:['How can an MCP completion request carry an earlier form choice?','Put already resolved values in params.context.arguments.'],
 ref:['MCP • Completion','https://modelcontextprotocol.io/specification/2025-11-25/server/utilities/completion']
},
{
 id:'mcp-revision', title:'The build number leaked into a header', topic:'MCP versions', stage:2,
 brief:'A Streamable HTTP client initializes but subsequent calls fail on a compatible server. Preserve the negotiated revision and handle an incompatible second server cleanly.',
 lesson:'An implementation’s software version and its MCP protocol revision serve different purposes. The server returns its chosen protocolVersion during initialization. A compatible HTTP client sends that revision on subsequent requests.',
 inspect:[['Client','clientInfo.version = 4.2.0\nSupported revisions: 2025-11-25 and 2025-06-18\nRequests 2025-11-25.'],['Server A','initialize result.protocolVersion = 2025-06-18\nNext POST: MCP-Protocol-Version: 4.2.0 → 400'],['Server B','initialize result.protocolVersion = 2024-11-05\nNo compatible decoder is installed.']],
 fix:[
  ['Server A header','MCP-Protocol-Version: 2025-06-18',['MCP-Protocol-Version: 2025-11-25','That was proposed but not negotiated.'],['MCP-Protocol-Version: 4.2.0','The build number is not a protocol revision.']],
  ['Server B','Disconnect and report unsupported revision',['Reuse the revision negotiated with A','Each connection negotiates separately.'],['Continue using the oldest installed decoder','Even that decoder targets a different revision.']]
 ],
 verify:['Capture A’s next two requests and confirm B receives no normal operations','Compare software build numbers','Check A’s initialization response only'],
 debrief:'Store the selected revision per connection. Also check negotiated feature flags before using optional capabilities within that revision.',
 recall:['What determines the MCP-Protocol-Version HTTP header after initialization?','The supported protocol revision negotiated for that connection.'],
 ref:['MCP • Version negotiation','https://modelcontextprotocol.io/specification/2025-11-25/basic/lifecycle']
}
]);

casesFor('mcp', [
{
 id:'mcp-roots', title:'The workspace changed under the indexer', topic:'MCP roots', stage:3,
 brief:'A local indexer keeps returning results from the previous workspace after the user selects another folder with the same display name. Scope future searches to the current selection.',
 lesson:'The client can expose roots as file URIs and announce a change. A roots/list_changed notification signals that the list needs refreshing. Root names are optional labels. Filesystem access still depends on actual OS permissions and host policy.',
 inspect:[['Client capabilities','roots: {listChanged:true}\nBoth eligible workspaces have display name Lab.'],['Timeline','Old URI file:///demo/east\nClient → server notifications/roots/list_changed\nNext tools/call requests a search.'],['Current root','roots/list would return file:///demo/west\nCache key currently equals display name.']],
 fix:[
  ['When notified','Invalidate old scope, then request roots/list from client during the next search before scanning',['Read a replacement URI from the notification','The change signal carries no replacement list.'],['Ask the server for resources/list','Server resources are a different catalog.']],
  ['Index selection','Use current root URIs and discard removed-root hits',['Keep entries matching the label Lab','Two different folders share that label.'],['Append the new root to every prior root','East results remain visible after removal.']]
 ],
 verify:['Switch east to west with identical labels and verify west-only results, then test an empty root list','Rename the display label','Check access to the east folder outside the host'],
 debrief:'Mark stale work before issuing another search. If indexing happens asynchronously, tag pending results with the active workspace generation so an earlier run cannot refill the new cache.',
 recall:['Why are MCP root display names unsuitable as unique workspace keys?','Names can be absent or repeated. Use current root URIs in the appropriate connection scope.'],
 ref:['MCP • Roots','https://modelcontextprotocol.io/specification/2025-11-25/client/roots']
},
{
 id:'mcp-http-shapes', title:'One endpoint, three reply paths', topic:'Streamable HTTP', stage:3,
 brief:'A client tries to parse every successful POST as JSON. Initialization works but sending the readiness notification fails and longer operations lose their result.',
 lesson:'In MCP Streamable HTTP a POST carries one JSON-RPC message. An accepted notification or response receives an empty HTTP 202. For a request the server can return one JSON object or an event stream containing the eventual RPC reply.',
 inspect:[['Current headers','POST /mcp\nContent-Type: application/json\nAccept: application/json'],['Trace','notifications/initialized → 202 empty → parse error\ntools/list → application/json\ntools/call → text/event-stream'],['Long call','First message is progress. Final message is the result for id 19. Protocol version and session headers are correct.']],
 fix:[
  ['POST Accept','application/json, text/event-stream',['text/event-stream only','The short operation uses an ordinary JSON reply.'],['application/json only','The client must also advertise the stream format.']],
  ['Dispatcher','Handle empty 202 for notifications, branch on response media type for requests',['Decode the first SSE message as the result','Progress arrives before the reply for 19.'],['Wait for an RPC reply to the notification','A notification has no RPC response.']]
 ],
 verify:['Replay empty, JSON and streamed responses, checking progress and exactly one completion for 19','Test only the initial POST','Check that all HTTP statuses are 2xx'],
 debrief:'The HTTP response and a JSON-RPC result are different things. On a stream, dispatch each protocol message by shape and match responses to pending request IDs.',
 recall:['What HTTP response acknowledges an accepted MCP notification POST?','202 Accepted with no body under Streamable HTTP.'],
 ref:['MCP • Transports','https://modelcontextprotocol.io/specification/2025-11-25/basic/transports']
},
{
 id:'mcp-dual-output', title:'One tool produces two stock counts', topic:'Structured tool results', stage:3,
 brief:'The inventory plugin serves a legacy text panel and a newer structured dashboard. They disagree on available kits. Preserve both clients and enforce the advertised output schema.',
 lesson:'A tool with an outputSchema must produce matching structured results on success. structuredContent carries a JSON object. A serialized JSON text block can support older clients and should describe the same result.',
 inspect:[['Definition','outputSchema requires kits as integer >= 0.\nThe legacy panel parses the first text block as JSON.'],['Storage','Shelf 1: 4 kits\nShelf 2: 3 kits\nBoth are available.'],['Result','structuredContent = {"kits":"7"}\ncontent[0].text = {"kits":4} (serialized)\nDashboard rejects string.']],
 fix:[
  ['Canonical value','Validate {"kits":7} against outputSchema',['Validate {"kits":"7"}','A numeric-looking string still fails integer validation.'],['Validate {"kits":4}','The count omits shelf 2.']],
  ['Compatibility path','Serialize the same validated object into a text block',['Emit text "7 kits available"','The old panel expects a JSON object.'],['Drop content and return only structuredContent','The older client has no usable text result.']]
 ],
 verify:['Compare parsed text to the structured object, verify 7 and reject an injected negative count','Check that content is nonempty','Inspect only the count on shelf 1'],
 debrief:'A single source of truth avoids the drift caused by separate calculations. Schema validation catches a type error, while a fixture with a known total catches incorrect arithmetic.',
 recall:['What does checking an MCP output schema fail to prove about a valid count?','A well-typed count can still be wrong. Test it against known source records.'],
 ref:['MCP • Structured content','https://modelcontextprotocol.io/specification/2025-11-25/server/tools']
},
{
 id:'mcp-form-outcome', title:'Closing the dialog books a room', topic:'MCP elicitation', stage:3,
 brief:'During a local booking request the user closes a room picker. The simulator books the first room anyway. Keep a dismissed choice distinct from an explicit refusal in the audit.',
 lesson:'Form elicitation can return accept with submitted content, decline for an explicit refusal or cancel for dismissal. These outcomes arrive inside a successful RPC exchange. Only valid submitted data can satisfy this booking rule.',
 inspect:[['Capabilities','Client supports elicitation.form.\nServer requests a required room string with enum ["L1","L2"].'],['Broken handler','room = response.content?.room ?? "L1"\nreserve(room)'],['Trace','Escape → {"action":"cancel"}\nNo → {"action":"decline"}\nSubmit → {"action":"accept","content":{"room":"L2"}}']],
 fix:[
  ['Reservation gate','Require accept and a room matching the requested schema',['Use any successful RPC result','Dismissal and refusal both arrive as valid responses.'],['Reserve unless action is decline','Escape would still book L1.']],
  ['Other outcomes','Record declined or dismissed separately with no reservation',['Mark both outcomes declined','The audit claims an explicit decision after Escape.'],['Retry the picker immediately until accept','The user cannot end the flow without a booking.']]
 ],
 verify:['Replay all three outcomes plus an invalid accepted L9 and check only L2 was reserved','Check that the picker opens','Submit the first valid room'],
 debrief:'Return the no-booking outcome to the originating request and keep each decision tied to that request. A malformed accept also needs a visible validation failure.',
 recall:['How do decline and cancel differ in MCP elicitation?','Decline is an explicit refusal. Cancel means the interaction ended without that choice.'],
 ref:['MCP • Elicitation responses','https://modelcontextprotocol.io/specification/2025-11-25/client/elicitation']
},
{
 id:'mcp-linked-result', title:'Open the report missing from the catalog', topic:'MCP resource links', stage:3,
 brief:'A report generator returns a temporary link. The host hides it because the discovery catalog lists only permanent guides. Allow an explicit preview from the originating lab server.',
 lesson:'An MCP tool can return a resource_link describing a resource without embedding its contents. A tool-linked resource need not appear in resources/list. A host still decides when and how to fetch it.',
 inspect:[['Tool result','Server East, type resource_link\nuri bench://reports/43, name Daily, mimeType text/plain'],['Discovery','East resources/list: bench://guides/index\nWest also uses the bench scheme. Both support resources/read.'],['Host policy','On explicit Preview, permit bench report reads only from the connection that returned the link. No background downloads.']],
 fix:[
  ['Display','Keep the permitted link with its source connection until selected',['Require catalog membership','The temporary report stays hidden.'],['Fetch every tool link on receipt','The operator never chose Preview.']],
  ['On Preview','East resources/read with bench://reports/43',['Open the URI in the system browser','The lab scheme is served through this MCP connection.'],['Use the first connected bench server','West can resolve the same string to a different report.']]
 ],
 verify:['Connect West first, generate on East and verify no read before Preview and one East read afterward','Compare catalog lengths','Search for Daily on both servers'],
 debrief:'A resource link is a reference. An embedded resource already carries its content. Retain the source and show a useful message if the temporary report expires before selection.',
 recall:['Must an MCP resource_link from a tool be discoverable through resources/list?','No. A tool can link a resource outside the regular catalog.'],
 ref:['MCP • Tool resource links','https://modelcontextprotocol.io/specification/2025-11-25/server/tools']
},
{
 id:'mcp-overlap', title:'Two connectors both offer lookup', topic:'MCP routing', stage:3,
 brief:'A host aggregates two lab servers whose tool names and titles match. A timetable request occasionally returns a stock record when connection order changes.',
 lesson:'A tools/call request uses the name advertised by the selected server. A host can create local aliases to keep independently discovered catalogs distinct. Those aliases must resolve back to both the connection and original tool name.',
 inspect:[['Timetable connector','Local registration T, name lookup, title Find\nInput {"code":"A9"} → Room 7'],['Parts connector','Local registration P, name lookup, title Find\nInput {"code":"A9"} → 23 units'],['Host','Both report serverInfo.name "Lab". registry[tool.name] = connection\nOperator selects T.lookup.']],
 fix:[
  ['Registry key','Stable local registration plus advertised tool name',['serverInfo.name plus tool name','Both still map to Lab.lookup.'],['Tool name plus input schema','The input shape also matches.']],
  ['Dispatch T.lookup','Send name lookup over T',['Send name T.lookup over T','The local alias is absent from T’s catalog.'],['Try P first and retry T only on failure','P returns valid stock data for A9.']]
 ],
 verify:['Reverse connection order and confirm both A9 results, then remove T and check its alias becomes unavailable','Check a code unique to T','Count tools before merging'],
 debrief:'Preserve the selected origin through discovery, presentation and dispatch. Retiring a connection should retire its aliases instead of silently sending them to another server.',
 recall:['What must a local alias for an aggregated MCP tool resolve to?','The intended server connection and its original advertised tool name.'],
 ref:['MCP • Tool names and calls','https://modelcontextprotocol.io/specification/2025-11-25/server/tools']
}
]);

casesFor('mcp', [
{
 id:'mcp-stream-recovery', title:'Recover the right event stream', topic:'MCP resumption', stage:4,
 brief:'Two tool calls stream progress in one live session. Stream A disconnects after a preview was generated. Recover its result without rerunning the tool or disturbing stream B.',
 lesson:'In resumable Streamable HTTP, an SSE event ID is a replay position for its stream. A client resumes by GET with Last-Event-ID, even if the original stream began with POST. JSON-RPC IDs still identify the eventual replies.',
 inspect:[['Session','Endpoint /mcp, session demo7, negotiated 2025-11-25.\nFixture retains both event histories.'],['Timeline','POST A id 21, last received event a-5, disconnected.\nPOST B id 22, last received event b-9, still open.'],['Retained history','a-6 result for 21\nb-10 result for 22\nCurrent reconnect code stores one last event per session.']],
 fix:[
  ['Resume A with session and version headers','GET /mcp, Accept text/event-stream, Last-Event-ID a-5',['GET /mcp with Last-Event-ID b-9','This cursor belongs to B.'],['POST tools/call with a fresh request ID','The preview is generated again.']],
  ['Replay and dispatch','Replay only A after a-5 and resolve 21, keep 22 on B',['Replay both streams on the new connection','B receives its reply through the wrong stream and risks duplicate delivery.'],['Match the reply to RPC id 5','The event position is independent of RPC numbering.']]
 ],
 verify:['Drop A while B advances and assert two original tool executions, one reply per ID and no B replay on A','Reconnect with only one active call','Check session continuity only'],
 debrief:'Session state identifies the conversation. A stream cursor identifies where to continue delivery. A request ID identifies the pending operation. Keep all three roles separate.',
 recall:['Which HTTP method resumes a resumable MCP SSE stream originally opened by POST?','GET at the MCP endpoint with that stream’s Last-Event-ID.'],
 ref:['MCP • Resumability','https://modelcontextprotocol.io/specification/2025-11-25/basic/transports']
},
{
 id:'mcp-task-result', title:'Recover the overnight conversion result', topic:'Experimental MCP tasks', stage:4,
 brief:'A client using the experimental 2025-11-25 tasks feature displays a task record as a finished conversion. Keep the UI responsive and recover the underlying tool result even if status notifications never arrive.',
 lesson:'A task-augmented request can return task metadata before work completes. tasks/get reports state. tasks/result returns the underlying operation result and can block until a terminal state. Status notifications are optional.',
 inspect:[['Negotiation','Both fixtures support this task flow and tools/call augmentation. Server also advertises tasks.cancel.'],['Initial response','RPC id 60, taskId "convert-2", status working\npollInterval 2000 ms, ttl 60000 ms'],['Local policy','Show status every 2 seconds while working. No notifications in this test.\nState changes to completed at t=5 s.']],
 fix:[
  ['Watch conversion','Call tasks/get with taskId convert-2 at 2, 4 and 6 s',['Wait for notifications/tasks/status','This server emits none.'],['Repeat tools/call every 2 s','Each new submission starts another conversion.']],
  ['After completed','Request tasks/result for convert-2 and handle the tool result',['Read content from the status record','Task metadata has no converted file content.'],['Request tasks/result with taskId "60"','60 identifies the initial RPC, not the assigned task.']]
 ],
 verify:['Suppress notifications, verify one conversion and check its returned artifact, then repeat with a terminal tool failure','Check only that working appears','Wait until the task expires'],
 debrief:'The 6-second poll sees the transition. Fetch the result while it is retained. An explicit stop for a running augmented task uses tasks/cancel when supported.',
 recall:['Which experimental MCP task method retrieves the underlying operation result?','tasks/result with the assigned taskId. tasks/get retrieves task status.'],
 ref:['MCP • Tasks in 2025-11-25','https://modelcontextprotocol.io/specification/2025-11-25/basic/utilities/tasks']
},
{
 id:'mcp-sampling-matrix', title:'One server, three sampling clients', topic:'MCP sampling', stage:4,
 brief:'A report tool can request a draft from the client during a live call. Use the richest supported mode for each simulated client and a fixed local template when sampling is unavailable or declined.',
 lesson:'Basic sampling lets a server request sampling/createMessage from a supporting client. Tool-enabled sampling requires the nested sampling.tools capability. Ordinary tools exposed by the server do not establish that client capability.',
 inspect:[['Client capabilities','A {}\nB {"sampling":{}}\nC {"sampling":{"tools":{}}}'],['Server','Advertises tools on all three connections.\nOffers a read-only local glossary in tool-enabled drafts.'],['Lab policy','No real model calls. Mock client can accept or reject. A rejection ends sampling for that request. Never share another client’s report.']],
 fix:[
  ['Route A and B','A template, B plain sampling without tools or toolChoice',['A plain sampling, B glossary sampling','Both clients lack the capability each route needs.'],['A and B templates only','B supports a plain draft and the policy requests that mode.']],
  ['Route C','Offer glossary in sampling, use template if declined',['Use tool-enabled sampling on all connections after C connects','Capabilities belong to each connection separately.'],['Retry a rejected glossary request as plain sampling','The rejection ends sampling for that report.']]
 ],
 verify:['Run all three in scrambled connection order and reject C once, checking payloads, fallback and call counts','Inspect only the server tools list','Try C with acceptance only'],
 debrief:'A capability allows a request shape. It does not guarantee user approval or a particular model. The local template keeps the report usable without another request.',
 recall:['What must a client advertise for tools in an MCP sampling request?','sampling.tools. Basic sampling alone is insufficient.'],
 ref:['MCP • Sampling with tools','https://modelcontextprotocol.io/specification/2025-11-25/client/sampling']
},
{
 id:'mcp-duplex', title:'A server question deadlocks the client', topic:'Bidirectional JSON-RPC', stage:4,
 brief:'A stdio host freezes while waiting for a tool result. The server asks the client a question during the call. Keep the connection responsive and finish the original request once.',
 lesson:'JSON-RPC peers can both issue requests. In MCP each requester maintains unique IDs within the session. Opposite directions can use the same ID. A method and ID identify an incoming request, while a result or error answers a previous request.',
 inspect:[['Trace','Client → server id 8 tools/call\nServer → client id 8 roots/list\nBoth sides wait. Client advertises roots.'],['Dispatcher','If id is pending, wait for result field.\nReader stops here until the tool finishes.'],['Fixture','Client approved only file:///sandbox/demo.\nServer cannot finish the tool without roots. Neither requester used id 8 previously.']],
 fix:[
  ['Classify','Inspect message shape and direction before pending-ID lookup',['Treat every inbound 8 as the tool result','roots/list has a method and expects an answer.'],['Reject both IDs as duplicates','Different requesters can each issue their own 8.']],
  ['Unblock','Reply to roots/list with id 8, keep reading until the tool reply arrives',['Answer roots/list with fresh id 9','The server keeps waiting for 8.'],['Queue roots/list until tools/call returns','Each side waits for the other.']]
 ],
 verify:['Replay equal IDs in both directions, interleave a ping and verify roots, ping and final result are each answered once','Use a server that never requests roots','Change the tool ID without changing the dispatcher'],
 debrief:'One continuous reader can dispatch incoming requests and resolve outbound calls independently. Use a fresh local request ID for each later request, even after a result is complete.',
 recall:['Why can an incoming MCP message with a pending ID still need a reply?','It can be a request from the opposite peer. Inspect method versus result or error.'],
 ref:['MCP • Base protocol messages','https://modelcontextprotocol.io/specification/2025-11-25/basic']
},
{
 id:'mcp-refresh-race', title:'A slow read overwrites a fresh guide', topic:'Subscription races', stage:4,
 brief:'A handbook viewer still shows an old page after two rapid updates. Restore the latest contents, cap concurrency at one read per URI and avoid a read for every duplicate signal.',
 lesson:'A resource change notification can arrive while a read is running. It identifies the resource but need not include revision data. A local counter can record invalidations, allowing the client to tell whether a read started before a subsequent signal.',
 inspect:[['Timeline','t0 read X starts\nt1 update X\nt2 update X\nt3 first read returns old text\nt4 another read would return current text'],['Constraints','Active subscription to X. No version fields. Updates are delivered after each edit. The guide must not flash stale text.'],['Other tab','Y has its own active subscription. No Y update occurs.']],
 fix:[
  ['On update','Advance a per-URI generation and mark one pending refresh',['Ignore updates during an active read','The old read can become the permanent display.'],['Start a read immediately for each signal','Three reads of X can overlap.']],
  ['When a read completes','Publish only if its generation is current, otherwise discard and start one fresh read',['Render immediately then refresh if dirty','Old text flashes after the edit.'],['Drop old results and clear pending work','No reader obtains the new contents.']]
 ],
 verify:['Inject two mid-read changes, assert two total X reads with only current text rendered, and confirm Y stays idle','Send one update while idle','Inspect the number of notification messages only'],
 debrief:'The generation is a local ordering aid, not a server revision. If another update arrives during the replacement read, the same rule schedules a further refresh once the read finishes.',
 recall:['How can a client coalesce resource updates while a read is pending?','Mark the URI dirty, suppress the stale result and perform one follow-up read for the latest state.'],
 ref:['MCP • Resource updates','https://modelcontextprotocol.io/specification/2025-11-25/server/resources']
}
]);

casesFor('ai', [
{
 id:'ai-class-order', title:'A parts request lands in networking', topic:'Classifier labels', stage:1,
 brief:'After a local model update the routing service assigns plausible scores to the wrong queues. Restore the mapping without retraining.',
 lesson:'A classifier returns one score per class in a defined order. The position of the largest value identifies a column. Translating that position into a label requires the class list from the same fitted model.',
 inspect:[['Model bundle','version 5 classes_ = ["display","network","parts"]\nOutput from predict_proba.'],['Two probes','Replacement hinge → [0.03,0.05,0.92]\nDark panel → [0.88,0.10,0.02]'],['UI cache','version 4 labels = ["parts","display","network"]\nHinge goes to network. Dark panel goes to parts.']],
 fix:[
  ['Map scores through','The version 5 classes_ in stored order',['The cached UI order','Column 2 still points to network.'],['Labels sorted by queue volume','Traffic volume can change independently of the model.']],
  ['Expected labels in probe order','parts, display',['network, parts','These are the stale mappings.'],['display, network','These use lower scores than the winning columns.']]
 ],
 verify:['Replay both probes and load a deliberately mismatched model and label bundle to confirm rejection','Check both vectors sum to one','Inspect the largest score only'],
 debrief:'The ranking was intact. Shipping the classifier and label mapping as one versioned unit prevents a new model from inheriting a stale interface contract.',
 recall:['What maps a predict_proba column back to a category in a fitted scikit-learn classifier?','Its classes_ array in the original fitted order.'],
 ref:['scikit-learn • Class probabilities','https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LogisticRegression.html']
},
{
 id:'ai-tokens', title:'Drive C and drive D look identical', topic:'Text features', stage:1,
 brief:'A simple help-desk search converts tickets to word features. Make single-letter drive names searchable while treating commas and colons as separators.',
 lesson:'A word vectorizer splits text into tokens and learns a vocabulary. The standard TfidfVectorizer word pattern keeps tokens of at least two word characters. A token absent from the fitted vocabulary cannot contribute a feature.',
 inspect:[['Inputs','Drive C: full\nDrive D: full'],['Analyzer output','["drive","full"]\n["drive","full"]\nLowercasing is desired.'],['Pattern key','\\w means a word character, + means one or more, \\b marks a word boundary.\nSaved vocabulary: drive, full.']],
 fix:[
  ['Word pattern','(?u)\\b\\w+\\b',['(?u)\\b\\w\\w+\\b','Two or more characters still exclude drive letters.'],['(?u)\\S+','This keeps punctuation attached, making C: and C, different tokens.']],
  ['Deployment','Refit vocabulary and rebuild stored vectors together',['Reuse the frozen two-word vocabulary','Neither drive letter gains a feature.'],['Refit each incoming query separately','Query columns no longer share the document feature mapping.']]
 ],
 verify:['Compare analyzer tokens and confirm Drive D, full ranks D before C after rebuilding','Check the number of tickets','Test a query with no drive letter'],
 debrief:'The short tokens c and d now distinguish these records. A broader token rule can also add noise, so test unrelated tickets with single-letter abbreviations.',
 recall:['Why might a default word vectorizer drop a drive letter?','Its default word pattern requires at least two word characters.'],
 ref:['scikit-learn • TfidfVectorizer','https://scikit-learn.org/stable/modules/generated/sklearn.feature_extraction.text.TfidfVectorizer.html']
},
{
 id:'ai-output-cap', title:'Long tickets get half a summary', topic:'Generation settings', stage:1,
 brief:'A local decoder-only model gives short tickets six bullets but cuts off long ones. Offer each ticket the same maximum of 48 newly generated tokens.',
 lesson:'In this decoder-only runner max_length limits the combined prompt and continuation. max_new_tokens limits newly generated tokens. Either limit is a ceiling because the model can produce a stop token earlier.',
 inspect:[['Current settings','max_length = 160\nModel context capacity = 256 tokens\nNo padding in these single runs.'],['Measurements','A input 80 tokens, generated 44 then stopped\nB input 148 tokens, generated 12 then hit length limit'],['Product rule','Allow up to 48 new tokens. Preserve both complete prompts and allow normal early stopping.']],
 fix:[
  ['Replace current cap','max_new_tokens = 48',['max_length = 196','A can now generate up to 116 tokens.'],['max_length = 48','Both prompts already exceed that limit.']],
  ['Expected behavior','A may stop at 44, B may reach 196 total',['Force every continuation to 48','This overrides normal early stopping.'],['B remains capped at 160 total','The old combined limit has been removed.']]
 ],
 verify:['Use short and long inputs with early-stop and no-stop fixtures and count only new tokens','Compare printed character counts','Run only the short ticket'],
 debrief:'The longest input plus the new allowance fits within 256. A still longer input needs a separate context check before generation.',
 recall:['Which generation setting caps only the continuation in this decoder-only runner?','max_new_tokens. An earlier stop token can still end the answer.'],
 ref:['Hugging Face • Generation parameters','https://huggingface.co/docs/transformers/en/main_classes/text_generation']
},
{
 id:'ai-misses', title:'Find the missed equipment faults', topic:'Confusion matrices', stage:1,
 brief:'An equipment classifier reports 90% accuracy. The lab lead wants the fraction of real faults detected and the list of missed cases for review.',
 lesson:'Rows in this confusion matrix are actual labels and columns are predictions. Fault recall asks what fraction of actual faults were detected. Precision asks how many alerts corresponded to real faults.',
 inspect:[['Matrix','                 predicted\n                normal  fault\nactual normal      17      1\nactual fault        1      1'],['Disagreements','D3 actual normal, predicted fault\nD8 actual fault, predicted normal'],['Dashboard','18 correct predictions / 20 observations\nReview only overlooked faults first.']],
 fix:[
  ['Fault recall','1 / 2 = 50%',['18 / 20 = 90%','That is accuracy across both classes.'],['1 / 20 = 5%','This divides detected faults by every observation.']],
  ['First review','D8',['D3','D3 triggered an unnecessary alert.'],['D3 and D8 as misses','Only one disagreement is a missed fault.']]
 ],
 verify:['Add one correct normal prediction and confirm accuracy changes while fault recall and the miss list stay fixed','Recalculate overall accuracy only','Inspect only predicted faults'],
 debrief:'Seventeen correct normal cases dominate accuracy. Only two true faults were observed, so report the small denominator alongside the 50% result.',
 recall:['What is the denominator for fault recall?','All actual faults, including those the classifier missed.'],
 ref:['scikit-learn • Confusion matrix','https://scikit-learn.org/stable/modules/generated/sklearn.metrics.confusion_matrix.html']
},
{
 id:'ai-group-split', title:'A familiar device inflates the score', topic:'Grouped validation', stage:2,
 brief:'A fan-noise classifier must generalize to unseen laptops. Each laptop contributes many recordings across days. Redesign validation so a device never appears on both sides of a fold.',
 lesson:'Random row splits can place near-duplicate measurements from one device on both sides. GroupKFold holds out whole groups. The chosen group must represent what is new at prediction time.',
 inspect:[['Sample','device recording  day\nA      a1         Mon\nA      a2         Tue\nB      b1         Tue\nC      c1         Mon'],['Fold audit','Train includes A and C. Validation includes A and B.\nAccuracy 98% with random recordings.'],['Dataset','12 distinct devices. Three validation folds required. Every device must be held out once.']],
 fix:[
  ['Cross-validation','GroupKFold(3), groups=device',['GroupKFold(3), groups=recording','Every recording is unique, so devices can leak across folds.'],['Split by collection day','A appears on two different days.']],
  ['Fold audit','Check disjoint device sets within each split and one held-out fold per device',['Check disjoint filenames','Different filenames can represent the same laptop.'],['Require exactly equal recording counts','Unequal recordings per device can prevent equal row counts.']]
 ],
 verify:['Print train and validation devices for each fold and rerun the score with those assignments','Compare only the number of audio files','Verify that the score stays above 98%'],
 debrief:'An honest score may fall when familiar hardware no longer appears in validation. Also inspect label balance across devices before drawing conclusions from three folds.',
 recall:['What should a split group represent when evaluating on unfamiliar hardware?','The physical device, including all recordings taken from it.'],
 ref:['scikit-learn • Grouped cross-validation','https://scikit-learn.org/stable/modules/cross_validation.html#group-k-fold']
},
{
 id:'ai-triage-cutoff', title:'Fit the morning review queue', topic:'Decision thresholds', stage:2,
 brief:'An outage detector sends high-scoring tickets to a reviewer. Choose the approved threshold with the greatest fault recall that sends at most four tickets in this validation shift.',
 lesson:'A threshold converts a score to an action. Lowering it can catch more faults and generate more reviews. Count every selected row against capacity, including false alarms. Use separate data for a final score.',
 inspect:[['Validation','score  actual\n0.95   fault\n0.85   normal\n0.80   fault\n0.70   fault\n0.65   normal\n0.55   fault'],['Allowed cutoffs','0.55, 0.70 or 0.80\nRoute when score >= cutoff.'],['Review capacity','Four slots. A separate week is reserved for evaluation.']],
 fix:[
  ['Cutoff','0.70',['0.55','Six alerts exceed capacity.'],['0.80','Only two faults are found even though a fourth slot is available.']],
  ['Validation report','4 reviews, 3 of 4 faults found',['3 reviews, 2 of 4 faults found','This excludes the boundary score.'],['4 reviews, all faults found','The 0.55 fault remains outside the queue.']]
 ],
 verify:['Freeze the cutoff, test a boundary score and measure volume and recall on the reserved week','Retune on the reserved week','Inspect only false alarms'],
 debrief:'The chosen threshold fills all slots in this shift. Future volume can differ. Add an overflow plan if four is a hard daily limit.',
 recall:['Why can a threshold that met a validation capacity limit exceed it later?','The number and score distribution of future tickets can change.'],
 ref:['scikit-learn • Tuning decision thresholds','https://scikit-learn.org/stable/modules/classification_threshold.html']
},
{
 id:'ai-nucleus', title:'Recover the missing third suggestion', topic:'Nucleus sampling', stage:2,
 brief:'A local practice generator should sample from the smallest leading group of tokens whose probability reaches at least 0.80. A previous tuning change excludes the third choice.',
 lesson:'Nucleus sampling sorts candidates by probability and keeps the shortest prefix reaching top_p. A separate top_k limit can remove candidates before that rule runs. Remaining probabilities are normalized again for sampling.',
 inspect:[['Next token distribution','A 0.45   B 0.30   C 0.15   D 0.07   E 0.03'],['Settings','do_sample=true, top_p=0.80, top_k=2\nRunner uses top_k=0 to disable that filter.'],['Experiment','No other filters or temperature changes. Inspect the exact allowed set before drawing a token.']],
 fix:[
  ['Sampling settings','Disable top_k and keep top_p=0.80',['Keep top_k=2 and raise top_p to 1','C is already removed by the first filter.'],['Disable sampling and keep the thresholds','Greedy selection always takes A in this fixture.']],
  ['Expected set and probability of A','A,B,C and 0.50',['A,B and 0.60','Their original mass is only 0.75.'],['A,B,C,D and about 0.46','C already brings the cumulative mass to 0.90.']]
 ],
 verify:['Inspect allowed tokens and normalized weights, then change the distribution to test a different prefix size','Draw once and look for C','Check only the most likely token'],
 debrief:'A has weight 0.45 out of the retained 0.90. The prefix size can change at each generation step even when top_p stays fixed.',
 recall:['How does top_p choose the sample set?','It uses cumulative probability, so the number of candidates can vary.'],
 ref:['Hugging Face • Generation filters','https://huggingface.co/docs/transformers/en/main_classes/text_generation']
},
{
 id:'ai-chat-format', title:'The local assistant keeps writing as the user', topic:'Chat templates', stage:2,
 brief:'A local model repeats the question instead of starting its answer. Match the exact token pattern from the approved tokenizer fixture without manually inventing role markers.',
 lesson:'Chat templates convert role-tagged messages to the token sequence a model expects. Some templates append an assistant starter when asked to generate. Tokenizing already formatted text with extra special tokens can duplicate control markers.',
 inspect:[['Reference IDs','1 begin, 7 user, 8 end turn, 9 assistant\nExpected: [1,7,42,8,9]'],['Actual IDs','[1,1,7,42,8]\n42 is the entire test question.'],['Tokenizer','apply_chat_template(tokenize=False, add_generation_prompt=False) includes begin.\nSecond tokenize call adds begin again. This template supports an assistant starter.']],
 fix:[
  ['Template option','add_generation_prompt=True',['Keep add_generation_prompt=False','The template ends immediately after the user turn.'],['Append another user message','The next role is still a user.']],
  ['Token production','Use apply_chat_template with tokenize=True directly',['Re-tokenize rendered text with added specials','The duplicate beginning remains.'],['Remove all control IDs after formatting','The model loses both role boundaries.']]
 ],
 verify:['Compare full token IDs for one turn and a multi-turn conversation against reference fixtures','Check that the visible question survived','Count answer words'],
 debrief:'Match the template provided for the model in use. Other templates may start an answer differently, so the reference sequence matters more than any universal marker.',
 recall:['How can formatting and then tokenizing a chat add duplicate control tokens?','The template may already supply beginning or ending tokens that a second tokenizer step adds again.'],
 ref:['Hugging Face • Chat templates','https://huggingface.co/docs/transformers/en/chat_templating']
},
{
 id:'ai-pair-truncate', title:'Preserve the last word of the question', topic:'Pair tokenization', stage:2,
 brief:'A pair classifier reads a complete question followed by an optional support note. The final word of a long question vanishes, changing its meaning. Maximize retained note text.',
 lesson:'A pair tokenizer allocates capacity to both inputs plus special tokens. longest_first removes tokens from the longer sequence first. only_first and only_second restrict which sequence may be shortened.',
 inspect:[['Lengths','Question first: 26 tokens, ending in "offline"\nNote second: 12 tokens. Three special tokens required.'],['Runner','max_length=36, truncation=longest_first\nTruncates from the right.'],['Policy','Preserve every question token. Route questions that cannot fit even alone with special tokens for review.']],
 fix:[
  ['Strategy','only_second',['only_first','The important word belongs to the first input.'],['longest_first','The question remains longer throughout the five required removals.']],
  ['Retained note and overflow rule','Keep 7 note tokens, review a 34-token question',['Keep 10 note tokens, review a 34-token question','This ignores the three special tokens.'],['Keep 7 note tokens, trim longer questions to 33','The policy requires review if the question cannot fit intact.']]
 ],
 verify:['Inspect input IDs and special markers for the sample, then send a 34-token question and check review routing','Check only total tensor length','Read the note before tokenization'],
 debrief:'The note receives 36 minus 26 minus 3 tokens. Prechecking an impossible pair prevents the tokenizer from being asked to remove more note tokens than exist.',
 recall:['What does only_second protect when encoding an ordered pair?','The first sequence, provided the whole first sequence plus required special tokens fits.'],
 ref:['Hugging Face • Padding and truncation','https://huggingface.co/docs/transformers/main/en/pad_truncation']
}
]);

casesFor('ai', [
{
 id:'ai-coordinate', title:'Same vector size, unrelated neighbors', topic:'Embedding upgrades', stage:3,
 brief:'A local search update kept the old document index because the new encoder also returns 384 numbers. Restore the working search immediately and prepare a reliable migration.',
 lesson:'An embedding coordinate has meaning relative to its model and preprocessing. Equal dimensions allow arithmetic even when the learned coordinate systems differ. Some search models also use different encodings for questions and documents.',
 inspect:[['Manifest','Live documents: model A, document mode, width 384\nNew queries: model B, query mode, width 384'],['Paired benchmark','Top result correct on 50 fixed queries\nA query / A docs 42\nB query / A docs 9\nB query / B docs 45'],['Rollout','A encoder remains installed. B requires distinct query and document prefixes. Full rebuild takes an hour.']],
 fix:[
  ['Immediate action','Serve A queries against A documents',['Keep B and normalize the A vectors','Normalizing lengths does not align different coordinates.'],['Rebuild the live index one record at a time with B','The live index mixes incompatible representations.']],
  ['Migration','Stage B document vectors separately, evaluate with B queries, switch both together',['Encode B documents using query mode','The model contract uses different prefixes for documents.'],['Reuse A whenever dimensions match','The failed mixed benchmark already has matching dimensions.']]
 ],
 verify:['Replay fixed queries, force a manifest mismatch and test rolling both encoder and index back together','Verify vector width only','Compare indexing speed'],
 debrief:'Version the model, preprocessing, vector settings and document snapshot together. The 45 of 50 result supports further testing. Inspect which individual answers regressed before switching.',
 recall:['Why can equal-length embeddings from two models fail in one index?','Their coordinates can represent different learned spaces.'],
 ref:['Sentence Transformers • Semantic search','https://www.sbert.net/examples/sentence_transformer/applications/semantic-search/README.html']
},
{
 id:'ai-rerank', title:'The best guide never reaches the scorer', topic:'Two-stage retrieval', stage:3,
 brief:'A reranker cannot surface the correct docking guide. Pick the largest candidate pool that meets the latency budget and select the final two documents.',
 lesson:'A retriever cheaply proposes candidates. A cross-encoder scores query-document pairs in that set. It can reorder candidates but cannot recover an omitted document. Here the measured cost per pair is fixed and sequential.',
 inspect:[['First stage','Rank order D1 D2 D3 D4 D5 D6\nCurrent pool size 3. Gold guide D5.'],['Offline cross-encoder scores','D1 .20   D2 .75   D3 .33\nD4 .61   D5 .94   D6 .12\nHigher wins.'],['Budget','Retrieval and display 25 ms total\nRerank 7 ms per candidate. End-to-end limit 60 ms.']],
 fix:[
  ['Candidate pool','5',['4','D5 still falls outside the pool.'],['6','Six pairs bring the response to 67 ms.']],
  ['Final order','D5 then D2',['D1 then D2','This repeats the first stage and discards the reranking.'],['D5 then D4','D2 scores higher than D4.']]
 ],
 verify:['Trace candidate membership, final ordering and measured end-to-end time for the changed pool','Time only retrieval','Score the gold guide by itself'],
 debrief:'Five pairs consume the entire 35 ms allowance. A production system needs measurements under load because pair costs and queue times can vary.',
 recall:['Why measure candidate recall before blaming a reranker?','The reranker can only promote documents supplied by retrieval.'],
 ref:['Sentence Transformers • Retrieve and rerank','https://www.sbert.net/examples/sentence_transformer/applications/retrieve_rerank/README.html']
},
{
 id:'ai-feature-leak', title:'A perfect score from tomorrow’s fields', topic:'Feature leakage', stage:3,
 brief:'A classifier predicts whether a newly opened ticket will need a replacement part. Validation is almost perfect but the live service lacks two fields. Rebuild the experiment using only information available at creation.',
 lesson:'Features must exist at the time of prediction. A later status can reveal the target. Data-dependent transforms such as vocabulary selection also learn from their inputs, so validation examples must stay outside the fitting process.',
 inspect:[['Field timeline','t0 ticket opened: subject, model_family\nt1 technician action: parts_used\nt2 closure: resolution_text'],['Target','Predict any part used during the visit from data at t0.'],['Notebook','Fit text vectorizer on all subjects and resolution texts.\nSplit rows afterward. Include parts_used as numeric feature.']],
 fix:[
  ['Feature list','subject and model_family',['subject and resolution_text','The final note arrives after the prediction.'],['model_family and parts_used','The answer itself becomes a feature.']],
  ['Validation','Split first and fit the vectorizer inside each training fold',['Build the vocabulary once using every row','Held-out language influences feature selection.'],['Fit a fresh vectorizer on validation data','The model receives a different feature mapping.']]
 ],
 verify:['Run t0-only records through the fitted pipeline and ensure a validation-only word stays out of training vocabulary','Check whether the score remains near perfect','Compare training and validation text lengths'],
 debrief:'Keep later fields for constructing the target and for audits outside the serving feature set. Record exactly when each input first becomes available.',
 recall:['Why fit preprocessing inside a training fold?','A learned transform fitted on all data lets held-out examples influence training.'],
 ref:['scikit-learn • Avoiding data leakage','https://scikit-learn.org/stable/common_pitfalls.html#data-leakage']
},
{
 id:'ai-brier', title:'Two forecasts tie on accuracy', topic:'Probability scoring', stage:3,
 brief:'Two models decide whether a support ticket will reopen. Both classify the same tickets correctly, but staffing depends on their probability estimates. Compare them using binary Brier loss.',
 lesson:'For each ticket subtract its actual 0 or 1 label from its predicted probability of reopening, square the difference and average across tickets. Lower loss is better. A confident error costs more than a close miss.',
 inspect:[['Labels','Ticket  A    B    C    D\nActual  1    1    0    0'],['Predictions','North  .9   .1   .1   .1\nSouth  .7   .4   .3   .3'],['Rule','Positive at 0.50 or above.\nUse mean squared error for the positive class only.']],
 fix:[
  ['Loss North / South','0.2100 / 0.1575',['0.8400 / 0.6300','Those are sums across four tickets.'],['0.25 / 0.25','That is the thresholded error rate.']],
  ['Finding','South has lower loss despite the same 75% accuracy',['North wins because three scores are more confident','The .1 on ticket B incurs a squared loss of .81.'],['The forecasts are interchangeable','Identical hard labels hide different probabilities.']]
 ],
 verify:['Print per-ticket losses and recompute both means after flipping the label of ticket B','Compare only predicted classes','Count probabilities above the threshold'],
 debrief:'The four-row example exposes the scoring difference. A larger held-out sample and a calibration plot are needed to assess reliability across probability ranges.',
 recall:['Why can Brier loss differ for classifiers with identical accuracy?','It evaluates probability errors, including how confident each wrong prediction was.'],
 ref:['scikit-learn • Brier score loss','https://scikit-learn.org/stable/modules/generated/sklearn.metrics.brier_score_loss.html']
},
{
 id:'ai-left-pad', title:'The short reply changes in a batch', topic:'Batched generation', stage:3,
 brief:'A decoder-only test runner matches the reference on individual prompts. In mixed-length batches the shorter prompt gets a different first continuation token.',
 lesson:'This runner reads next-token logits from the final column. Right padding places a pad token there for shorter rows. An attention mask marks real tokens with 1 and padding with 0. Moving padding also requires moving the mask.',
 inspect:[['Single prompts','Short [11,12] → 19\nLong [21,22,23,24] → 29'],['Batch','IDs  [11,12,0,0]    [21,22,23,24]\nMask [ 1, 1,0,0]    [ 1, 1, 1, 1]\nFirst output tokens: 4,29'],['Runner','Pad ID 0. Greedy decoding. Positions derive from the mask. No dropout. Last column always selected.']],
 fix:[
  ['Short input IDs','[0,0,11,12]',['[11,12,0,0]','The final column is still padding.'],['[11,11,11,12]','The prompt now repeats a real token.']],
  ['Short attention mask','[0,0,1,1]',['[1,1,0,0]','The real tokens are masked out after moving them.'],['[1,1,1,1]','The model can attend to the pad tokens.']]
 ],
 verify:['Compare first continuation IDs against single runs in both batch orders and inspect masks','Compare only the longest row','Check that both arrays have width four'],
 debrief:'Both rows now end in real prompt tokens. This fix depends on how the runner selects logits and computes positions. Other inference engines can explicitly gather each final nonpadding position.',
 recall:['Why might a decoder-only generator need left padding?','If it selects logits from the final column, each row needs a real final token there.'],
 ref:['Hugging Face • Batched generation','https://huggingface.co/docs/transformers/en/llm_tutorial']
},
{
 id:'ai-f1', title:'Give each ticket queue one vote', topic:'Macro F1', stage:3,
 brief:'The category report weights a large setup queue so heavily that a weak repair queue barely moves the score. Produce the agreed equal-class F1 summary and identify the weaker queue.',
 lesson:'For one class, F1 equals 2TP divided by 2TP + FP + FN. Compute this separately for each category treated as positive. Macro F1 averages the resulting scores with equal weights.',
 inspect:[['Actual rows, predicted columns','           Setup  Repair\nSetup         72       8\nRepair        12       8'],['Metric policy','Each queue counts once. Report to three decimals.\nTP = true positives, FP = false positives, FN = false negatives.'],['Existing report','Overall correct 80 of 100. The analyst copied 0.800 to the equal-queue column.']],
 fix:[
  ['F1 Setup / Repair','0.878 / 0.444',['0.900 / 0.400','Those are class recalls.'],['0.857 / 0.500','Those are class precisions.']],
  ['Macro result and review','0.661, investigate Repair',['0.800, investigate Repair','Pooling correct classifications gives accuracy.'],['0.791, investigate Setup','That score weights by class size and Setup is the stronger queue.']]
 ],
 verify:['Recompute from the four matrix cells and swap class order to confirm the same macro score','Compare only diagonal counts','Divide total errors by total tickets'],
 debrief:'Setup contributes 144/164 and Repair 16/36. Their unweighted average is about 0.661. Keep the class counts in the report so readers can also judge sample size.',
 recall:['How does macro F1 weight a rare class?','Each included class contributes one equally weighted F1 value.'],
 ref:['scikit-learn • F1 averaging','https://scikit-learn.org/stable/modules/generated/sklearn.metrics.f1_score.html']
}
]);

casesFor('ai', [
{
 id:'ai-label-delay', title:'Backtest with three days of missing labels', topic:'Time-series validation', stage:4,
 brief:'A daily support forecast predicts which work orders will return within three days. Reconstruct what could actually have been trained at the start of day 21. Keep every eligible day.',
 lesson:'A chronological split can still leak future outcomes if targets mature after their feature dates. A gap removes trailing training observations whose labels would be unavailable at the simulated prediction time. The gap is measured in samples.',
 inspect:[['Collection','One feature row per day at opening, numbered 1–24.\nA day d label becomes final at the end of day d+3.'],['Backtest','Train once just before day 21 opens. Evaluate features from days 21–24. Wait for all labels before scoring.'],['Current split','Training days 1–20, test 21–24.\nNotebook reads the completed archive on day 30.']],
 fix:[
  ['Training cutoff','Day 17 inclusive, gap 3',['Day 18 inclusive, gap 2','Day 18’s label is ready only at the end of day 21.'],['Day 16 inclusive, gap 4','Day 17 is already available and would be unnecessarily discarded.']],
  ['Earliest full evaluation','End of day 27',['End of day 24','The last three targets have yet to mature.'],['End of day 26','Day 24’s target is still incomplete.']]
 ],
 verify:['Recreate several cutoffs and assert every included label timestamp precedes the corresponding training run','Sort the completed archive once','Check only for overlapping feature dates'],
 debrief:'Day 17 matures at the end of day 20. A three-row gap works because the fixture has one row each day. With irregular observations, compare actual timestamps.',
 recall:['Why might a time-ordered split still leak future information?','Some training labels can become known only after the simulated prediction time.'],
 ref:['scikit-learn • TimeSeriesSplit','https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.TimeSeriesSplit.html']
},
{
 id:'ai-graded-rank', title:'Put the complete repair guide first', topic:'Graded ranking', stage:4,
 brief:'Two search systems return the same three documents. The desk wants the most useful procedure near the top. Score both using normalized discounted cumulative gain at three.',
 lesson:'For this metric multiply each relevance grade by its position weight and sum. Divide by the largest possible sum for those documents. This lab uses linear relevance gains and logarithmic discount weights rounded as shown.',
 inspect:[['Independent grades','G complete fix = 3\nH diagnostic clue = 1\nJ unrelated = 0'],['Rankings','Blue: H,G,J\nGreen: G,J,H\nNo tied search scores.'],['Weights','First 1.000, second 0.631, third 0.500\nUse the same ideal ranking for both. Report three decimals.']],
 fix:[
  ['Ideal discounted gain','3.631',['4.000','That ignores the discount on the second result.'],['3.500','That places the useful clue after the unrelated document.']],
  ['Normalized Blue / Green','0.797 / 0.964, Green leads',['0.723 / 0.875, Green leads','Both sums were divided by four instead of the ideal discounted sum.'],['1.000 / 1.000, tied','Matching document sets do not guarantee matching ranked utility.']]
 ],
 verify:['Score both orders and the ideal G,H,J, then move G to last and confirm a lower score','Count how many guides are relevant','Compare only the set of IDs'],
 debrief:'Blue earns 2.893 and Green 3.500 before normalization. Green wins because placing the strongest answer first outweighs pushing the weak clue down one position.',
 recall:['What is the denominator in normalized discounted cumulative gain?','The best discounted gain attainable from the relevance labels at the same cutoff.'],
 ref:['scikit-learn • NDCG','https://scikit-learn.org/stable/modules/generated/sklearn.metrics.ndcg_score.html']
},
{
 id:'ai-kv-cache', title:'Admit one more local conversation?', topic:'Inference memory', stage:4,
 brief:'A local text runner exhausts its dedicated key/value cache during long sessions. Set the maximum simultaneous full-length requests and reserve space before admitting another.',
 lesson:'For each layer and token the cache stores both a key and a value. Multiply two by the layer count, key/value head count, head width and bytes per element. Cost then scales with cached tokens across active requests.',
 inspect:[['Model','16 layers, 16 query heads, 4 key/value heads\nHead width 64. Two bytes per cached element. No sharing or compression.'],['Budget','384 MiB dedicated to KV only after all other reservations.\n1 MiB = 1,048,576 bytes.'],['Request','6,144 prompt tokens plus up to 2,048 generated tokens.\nReserve for every token, fixed full-length slots.']],
 fix:[
  ['Cost per token per request','16 KiB',['8 KiB','One of key or value is missing.'],['64 KiB','This counts all query heads instead of cached key/value heads.']],
  ['Admission limit','3 simultaneous requests, queue the fourth',['4 simultaneous requests','Prompt-only accounting misses the continuation reserve.'],['2 simultaneous requests','A third 128 MiB slot fits the dedicated budget exactly.']]
 ],
 verify:['Fill all three slots to 8192 tokens in the simulator and verify the fourth waits until one slot is released','Load only model weights','Measure a single short prompt'],
 debrief:'An 8,192-token slot needs 128 MiB. Real allocators may round blocks or need extra buffers. Validate those costs separately before applying this idealized calculation.',
 recall:['Which head count determines stored KV size in grouped-query attention?','Use the number of key/value heads, counting both keys and values.'],
 ref:['Hugging Face • Cache storage','https://huggingface.co/docs/transformers/en/cache_explanation']
},
{
 id:'ai-reliability', title:'Make the confidence chart honest', topic:'Calibration', stage:4,
 brief:'A triage board turns predicted probabilities into expected escalation counts. Determine where it overestimates and choose an independent calibration procedure for a frozen model.',
 lesson:'A reliability diagram compares average predicted probability with observed positive frequency within bins. An overconfident positive forecast sits above its observed rate. A calibration mapping needs examples independent of the base fit and a separate final check.',
 inspect:[['Audit sample','Bin    mean p   rows   escalated\nHigh     .90      40       28\nMid      .50      60       30\nLow      .10     100       10'],['Data partitions','Train: base model fit\nAudit: table above\nCalibration: separate labeled sample\nFinal: untouched later sample'],['Board','Expected escalations = sum of predicted probabilities.\nNo score changes made yet.']],
 fix:[
  ['Forecast error on audit','High over by 8 cases, total forecast 76 vs 68',['High over by 20 cases, total forecast 88','The difference is twenty percentage points across forty rows.'],['Low over by 10 cases, total forecast 78','Low predicts and observes exactly ten.']],
  ['Experiment','Fit mapping on calibration data and compare reliability on final data',['Fit on base training predictions and report their agreement','The model already learned from those labels.'],['Fit and report on the final sample','The resulting numbers are in-sample for the calibrator.']]
 ],
 verify:['Compare before and after on untouched predictions, reporting bin sizes, observed rates and total error','Count unchanged predicted class labels','Show the calibration training curve alone'],
 debrief:'High predicts 36 escalations and sees 28. A correction learned on a different population may not transfer, so inspect later bins and flag any new errors elsewhere.',
 recall:['What should a well-calibrated 0.7 probability bin look like on enough comparable examples?','About 70% of those examples should be positive.'],
 ref:['scikit-learn • Probability calibration','https://scikit-learn.org/stable/modules/calibration.html']
},
{
 id:'ai-cost-routing', title:'Allocate the last two inspection slots', topic:'Expected loss', stage:4,
 brief:'A local simulator estimates whether a printer will jam before an exhibition. Assign at most two inspections to minimize expected lost minutes. The cost of a missed jam differs by station.',
 lesson:'In this exercise skipping inspection costs the predicted jam probability times the outage minutes. Inspection costs a fixed number of minutes and prevents the outage. Expected savings are the skip cost minus inspection time.',
 inspect:[['Forecast','Station    p(jam)   outage min   inspect min\nA            .80         10          6\nB            .40         60          8\nC            .30         50          4\nD            .90          5          6'],['Assumptions','Calibrated probabilities. Costs add across stations. Exactly one slot per inspection, no travel overhead.'],['Current plan','Inspect D and A based on probability alone. Record both the chosen set and expected total minutes for all four stations.']],
 fix:[
  ['Inspection set','B and C',['D and A','D costs more to inspect than its expected outage.'],['A and B','A saves 2 minutes while C saves 11.']],
  ['Expected minutes after optimal allocation','24.5',['12.0','This omits expected downtime on uninspected stations.'],['27.0','That is the expected saving against no inspection.']]
 ],
 verify:['Enumerate all feasible sets, compare expected totals and check that raising C’s inspection time to 20 changes the optimum','Sort only by jam probability','Check that exactly two slots are used'],
 debrief:'B saves 16 minutes and C saves 11. Their inspections cost 12 while A and D contribute 12.5 expected downtime. The probabilities, prevention effect and cost assumptions all deserve separate checks.',
 recall:['When capacity is limited and each preventive action uses one slot, what should be ranked here?','Positive expected savings per action, including the differing consequences and action costs.'],
 ref:['scikit-learn • Cost-sensitive decisions','https://scikit-learn.org/stable/auto_examples/model_selection/plot_cost_sensitive_learning.html']
}
]);

projects.push(
{
 id:'scripting-stockroom', path:'scripting', title:'Build a replayable parts ledger', duration:'4 weeks · 24–32 hours',
 requires:['scripting-dispatch','scripting-cli','scripting-offset','scripting-savepoint','scripting-layers'],
 brief:'Build a cross-platform stock transfer utility with Python 3.10+, SQLite and a temporary local workspace. Two branches send CSV files out of order. Support a read-only preview, an approved import and a reconstructable audit using only fictional bins.',
 evidence:'Opening units A=12 B=4 C=4. Capacity 15 per bin. All timestamps fall on 2025-06-03.\n\nid,time,source,target,units,note\nT3,09:30+01:00,C,B,2,"late, fragile"\nT1,08:00+00:00,A,C,5,box\nT2,10:15+02:00,B,C,7,short\nT4,08:45+00:00,B,A,6,restock\nT3,09:30+01:00,C,B,2,"late, fragile"\nT5,09:00+00:00,A,C,9,capacity\nT6,09:10+00:00,C,A,0,zero',
 milestones:[
  {
   title:'Define the import boundary',
   task:'Build mutually exclusive --preview and --apply modes with required input and workspace paths. Parse UTF-8 CSV with or without a signature. Require known distinct bins, a positive integer and an explicit offset. Keep notes out of diagnostics.',
   proof:'Show command help, both invalid mode combinations and a preview of signed and unsigned input from a folder with spaces.',
   rubric:['Both invalid mode combinations exit before opening storage.','Each encoding yields seven records and one validation rejection, T6.','No note text appears in diagnostics.']
  },
  {
   title:'Establish a stable event order',
   task:'Normalize times to UTC, collapse exact repeated IDs and block a batch if one ID carries conflicting data. Sort by instant then ID. Define what happens to earlier events arriving after a committed batch.',
   proof:'Reverse the fixture, then change the quantity on one T3 copy and compare the plans.',
   rubric:['The plan orders T1 through T5 once each.','T3 normalizes to 08:30 UTC.','The conflicting fixture changes no balances.']
  },
  {
   title:'Model transfers without writes',
   task:'Implement a pure function that accepts opening balances and a plan. Reject overdrafts and capacity violations without applying either half of the transfer. Explain each decision using structured reason codes.',
   proof:'Provide before and after balances for every event and an assertion for conservation of units.',
   rubric:['T2 fails for insufficient stock and T5 exceeds C capacity.','T1, T3 and T4 succeed in order.','The preview ends at A=13, B=0, C=7 with 20 units.']
  },
  {
   title:'Make a durable import',
   task:'Create constrained tables for balances and event outcomes. Use an outer transaction and a savepoint per transfer. Record rejected IDs separately from accepted movements. Prevent repeated files from applying events twice.',
   proof:'Force a failure between debit and credit. Show a clean replay and compare the next import of the identical file.',
   rubric:['No isolated debit survives.','Applied balances match preview.','A repeat adds no new movement or duplicate event outcome.']
  },
  {
   title:'Test recovery independently',
   task:'Rebuild balances from opening data and accepted events in a second temporary database. Compare with the live copy. Test a forced outer rollback, malformed rows and an added transfer landing exactly on capacity.',
   proof:'Submit an automated test transcript and a reconstruction report with a deliberate mismatch on a disposable copy.',
   rubric:['Reconstruction identifies the altered bin.','Outer rollback restores the entire prior state.','An exact capacity of 15 passes.']
  },
  {
   title:'Hand the tool to a branch',
   task:'Write a four-week change log, setup instructions for Windows and a POSIX shell, a backup and restore procedure and a guide for reviewing rejections. Keep all fixtures local.',
   proof:'Run the guide in a clean folder, restore a backup there and compare the ledger. Mark which operating systems you actually tested.',
   rubric:['A single command runs all tests.','The restored report matches the accepted ledger.','Untested platform assumptions are explicit.']
  }
 ],
 twist:'An earlier T0 transfers 2 units from A to B at 07:55 UTC after the first batch has committed. Rebuild from the original opening stock in a disposable database before deciding how to correct the live report.',
 review:'T2 still lacks stock, T5 still exceeds capacity and the corrected balances are A=11, B=2, C=7. Look for a reviewed replacement plan that preserves the prior audit and prevents double application.'
},
{
 id:'api-map-mirror', path:'api', title:'Ship a resilient offline map mirror', duration:'4 weeks · 26–34 hours',
 requires:['api-refresh','api-variants','api-shared-age','api-resume','api-stream-decoder'],
 brief:'Build a public map API simulator and a kiosk client using Python standard library modules. Keep traffic in memory or on loopback. Implement this limited contract, a controllable clock and reproducible failure injection. No live map provider is needed.',
 evidence:'GET /map selects en by default or fr by Accept-Language.\nBodies are exact ASCII bytes with no trailing LF.\nen revision 1  "e1"  AAAABBBBCCCC\nfr revision 1  "f1"  DDDDEEEEFFFF\nen revision 2  "e2"  GGGGHHHHIIIIJJJJ\nEach quoted revision tag is a strong ETag. Use identity encoding.\nCache-Control: public, max-age=30, s-maxage=10\nInitial Age: 3. Assume zero network delay. No stale serving.\nFault script: cut after byte index 4, switch revision, lose saved body, stop origin.',
 milestones:[
  {
   title:'Publish exact representations',
   task:'Define the response object and implement full GET and HEAD for both languages. Return the chosen language, validator and selection metadata. Keep the original revision available as a test fixture.',
   proof:'Capture request and response pairs for English, French and no preference. Compare lengths before decoding.',
   rubric:['Both first revisions contain 12 bytes.','Vary names Accept-Language, including on the default response.','HEAD supplies matching metadata and no body.']
  },
  {
   title:'Separate the two caches',
   task:'Build independently testable shared and private cache simulations. Key representations by language. Use the fake clock and incoming Age. Revalidate at expiry with If-None-Match when a body exists.',
   proof:'Run each cache directly against the fixture origin from a cold state. Trace elapsed times 6, 7, 26 and 27 seconds in independent runs.',
   rubric:['Initial shared freshness expires after 7 seconds.','Initial private freshness expires after 27 seconds.','Alternating languages never exchanges bodies or tags.']
  },
  {
   title:'Recover missing and unchanged data',
   task:'Handle matching validators with a bodyless 304, retain matching bytes and refresh metadata. Simulate a tag surviving eviction of its body. Switch English to revision 2 without affecting French.',
   proof:'Record status, transferred content bytes, cache selection and resulting display for each scenario.',
   rubric:['The unchanged response transfers zero content bytes.','A missing body triggers an unconditional retrieval.','Only English changes to the 16-byte representation.']
  },
  {
   title:'Implement one contiguous range',
   task:'Support a single open-ended byte range with If-Range. Interrupt a fresh English revision 1 transfer at the scripted point. Resume once without a change and once after a change.',
   proof:'Log the requested offset, validator, response range and reconstructed bytes. Compare against complete fixtures.',
   rubric:['The client retains five bytes and requests bytes=5-.','The unchanged 206 supplies seven bytes covering 5–11.','A changed 200 replaces the prefix with the entire new body.']
  },
  {
   title:'Protect the display during failure',
   task:'Stage completed downloads separately. Reject a mismatched range, truncated body or interrupted final write. Preserve the prior complete local artifact but show an unavailable state when cached content is stale and validation fails.',
   proof:'Inject each fault individually and capture cache, display and staging state before and after restart.',
   rubric:['No partial bytes reach the display.','The previous file survives replacement failure.','An expired map cannot silently appear current.']
  },
  {
   title:'Package a replayable demonstration',
   task:'Provide one test command and a guided kiosk demo. Add a machine-readable LF-delimited event log. Write a reader that handles split UTF-8 characters and multiple events per chunk. Include a non-ASCII city name in the log only.',
   proof:'Replay the log at three chunk sizes. Submit origin request counts, transferred bytes and the final language and revision.',
   rubric:['All three replays yield identical events.','Counts distinguish validations from full downloads.','A clean run requires no external service.']
  }
 ],
 twist:'A new origin mistakenly reuses "e1" for the changed English bytes. Demonstrate the resulting mixed artifact on a disposable fixture and explain why length checks alone may fail when two revisions have the same length.',
 review:'Add a same-length test revision, compare exact fixture bytes and require a new strong validator for changed data. After correcting the origin, discard affected partials and fetch a verified full replacement.'
}
);

projects.push(
{
 id:'mcp-duplex-bench', path:'mcp', title:'Build a two-server MCP test bench', duration:'5 weeks · 30–40 hours',
 requires:['mcp-liveness','mcp-progress','mcp-cancel-race','mcp-overlap','mcp-duplex','mcp-refresh-race'],
 brief:'Create a deterministic in-memory MCP 2025-11-25 simulator using Python queues and a fake clock. Implement the message subset below with two mock servers, a host and one client connection per server. Use fictional URIs and never read the real filesystem. No model or network is required.',
 evidence:'Client advertises roots. Only root is file:///sandbox/demo.\nEast and West both advertise tools and resources.subscribe. Both expose lookup(code).\nEast lookup A9 → Room 7. West lookup A9 → Stock 23.\nEach connection initializes using client id 1. Use client id 8 for each lookup.\nEast asks roots/list with server id 8 during lookup.\nEast progress token east-A9, West west-A9. Both may report 1 then 2 of 2.\nEast resource bench://guide/2 starts at "rev4". West uses the same URI with "rev1".',
 milestones:[
  {
   title:'Create a deterministic wire log',
   task:'Represent each direction as queued JSON-RPC messages. Record tick, connector, direction and message. Implement initialization and readiness. Refuse unsupported revisions in the fixture.',
   proof:'Provide a repeatable transcript for two successful connections and one incompatible response.',
   rubric:['Each live connection has an independent request ledger.','Readiness notifications have no ID.','No normal calls follow a rejected revision.']
  },
  {
   title:'Discover two matching tool names',
   task:'Serve tools/list on each connection with an input schema requiring a string code. Build stable host aliases and route two simultaneous A9 calls. Keep transport names unchanged.',
   proof:'Run with both connection orders. Record the host selection and actual tools/call payload for each.',
   rubric:['Both aliases remain visible.','Each outbound name is lookup.','East returns Room 7 and West returns Stock 23.']
  },
  {
   title:'Handle messages in both directions',
   task:'Make East wait for its roots response before finishing. Insert a server ping with id 9 while lookup is pending. Dispatch messages by shape and direction, including interleaved progress.',
   proof:'Trace each use of id 8 and show the pending maps before and after the root reply.',
   rubric:['The configured root is the only returned URI.','The id 9 ping receives an empty result before lookup finishes.','Neither lookup is resolved by the roots reply.']
  },
  {
   title:'Race a cancellation',
   task:'Add a West cancellation after its first progress event. Simulate both successful cancellation and a result already in transit. Keep East running.',
   proof:'Record state transitions, the cancellation message and any late reply in both schedules.',
   rubric:['Only West receives notifications/cancelled for requestId 8.','Late completion never reopens the dismissed view.','No pending entry waits for a notification acknowledgment.']
  },
  {
   title:'Make guide views consistent',
   task:'Subscribe to both guides. Hold an East read while two updates advance its revision to 6. Deliver the old read afterward. Limit reads to one active per connector and URI.',
   proof:'Show the read counts, render history and final text when the old result arrives last among the initial events.',
   rubric:['Only two East reads are needed for this schedule.','East never renders the stale response after invalidation.','West stays on rev1 and receives no extra read.']
  },
  {
   title:'Publish the conformance report',
   task:'Create automated assertions and a trace replay command. Add invalid fixtures for reused client IDs, a missing required code and decreasing progress. Document implemented methods, omitted features and the difference between protocol and host choices.',
   proof:'Replay a valid log twice and submit a failure report naming the first offending tick for each invalid log.',
   rubric:['Valid replays agree byte for byte.','Every corrupt fixture produces a specific diagnostic.','The report accurately limits its claims to the tested subset.']
  }
 ],
 twist:'Disconnect East while its guide read is pending. Reinitialize a new East connection with the same label and inject the delayed response from the old queue.',
 review:'Scope work to connection instances as well as labels. A new connection can start a new ID ledger. Retire old subscriptions and pending work, reject obsolete replies and explicitly rebuild the desired subscriptions.'
},
{
 id:'ai-forecast-lab', path:'ai', title:'Audit a local equipment forecast', duration:'4 weeks · 24–32 hours',
 requires:['ai-misses','ai-group-split','ai-triage-cutoff','ai-brier','ai-reliability','ai-cost-routing'],
 brief:'Build a Python evaluation package for a fictional printer fleet. Treat each probability as a frozen model prediction made before the inspection. Actual jam labels arrive later. The workshop has four inspection slots per shift. Keep the final shift out of all tuning.',
 evidence:'shift,device,job,p,jam\nbuild,A,1,.93,1\nbuild,B,2,.86,0\nbuild,C,3,.80,1\nbuild,D,4,.75,1\nbuild,A,5,.62,0\nbuild,B,6,.42,1\nbuild,C,7,.35,0\nbuild,D,8,.20,0\nfinal,E,9,.91,1\nfinal,F,10,.82,0\nfinal,G,11,.76,1\nfinal,H,12,.75,0\nfinal,E,13,.68,1\nfinal,F,14,.55,0\nfinal,G,15,.45,1\nfinal,H,16,.10,0\n\nEach job uses a separate slot. Allowed cutoffs 0.60, 0.75, 0.85 inclusive. Each inspection takes 6 minutes and prevents a jam. A missed jam costs 30 minutes.',
 milestones:[
  {
   title:'Separate forecasts and outcomes',
   task:'Store the CSV in a local workspace. Validate unique job IDs, finite probabilities in [0,1] and binary outcomes. Produce a prediction-only table and a separate keyed outcome table. Check device separation across shifts.',
   proof:'Add a repeated ID, a nonfinite score and a cross-shift device to independent test copies.',
   rubric:['The clean fixture has two groups of eight jobs.','Build and final device sets are disjoint.','Each corrupted input fails with a useful reason.']
  },
  {
   title:'Build an independent scorer',
   task:'Implement a confusion matrix, precision, recall and binary Brier loss using simple arithmetic. State a zero-denominator convention. Hand-check tiny all-positive and all-negative cases before loading either shift.',
   proof:'Show unit tests for perfect forecasts, one confident error, an empty alert list and a score exactly at cutoff.',
   rubric:['Perfect binary forecasts have zero loss.','One probability 1 against label 0 contributes squared error 1.','An exact cutoff is included.']
  },
  {
   title:'Freeze a threshold on build data',
   task:'Compare the three choices using build only. Exclude any exceeding four inspections, maximize recall and break ties by higher precision. Persist the decision with the scoring version and capacity.',
   proof:'Submit a build table of selected jobs and counts, then run with final outcomes unavailable.',
   rubric:['0.60 selects five jobs and is ineligible.','0.75 selects jobs 1–4, detecting three jams.','The frozen choice does not depend on final outcomes.']
  },
  {
   title:'Open the final shift once',
   task:'Apply the saved decision to final predictions. Save the chosen job IDs before joining labels. Score the joined results and compare against always predicting 0.5 for binary Brier loss.',
   proof:'Provide a per-job squared error table and a second implementation that checks the totals.',
   rubric:['Jobs 9–12 consume the four slots.','There are two of each confusion-matrix outcome.','Binary Brier loss is 0.25225 versus 0.25 for the constant baseline.']
  },
  {
   title:'Explain operational consequences',
   task:'Compute realized lost minutes under the frozen policy, no inspection and a perfect-information reference with four slots. Compare the sum of final probabilities to the number of jams.',
   proof:'Show the inspection cost and missed-jam cost separately. List the false alarms and misses by job ID.',
   rubric:['The policy costs 24 inspection minutes plus 60 missed-jam minutes.','No inspection costs 120 minutes and perfect information costs 24.','Expected jams total 5.02 while four occur.']
  },
  {
   title:'Design a follow-up trial',
   task:'Package a reproducible command, a short operator report and a prospective study plan. Include delayed outcomes, device grouping, a capacity-overflow rule and which additional labels would be needed to recalibrate.',
   proof:'Shuffle both tables independently and rerun the report. Demonstrate the overflow rule on a separate five-alert fixture.',
   rubric:['Joining by job ID preserves every metric.','Overflow handling selects at most four without using outcomes.','The report separates the tiny observed sample from future performance claims.']
  }
 ],
 twist:'On a new simulated shift, job A has probability 0.3 and a 90-minute outage while job B has probability 0.8 and a 10-minute outage. Only one six-minute inspection fits.',
 review:'A saves 21 expected minutes and B saves 2. Compare a cost-aware rule with the frozen threshold on a fresh sample. Keep the original final results unchanged and document how uncertain probabilities could affect the decision.'
}
);
