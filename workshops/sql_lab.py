#!/usr/bin/env python3
"""TechQuest offline SQLite workbench. Usage: python3 sql_lab.py [--task N | --test]"""
import argparse
import math
import random
import sqlite3
from collections import Counter
from typing import NamedTuple

SCHEMA = """CREATE TABLE services(id INTEGER PRIMARY KEY, name TEXT UNIQUE NOT NULL);
CREATE TABLE agents(id INTEGER PRIMARY KEY, name TEXT NOT NULL);
CREATE TABLE tickets(
  id INTEGER PRIMARY KEY, service_id INTEGER NOT NULL REFERENCES services(id),
  agent_id INTEGER REFERENCES agents(id), priority INTEGER NOT NULL,
  opened INTEGER NOT NULL, closed INTEGER
);
CREATE TABLE replies(id INTEGER PRIMARY KEY, ticket_id INTEGER NOT NULL REFERENCES tickets(id),
                     sent INTEGER NOT NULL);
CREATE TABLE dependencies(service_id INTEGER REFERENCES services(id),
                          depends_on INTEGER REFERENCES services(id),
                          PRIMARY KEY(service_id, depends_on));
CREATE TABLE outages(service_id INTEGER REFERENCES services(id),
                     start_min INTEGER NOT NULL, end_min INTEGER NOT NULL);"""
NOTES = """Times are integer minutes from 00:00 on day 0. Divide by 1440 for the day.
NULL closed means still open. NULL agent_id means unassigned. Priority 1 is most urgent.
Every reply is human. Dependencies point from a caller to a required service.
Outages include start_min and exclude end_min. All facts are fictional."""
HELP = """Enter one SQLite query over one or more lines. End with ; to run and grade it.
Explore freely. A mismatch never costs points. Aliases can vary. Row and column order matter.
  .task [N]    Show the brief or jump to 1–12    .next / .prev    Change tasks
  .schema      Show tables and time units        .data TABLE      Inspect sample rows
  .hint        Get a nudge                       .solution        Show worked SQL
  .run         Run a buffer or repeat SQL        .clear           Discard buffer
  .progress    View this session's passes        .quit            End session
  .help        Show commands
All grading uses real in-memory queries. Four datasets include edge cases.
No files, accounts or external services are needed. Progress lasts for this session.
Restart any time with python3 sql_lab.py --task N."""


class Task(NamedTuple):
    name: str
    goal: str
    hint: str
    sql: str
    why: str


