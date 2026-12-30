# TechQuest file workshop

Work through 12 help desk requests in your own terminal. Python 3.10 or later creates a practice folder with fictional tickets, logs and settings. Everything runs offline with no extra packages. The grader checks the files you save, so you can use shell commands, a text editor or both. Your results stay separate from the browser workshop and its XP.

## Set up your desk

Open a terminal in `workshops/files`, beside `files_lab.py`. Pick **one** set of commands below. Run each line separately. Only enter the practice folder if `init` succeeds.

**Bash or zsh on Linux and macOS**

```bash
python3 files_lab.py init
cd TechQuest-lab
pwd
ls
```

**Windows PowerShell**

```powershell
py -3 files_lab.py init
Set-Location TechQuest-lab
Get-Location
Get-ChildItem
```

Check that the path ends in `TechQuest-lab` and you can see `Tickets`, `logs` and `config`. **Stay in this folder for the rest of the workshop.** The commands below write real files and can replace previous attempts.

If the folder already exists, enter it to resume. For a fresh attempt, run `init` from beside the script with a new folder name, such as `python3 files_lab.py init second-run` or `py -3 files_lab.py init second-run`. Enter that folder instead. The script refuses to initialize a nonempty folder.

## Try the first two orders

Start by copying a teammate’s notes. Then read the application log, filter for errors and save the matching lines. Check the results from inside your practice folder. In the last command, `..` points to the parent folder containing the grader and `.` means the current folder.

**Bash or zsh**

```bash
mkdir -p archive
cp Documents/notes.txt archive/notes.txt
cat logs/app.log
grep 'ERROR' logs/app.log > errors.txt
cat errors.txt
python3 ../files_lab.py check .
```

**PowerShell**

```powershell
New-Item -ItemType Directory -Path archive -Force | Out-Null
Copy-Item Documents/notes.txt archive/notes.txt
Get-Content logs/app.log
Get-Content logs/app.log | Where-Object { $_ -match 'ERROR' } | Set-Content errors.txt
Get-Content errors.txt
py -3 ../files_lab.py check .
```

You should see three error lines and **2/12 work orders passed**. Both timeout entries matter because they happened at different times. In PowerShell, `$_` represents each line coming through the pipe. In Bash and zsh, `>` replaces a file’s contents and `>>` adds to the end.

Repeat the last command after each order. A `FIX` beside an unfinished order is expected. If a completed order still says `FIX`, use the filename and message to check line order, spelling, capitalization and extra spaces. Save plain text as UTF-8. Keep the hidden `.techquest-files` marker in place and use regular files and folders without links.

## Work orders

All paths start in your practice folder. Create missing output folders as you go. Leave the sample inputs intact except for the configuration change in order 4.

| # | Request | What to deliver |
| --- | --- | --- |
| 1 | Preserve the handoff | Copy `Documents/notes.txt` to `archive/notes.txt`. Keep both copies identical, including the final line break. |
| 2 | Isolate failures | Save every full `ERROR` line from `logs/app.log` in `errors.txt`. Keep the original order and repeated errors. |
| 3 | Priority dispatch | Read `Tickets/inbox.csv`. Write the two `P1` ticket IDs to `priority.txt`, one per line in arrival order. |
| 4 | Restore the worker budget | First copy `config/service.conf` to `config/service.bak`. Then change only the original to use `workers=6`. Keep the port, mode and line order. |
| 5 | Group failing endpoints | Find requests with status `503` in `logs/access.log`. Write each distinct path once to `unavailable.txt` in alphabetical order. |
| 6 | Normalize asset ownership | Take the team names from `Downloads/assets.csv`. Skip the header, uppercase the names, remove duplicates and sort them alphabetically in `teams.txt`. |
| 7 | Count timeouts | Count lines containing `timeout` in `logs/app.log`. Save just the number in `metrics/count.txt`. |
| 8 | Create the evidence bundle | Write the first two lines of `logs/app.log` to `bundle/sample.txt`. Append the last line of `logs/access.log` as the third line. |
| 9 | Release manifest | Create `Projects/release.json` with exactly three fields. Use the string `"desk"` for `service`, the number `8000` for `port` and the Boolean `true` for `enabled`. |
| 10 | Build a service list | Sort the service names from `Tickets/inbox.csv` alphabetically into `report/services.txt`, one per line. Omit the header. |
| 11 | Prepare an escalation | From `logs/app.log`, save the first full `ERROR` line followed by the last full `WARN` line in `bundle/escalation.txt`. |
| 12 | Reconcile a queue | Combine the IDs from `Tickets/closed.txt` and `Tickets/inbox.csv`. Skip the header and save each ID once in sorted order in `report/all-ids.txt`. |

## Spoilers · Full reference commands

Try each order first. Expand your shell’s section to compare solutions. The commands for order 4 reuse the first backup so a second run preserves it. If you edited the configuration before making the backup, recover the original from a fresh practice folder.

<details>
<summary>Bash and zsh · Orders 1–12</summary>

**1. Preserve the handoff**