TASKS = [
    Task('Oldest first',
         'Return id, opened for all open tickets, sorted by opened then id ascending.',
         'Use IS NULL on closed. Two tickets can arrive in the same minute.',
         '''SELECT id, opened
FROM tickets
WHERE closed IS NULL
ORDER BY opened, id;''',
         'A second sort key stabilizes the display when arrival times tie.'),
    Task('Unassigned and urgent',
         'Find the first 3 open, unassigned tickets of priority 1 or 2. Return id, priority, opened. Sort by priority, opened, id ascending.',
         'Combine all three filters with AND. Use IN (1, 2) to avoid an OR precedence bug.',
         '''SELECT id, priority, opened
FROM tickets
WHERE agent_id IS NULL AND closed IS NULL AND priority IN (1, 2)
ORDER BY priority, opened, id
LIMIT 3;''',
         'Filtering before sorting and limiting prevents closed or assigned tickets from consuming slots.'),
    Task('Resolution report',
         'For each service with closed tickets, return service_id, number closed, mean resolution minutes rounded to 1 decimal. Order by service_id.',
         'Filter before grouping. Resolution is closed minus opened. ROUND(AVG(...), 1) rounds the final mean.',
         '''SELECT service_id, COUNT(*), ROUND(AVG(closed - opened), 1)
FROM tickets
WHERE closed IS NOT NULL
GROUP BY service_id
ORDER BY service_id;''',
         'A same-minute resolution contributes zero. It must stay in the denominator.'),
    Task('Keep the idle agents',
         'Return every agent’s id, name and number of assigned open tickets. Include zero counts. Order by agent id.',
         'LEFT JOIN from agents. Put the open condition in ON, then count a non-null ticket key.',
         '''SELECT a.id, a.name, COUNT(t.id)
FROM agents a
LEFT JOIN tickets t ON t.agent_id = a.id AND t.closed IS NULL
GROUP BY a.id, a.name
ORDER BY a.id;''',
         'A filter in WHERE can remove agents with only closed tickets. COUNT(*) would count placeholder rows.'),
    Task('Never answered',
         'List open tickets that have never received a reply. Return ticket id and service name, ordered by ticket id.',
         'Join services for names. A correlated NOT EXISTS checks for the absence of matching replies.',
         '''SELECT t.id, s.name
FROM tickets t
JOIN services s ON s.id = t.service_id
WHERE t.closed IS NULL
  AND NOT EXISTS (SELECT 1 FROM replies r WHERE r.ticket_id = t.id)
ORDER BY t.id;''',
         'NOT EXISTS expresses absence without multiplying tickets by their reply count.'),
    Task('Repeated escalations',
         'Find services with at least 2 distinct priority-1 tickets that received replies. Include closed tickets. Return service_id and distinct ticket count, highest count first, then service_id ascending.',
         'Count distinct ticket IDs after joining replies. Apply the threshold in HAVING.',
         '''SELECT t.service_id, COUNT(DISTINCT t.id) AS n
FROM tickets t JOIN replies r ON r.ticket_id = t.id
WHERE t.priority = 1
GROUP BY t.service_id
HAVING COUNT(DISTINCT t.id) >= 2
ORDER BY n DESC, t.service_id;''',
         'A ticket with several replies contributes once. HAVING filters groups after counting.'),
    Task('First-response objective',
         'For every service with tickets, return service_id, total tickets and percentage whose FIRST reply arrived within 15 minutes inclusive. Missing replies fail. Include closed tickets. Round percent to 1 decimal. Order by service_id.',
         'Build one row per ticket with MIN(sent) in a CTE. Left join it and average a CASE yielding 100.0 or 0.0.',
         '''WITH first_reply AS (
  SELECT ticket_id, MIN(sent) AS first_sent FROM replies GROUP BY ticket_id
)
SELECT t.service_id, COUNT(*),
       ROUND(AVG(CASE WHEN f.first_sent - t.opened <= 15
                      THEN 100.0 ELSE 0.0 END), 1)
FROM tickets t LEFT JOIN first_reply f ON f.ticket_id = t.id
GROUP BY t.service_id
ORDER BY t.service_id;''',
         'Averaging percentage contributions avoids integer division. Unanswered tickets still count against this objective.'),
    Task('Two latest tickets per service',
         'For each service, return up to 2 most recently opened tickets (any status). Return service_id, ticket id, opened. Order by service_id ascending, then opened and id descending.',
         'Use ROW_NUMBER() OVER (PARTITION BY ... ORDER BY ...) in a CTE. Apply the rank cutoff in the outer query.',
         '''WITH ranked AS (
  SELECT service_id, id, opened,
         ROW_NUMBER() OVER (PARTITION BY service_id ORDER BY opened DESC, id DESC) AS rn
  FROM tickets
)
SELECT service_id, id, opened FROM ranked WHERE rn <= 2
ORDER BY service_id, opened DESC, id DESC;''',
         'ROW_NUMBER gives an exact cap. RANK on time alone could return too many ties.'),
    Task('Reconstruct the live backlog',
         'Return one row per distinct opening or closing minute across all services. Output minute and open count immediately after all events at that minute, in time order. Include minutes with zero net change.',
         'UNION ALL +1 openings and −1 closings. Sum per minute before taking a running SUM over ordered minutes.',
         '''WITH events AS (
  SELECT opened AS minute, 1 AS delta FROM tickets
  UNION ALL
  SELECT closed, -1 FROM tickets WHERE closed IS NOT NULL
), grouped AS (
  SELECT minute, SUM(delta) AS change FROM events GROUP BY minute
)
SELECT minute, SUM(change) OVER (
  ORDER BY minute ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
) AS backlog
FROM grouped ORDER BY minute;''',
         'UNION ALL keeps simultaneous events. Grouping first avoids artificial within-minute spikes.'),
    Task('A week with quiet days',
         'Return day numbers 0 through 6, tickets opened that day, and total opened over that day plus the two preceding days. Include empty days, count pre-day-0 demand as zero and sort by day.',
         'Use a recursive CTE for the calendar. LEFT JOIN ticket counts before applying ROWS BETWEEN 2 PRECEDING AND CURRENT ROW.',
         '''WITH RECURSIVE days(d) AS (
  SELECT 0 UNION ALL SELECT d + 1 FROM days WHERE d < 6
), daily AS (
  SELECT d, COUNT(t.id) AS n FROM days
  LEFT JOIN tickets t ON t.opened / 1440 = d GROUP BY d
)
SELECT d, n, SUM(n) OVER (ORDER BY d ROWS BETWEEN 2 PRECEDING AND CURRENT ROW)
FROM daily ORDER BY d;''',
         'ROWS counts records. A dense calendar is what makes three consecutive records represent three days.'),
    Task('Trace the dependency graph',
         'Find all direct or indirect dependencies of the service named portal, excluding portal itself. Cycles and multiple routes are possible. Return each dependency id and name once, ascending by id.',
         'Seed WITH RECURSIVE from portal. Recurse from service_id to depends_on. Use UNION to remove previously visited IDs and avoid accumulating paths or depths.',
         '''WITH RECURSIVE reachable(id) AS (
  SELECT id FROM services WHERE name = 'portal'
  UNION
  SELECT d.depends_on FROM dependencies d JOIN reachable r ON d.service_id = r.id
)
SELECT s.id, s.name FROM services s JOIN reachable r ON r.id = s.id
WHERE s.name <> 'portal'
ORDER BY s.id;''',
         'Keeping only the ID in the recursive state lets UNION break cycles. A changing depth column would defeat that deduplication.'),
    Task('Downtime without double counting',
         'Merge overlapping OR touching outage intervals within each service. Return service_id, merged start, merged end for every merged interval, sorted by service_id then start. Some intervals are nested or duplicated.',
         'Deduplicate exact intervals. Compare each start to MAX(end_min) over all previous rows for that service. A running count of new groups creates an island ID. LAG alone can miss enclosing intervals.',
         '''WITH unique_ranges AS (
  SELECT DISTINCT service_id, start_min, end_min FROM outages
), spans AS (
  SELECT *, MAX(end_min) OVER (
    PARTITION BY service_id ORDER BY start_min, end_min
    ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING
  ) AS previous_end FROM unique_ranges
), islands AS (
  SELECT *, SUM(CASE WHEN previous_end IS NULL OR start_min > previous_end
                     THEN 1 ELSE 0 END) OVER (
    PARTITION BY service_id ORDER BY start_min, end_min
    ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
  ) AS island FROM spans
)
SELECT service_id, MIN(start_min), MAX(end_min)
FROM islands GROUP BY service_id, island ORDER BY service_id, MIN(start_min);''',
         'A single prior end can fall inside a longer interval. The running maximum preserves the furthest reachable boundary. Sum each merged length for true service downtime.'),
]