```bash
mkdir -p archive
cp Documents/notes.txt archive/notes.txt
```

**2. Isolate failures**

```bash
grep 'ERROR' logs/app.log > errors.txt
```

**3. Priority dispatch**

```bash
awk -F, '$2 == "P1" {print $1}' Tickets/inbox.csv > priority.txt
```

**4. Restore the worker budget**

```bash
test -e config/service.bak || cp config/service.conf config/service.bak
sed 's/^workers=.*/workers=6/' config/service.bak > config/service.conf
```

**5. Group failing endpoints**

```bash
awk '$3 == 503 {print $2}' logs/access.log | sort -u > unavailable.txt
```

**6. Normalize asset ownership**

```bash
awk -F, 'NR > 1 {print toupper($2)}' Downloads/assets.csv | sort -u > teams.txt
```

**7. Count timeouts**

```bash
mkdir -p metrics
grep -c 'timeout' logs/app.log > metrics/count.txt
```

**8. Create the evidence bundle**

```bash
mkdir -p bundle
head -n 2 logs/app.log > bundle/sample.txt
tail -n 1 logs/access.log >> bundle/sample.txt
```

**9. Release manifest**

```bash
printf '%s\n' '{"service":"desk","port":8000,"enabled":true}' > Projects/release.json
```

**10. Build a service list**

```bash
mkdir -p report
awk -F, 'NR > 1 {print $3}' Tickets/inbox.csv | sort > report/services.txt
```

**11. Prepare an escalation**

```bash
mkdir -p bundle
grep 'ERROR' logs/app.log | head -n 1 > bundle/escalation.txt
grep 'WARN' logs/app.log | tail -n 1 >> bundle/escalation.txt
```

**12. Reconcile a queue**

```bash
mkdir -p report
awk -F, 'NR > 1 {print $1}' Tickets/inbox.csv | cat - Tickets/closed.txt | sort -u > report/all-ids.txt
```

Verify with `python3 ../files_lab.py check .`.

</details>

<details>
<summary>PowerShell · Orders 1–12</summary>

**1. Preserve the handoff**

```powershell
New-Item -ItemType Directory -Path archive -Force | Out-Null
Copy-Item Documents/notes.txt archive/notes.txt
```

**2. Isolate failures**

```powershell
Get-Content logs/app.log | Where-Object { $_ -match 'ERROR' } | Set-Content errors.txt
```

**3. Priority dispatch**

```powershell
Import-Csv Tickets/inbox.csv | Where-Object { $_.priority -eq 'P1' } |
    Select-Object -ExpandProperty id | Set-Content priority.txt
```

**4. Restore the worker budget**

```powershell
if (-not (Test-Path config/service.bak)) {
    Copy-Item config/service.conf config/service.bak
}
(Get-Content config/service.bak) -replace '^workers=.*', 'workers=6' |
    Set-Content config/service.conf
```

**5. Group failing endpoints**

```powershell
Get-Content logs/access.log | Where-Object { $_ -match ' 503$' } |
    ForEach-Object { ($_ -split ' ')[1] } | Sort-Object -Unique | Set-Content unavailable.txt
```

**6. Normalize asset ownership**

```powershell
Import-Csv Downloads/assets.csv | ForEach-Object { $_.team.ToUpperInvariant() } |
    Sort-Object -Unique | Set-Content teams.txt
```

**7. Count timeouts**

```powershell
New-Item -ItemType Directory -Path metrics -Force | Out-Null
@(Select-String -Path logs/app.log -Pattern 'timeout').Count | Set-Content metrics/count.txt
```

**8. Create the evidence bundle**

```powershell
New-Item -ItemType Directory -Path bundle -Force | Out-Null
Get-Content logs/app.log -TotalCount 2 | Set-Content bundle/sample.txt
Get-Content logs/access.log -Tail 1 | Add-Content bundle/sample.txt
```

**9. Release manifest**

```powershell
'{"service":"desk","port":8000,"enabled":true}' | Set-Content Projects/release.json
```

**10. Build a service list**

```powershell
New-Item -ItemType Directory -Path report -Force | Out-Null
Import-Csv Tickets/inbox.csv | Select-Object -ExpandProperty service |
    Sort-Object | Set-Content report/services.txt
```

**11. Prepare an escalation**

```powershell
New-Item -ItemType Directory -Path bundle -Force | Out-Null
Get-Content logs/app.log | Where-Object { $_ -match 'ERROR' } |
    Select-Object -First 1 | Set-Content bundle/escalation.txt
Get-Content logs/app.log | Where-Object { $_ -match 'WARN' } |
    Select-Object -Last 1 | Add-Content bundle/escalation.txt
```

**12. Reconcile a queue**

```powershell
New-Item -ItemType Directory -Path report -Force | Out-Null
$openIds = Import-Csv Tickets/inbox.csv | Select-Object -ExpandProperty id
$closedIds = Get-Content Tickets/closed.txt
($openIds + $closedIds) | Sort-Object -Unique | Set-Content report/all-ids.txt
```

Verify with `py -3 ../files_lab.py check .`.

</details>