def fixture(seed):
    """Build deterministic cases, including unseen IDs and shifted tie boundaries."""
    rng = random.Random(seed)
    names = ['portal', 'auth', 'search', 'cache', 'billing', 'metrics']
    if seed:
        rng.shuffle(names)
    services = list(enumerate(names, 1))
    agents = [(1, 'Ren'), (2, 'Lee'), (3, 'Ari'), (4, 'Ali'), (5, 'Ren')]
    ids = {name: sid for sid, name in services}
    edges = [('portal','auth'), ('portal','search'), ('auth','cache'),
             ('cache','auth'), ('search','cache'), ('billing','portal')]
    if seed % 2:
        edges += [('cache','billing')]
    dependencies = [(ids[a],ids[b]) for a,b in edges]
    # Service, agent, priority, opened, duration and reply delays.
    records = [
        (1,1,1,10,30,[15,21]), (1,2,1,10,None,[3,4]), (2,None,1,11,None,[]),
        (2,3,2,20,0,[0]), (2,1,1,40,130,[16,91]), (3,None,2,40,None,[]),
        (4,None,1,1450,None,[19]), (1,None,2,1450,None,[]),
        (1,3,3,1460,31,[]), (2,2,1,4320,None,[1]), (3,1,3,4500,None,[15]),
        (1,None,1,4501,None,[]), (5,3,1,8800,60,[6,8,12]),
    ]
    if seed:
        for _ in range(seed * 4):
            duration = rng.choice([None, 0, 20, 60, 75])
            delay = rng.choice([0, 15, 16, None])
            replies = [] if delay is None or (duration is not None and delay > duration) else [delay]
            records.append((rng.randint(1,5), rng.choice([None,1,2,4]), rng.randint(1,4),
                            rng.randint(0,6)*1440+rng.choice([0,10,40]),duration,replies))
        rng.shuffle(records)
    tickets, replies = [], []
    for i,(sid,agent,p,opened,duration,delays) in enumerate(records,101+seed*100):
        closed = None if duration is None else opened+duration
        tickets.append((i,sid,agent,p,opened,closed))
        for delay in delays:
            replies.append((len(replies)+1,i,opened+delay))
    outages = [(1,1,20),(1,2,4),(1,19,22),(1,22,24),(1,22,24),(1,26,30),
               (2,3,5),(2,3,6),(2,7,10),(4,9,18)]
    for _ in range(seed*5):
        start = rng.randrange(32)
        outages.append((rng.randint(1,5),start,start+rng.randint(1,8)))
    return dict(services=services, agents=agents, tickets=tickets, replies=replies,
                dependencies=dependencies, outages=outages)


# Read-only, small educational queries. This is a local learning tool, not a security sandbox.
FUNCTIONS = set('''abs avg cast ceil coalesce count date datetime dense_rank first_value floor
    group_concat ifnull iif instr lag last_value lead length like lower ltrim max min
    nth_value ntile nullif rank replace round row_number rtrim sign strftime substr substring
    sum total trim typeof upper'''.split())


# Some older wrappers omit the symbolic name for SQLite authorizer action 33.
READ_ACTIONS = {sqlite3.SQLITE_READ, sqlite3.SQLITE_SELECT, getattr(sqlite3,'SQLITE_RECURSIVE',33)}


def authorize(action, arg1, arg2, db, trigger):
    if action in READ_ACTIONS:
        return sqlite3.SQLITE_OK
    if action == sqlite3.SQLITE_FUNCTION and (arg2 or '').lower() in FUNCTIONS:
        return sqlite3.SQLITE_OK
    return sqlite3.SQLITE_DENY


def connect(rows):
    db = sqlite3.connect(':memory:')
    db.executescript('PRAGMA foreign_keys=ON; PRAGMA temp_store=MEMORY;\n'+SCHEMA)
    for table, data in rows.items():
        marks = ','.join('?' for _ in data[0])
        db.executemany(f'INSERT INTO {table} VALUES ({marks})', data)
    db.commit()
    db.execute('PRAGMA query_only=ON')
    if hasattr(db, 'setlimit'):
        db.setlimit(sqlite3.SQLITE_LIMIT_LENGTH, 65536)
        db.setlimit(sqlite3.SQLITE_LIMIT_COLUMN, 64)
    db.set_authorizer(authorize)
    return db


def run(db, sql):
    if len(sql) > 12000 or '\x00' in sql:
        raise ValueError('Use one short text query.')
    budget = 1500
    def check():
        nonlocal budget
        budget -= 1
        return budget <= 0
    db.set_progress_handler(check,1000)
    try:
        cur = db.execute(sql)
        if cur.description is None:
            raise ValueError('Enter a read-only query.')
        rows = cur.fetchmany(201)
        if len(rows) > 200:
            raise ValueError('More than 200 rows. Narrow the query or add LIMIT for exploration.')
        return [col[0] for col in cur.description],rows
    finally:
        db.set_progress_handler(None,0)


def show(cols, rows):
    def label(x):
        if x is None:
            return 'NULL'
        return ''.join(c if c.isprintable() else '?' for c in str(x))[:40]
    values = [[label(v) for v in row] for row in [cols]+rows]
    widths = [max(map(len,column)) for column in zip(*values)]
    for i,row in enumerate(values):
        print('  '.join(s.ljust(w) for s,w in zip(row,widths)))
        if not i:
            print('  '.join('-'*w for w in widths))
    print(f'{len(rows)} row(s)')


def compare(actual, expected):
    cols, rows = actual
    want_cols, want = expected
    if len(cols) != len(want_cols):
        return f'Expected {len(want_cols)} columns, got {len(cols)}.'
    if len(rows) != len(want):
        return f'Expected {len(want)} rows, got {len(rows)}. Check filters, joins and duplicates.'
    if rows != want and Counter(rows) == Counter(want):
        return 'The rows are correct. Check the ORDER BY keys and directions.'
    for i,(row,target) in enumerate(zip(rows,want),1):
        for j,(value,answer) in enumerate(zip(row,target),1):
            if value == answer:
                continue
            if isinstance(value,(float,int)) and isinstance(answer,(float,int)):
                if math.isclose(value,answer,abs_tol=1e-8,rel_tol=0):
                    continue
            return f'Row {i}, column {j} expected {answer!r}. Compare your calculation and ordering.'
    return ''


def grade(dbs, task, sql, display=True):
    for i,db in enumerate(dbs):
        result = run(db,sql)
        if display and not i:
            show(*result)
        problem = compare(result, run(db,task.sql))
        if problem:
            if display:
                print(('Sample' if not i else f'Alternate case {i}')+' · '+problem)
                if i:
                    print('Try .case',i,'to inspect those rows.')
            return False
    return True


def reference(rows):
    """Independent Python calculations for --test, in task order."""
    from decimal import Decimal, ROUND_HALF_UP
    def rounded(n,den):
        return float((Decimal(n)/den).quantize(Decimal('0.1'),rounding=ROUND_HALF_UP))
    names = dict(rows['services'])
    tickets = rows['tickets']
    pending = [t for t in tickets if t[5] is None]
    replies = {}
    for _,tid,sent in rows['replies']:
        replies[tid] = min(replies.get(tid,sent),sent)
    yield sorted([(t[0],t[4]) for t in pending],key=lambda r:(r[1],r[0]))
    yield sorted([(t[0],t[3],t[4]) for t in pending if t[2] is None and t[3]<=2],
                 key=lambda r:(r[1],r[2],r[0]))[:3]
    closed, escalations, objective, latest = [],[],[],[]
    for sid in sorted(names):
        relevant = [t for t in tickets if t[1]==sid]
        durations = [t[5]-t[4] for t in relevant if t[5] is not None]
        if durations:
            closed.append((sid,len(durations),rounded(sum(durations),len(durations))))
        n = sum(t[0] in replies and t[3]==1 for t in relevant)
        if n>=2:
            escalations.append((sid,n))
        if relevant:
            good = sum(t[0] in replies and replies[t[0]]-t[4]<=15 for t in relevant)
            objective.append((sid,len(relevant),rounded(100*good,len(relevant))))
        for t in sorted(relevant,key=lambda t:(t[4],t[0]),reverse=True)[:2]:
            latest.append((sid,t[0],t[4]))
    yield closed
    yield [(aid,name,sum(t[2]==aid for t in pending)) for aid,name in rows['agents']]
    yield sorted((t[0],names[t[1]]) for t in pending if t[0] not in replies)
    yield sorted(escalations,key=lambda r:(-r[1],r[0]))
    yield objective
    yield latest
    minutes = sorted({m for t in tickets for m in t[4:6] if m is not None})
    yield [(m,sum(t[4]<=m and (t[5] is None or t[5]>m) for t in tickets)) for m in minutes]
    counts = Counter(t[4]//1440 for t in tickets)
    yield [(d,counts[d],sum(counts[i] for i in range(d-2,d+1))) for d in range(7)]
    portal = next(i for i,name in names.items() if name=='portal')
    seen = {portal}
    for _ in names:
        seen |= {b for a,b in rows['dependencies'] if a in seen}
    yield [(i,names[i]) for i in sorted(seen-{portal})]
    spans = []
    for sid,start,end in sorted(rows['outages']):
        if spans and sid==spans[-1][0] and start<=spans[-1][2]:
            spans[-1] = (sid,spans[-1][1],max(end,spans[-1][2]))
        else:
            spans.append((sid,start,end))
    yield spans


def test(dbs):
    for seed,db in enumerate(dbs):
        expected = list(reference(fixture(seed)))
        assert len(expected) == len(TASKS)
        for i,(task,rows) in enumerate(zip(TASKS,expected),1):
            result = run(db,task.sql)
            assert result[1] == rows, (seed,i,result,rows)
    for task in TASKS:
        assert grade(dbs,task,task.sql,False)
        assert not grade(dbs,task,'SELECT 1;',False)
    assert grade(dbs,TASKS[0],'SELECT id AS number, opened FROM tickets WHERE closed ISNULL ORDER BY 2,1;',False)
    assert not grade(dbs,TASKS[0],TASKS[0].sql.replace('opened, id','opened, id DESC'),False)
    for invalid in ['DELETE FROM tickets;', 'ATTACH DATABASE ":memory:" AS other;',
                    'SELECT 1; SELECT 2;', 'PRAGMA query_only=OFF;',
                    'WITH RECURSIVE bad(n) AS (SELECT 1 UNION ALL SELECT n+1 FROM bad) SELECT SUM(n) FROM bad;']:
        try:
            run(dbs[0],invalid)
        except sqlite3.Error:
            continue
        raise AssertionError(invalid)
    print(f'Passed {len(TASKS)} query solutions × {len(dbs)} fixtures, independent Python checks and grading safeguards.')


def repl(dbs,index):
    solved = set()
    active = 0
    sql = ''
    buf = ''
    def brief():
        task = TASKS[index]
        print(f'\n[{index+1}/{len(TASKS)}] {task.name}\n{task.goal}')
        print('Use .data tickets to inspect rows, .schema for tables or .hint for a nudge.')
    print('TechQuest  /  SQL workbench\n'+HELP+'\n  .case 0–3    Select dataset for .data (0 is the main sample)\n\n'+NOTES)
    brief()
    while True:
        try:
            line = input('... ' if buf else 'sql> ')
        except (EOFError,KeyboardInterrupt):
            print()
            break
        if not line.strip():
            continue
        task = TASKS[index]
        if line.strip().startswith('.'):
            parts = line.strip().split()
            cmd = parts[0].lower()
            arg = parts[1] if len(parts)>1 else ''
            if cmd in ('.quit','.exit','.q'):
                break
            if cmd == '.run':
                sql = buf.strip() or sql
                buf = ''
                if not sql:
                    print('No SQL entered yet.')
                    continue
            elif cmd in ('.task','.next','.prev'):
                target = index
                if cmd=='.task' and arg:
                    target = int(arg)-1 if arg in map(str,range(1,len(TASKS)+1)) else -1
                if cmd=='.next':
                    target += 1
                if cmd=='.prev':
                    target -= 1
                if 0 <= target < len(TASKS):
                    if target != index:
                        buf = sql = ''
                        index = target
                    brief()
                else:
                    print('Use .task 1 through .task 12, .progress or .quit.')
                continue
            else:
                if cmd == '.schema':
                    print(SCHEMA+'\n'+NOTES)
                elif cmd == '.help':
                    print(HELP+'\n  .case 0–3    Select dataset for .data (0 is the main sample)')
                elif cmd == '.progress':
                    for n,item in enumerate(TASKS):
                        print('[x]' if n in solved else '[ ]',n+1,item.name)
                elif cmd == '.hint':
                    print(task.hint)
                elif cmd == '.solution':
                    print(task.sql+'\n'+task.why)
                elif cmd == '.clear':
                    buf = ''
                elif cmd == '.data':
                    if arg in fixture(0):
                        print(f'Dataset {active} · {arg}')
                        show(*run(dbs[active],f'SELECT * FROM {arg}'))
                    else:
                        print('Use .data followed by one of',', '.join(fixture(0)))
                elif cmd == '.case' and arg in ('0','1','2','3'):
                    active = int(arg)
                    print(f'.data now shows case {active}. Grading always starts with case 0.')
                else:
                    print('Unknown command or argument. Try .help')
                continue
        else:
            if '\x00' in line:
                print('Use ordinary SQL text without null bytes.')
                continue
            buf += line+'\n'
            if len(buf)>12000:
                print('Buffer cleared. Keep queries under 12,000 characters.')
                buf = ''
                continue
            if not sqlite3.complete_statement(buf):
                continue
            sql,buf = buf.strip(),''
        try:
            if grade(dbs,task,sql):
                solved.add(index)
                print('PASS · All four datasets. '+task.why)
                print('All 12 complete!' if len(solved)==len(TASKS) else
                      ('Use .next to continue.' if index+1<len(TASKS) else 'Use .progress to review remaining tasks.'))
        except (sqlite3.Error, ValueError, OverflowError) as error:
            print('Query stopped:',error)
            print('Use one read-only query and standard functions. A step budget stops runaway recursion.')
    print(f'Session complete · {len(solved)}/{len(TASKS)} passed. Reopen task {index+1} with --task {index+1}.')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--test',action='store_true',help='Check all exercises and grading behavior')
    parser.add_argument('--task',type=int,default=1,choices=range(1,len(TASKS)+1),help='Open a particular task')
    args = parser.parse_args()
    if sqlite3.sqlite_version_info < (3,25,0):
        parser.error('SQLite 3.25+ is required for window functions.')
    if args.test and not __debug__:
        parser.error('Run --test without Python optimization (-O).')
    dbs = [connect(fixture(i)) for i in range(4)]
    try:
        if args.test:
            test(dbs)
        else:
            repl(dbs,args.task-1)
    finally:
        for db in dbs:
            db.close()


if __name__=='__main__':
    main()
