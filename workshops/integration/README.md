# Workshop · Build a support assistant’s retrieval layer

A user can connect to the VPN but cannot resolve private names. Trace ticket 101 all the way from a local Python client to a separate MCP server, then use the ticket summary to retrieve relevant runbooks. Diagnose a deliberate retrieval miss and measure whether your fix helped.

**Time** 45–75 minutes · **Needs** Python 3.10 or newer, with its standard library. The data is synthetic. No accounts, keys, packages, model downloads or network access are needed. The two Python processes communicate over pipes. Workshop work stays separate from the browser app’s XP and progress.

## Run it

Open a terminal in this folder. On macOS, open Terminal, type `cd ` with a trailing space, drag the `integration` folder onto the window and press Return. Check the interpreter and run these commands. On Windows, replace `python3` with `py -3` if needed.

```sh
python3 --version
python3 client.py
python3 client.py --trace --ticket 102
python3 client.py --query "DNS over VPN" --limit 1
python3 client.py --evaluate
python3 -m unittest -v
```

The default run should show K1 followed by K6. Ticket 102 should lead to K2. The trace prints actual JSON-RPC frames to standard error, separately from human-readable output. You should see ten passing tests. The client launches the correct server automatically. Running the server by itself waits for input.

## Inspect the design

| File | Responsibility |
| --- | --- |
| `client.py` | Launch the server, negotiate a version, inspect tool definitions, call two approved tools and score retrieval |
| `server.py` | Read one UTF-8 JSON-RPC frame per line, track session state, validate arguments and respond |
| `corpus.py` | Keep seven fictional tickets and eight guides, build a small word index, and rank matches |
| `test_integration.py` | Exercise validation, errors, real cross-process communication and quality thresholds |

The workshop implements a narrow subset of MCP revision **2025-11-25**. It supports initialization, the initialized notification, ping, tool listing and tool calls over stdio. The client is sequential. The server returns its entire catalog in one page. The lab omits production authentication, concurrent work, remote transports, reconnects, cancellation, generic schema validation and message size defenses. Keep it paired with its supplied client and synthetic data.

The client acts as a deterministic controller. It takes the ticket summary returned by `get_ticket` and uses it as the query for `search_guides`. Every retrieved excerpt includes its source ID and matched terms. This implements retrieval and tool use. A generative answer stage would need its own grounding checks and evaluation.

## 1 · Map the protocol

Run `python3 client.py --trace --ticket 102`. Find each request ID. Identify the only client frame without an ID. Explain why there is no JSON-RPC reply to that frame. Find where the server announces tool support, then where it declares the fields that search requires.

Try `python3 client.py --trace --ticket 999`. The program should exit with a tool error. Compare this with the test named `test_known_and_unknown_tools`. A known tool with a missing record reports `result.isError`. An unknown tool in this server returns a JSON-RPC error.

**Checkpoint** · The normal ticket trace has four requests, four replies and one notification. The server announces its tools capability during initialization and lists the schemas in response 2.

## 2 · Measure before changing search

Run both evaluations and keep their per-ticket output.

```sh
python3 client.py --evaluate --limit 1
python3 client.py --evaluate --limit 2
python3 client.py --ticket 106
python3 client.py --ticket 107
```

The index lowercases text, drops some common words and uses distinct terms. For each shared term, the score adds `1 + ln((1 + document count) / (1 + documents containing that term))`. Each title match gets twice that weight. A rare term carries more weight than one shared by many documents. A guide with no overlap gets no result. Tied scores sort by guide ID.

The label set in `client.py` defines which runbooks are useful for each ticket. The benchmark treats the six answerable cases equally. For each case, precision at k divides relevant results by k, including unfilled slots. Recall at k divides relevant results by the total relevant labels. Top-1 hit rate checks just the first result. A separate accuracy score counts correct empty responses on cases with no relevant guide.

| Original index | Mean precision | Mean recall | Top-1 hit rate | Correct no-answer |
| --- | ---: | ---: | ---: | ---: |
| k = 1 | 83.3% | 66.7% | 83.3% | 1 of 1 |
| k = 2 | 58.3% | 83.3% | 83.3% | 1 of 1 |

**Checkpoint** · Ticket 106 requests monitor help. The guides say “display.” Ticket 107 asks about furniture, so its empty result is appropriate. The single no-answer case cannot establish production reliability. Explain why precision fell as k increased even though recall improved.

## 3 · Improve a retrieval miss

Work in a copy of this folder. In `corpus.py`, extend the set returned by `tokens` to normalize a display synonym. Keep the same preprocessing for both the query and the documents. Avoid branching on ticket IDs or copying benchmark labels into the search function.

Before running the benchmark, predict the change in hits on ticket 106. Re-run the tests, the two evaluations and this counterexample.

```sh
python3 client.py --query "monitor CPU utilization"
```

**Acceptance criteria** · At k = 2, recover both K3 and K7 for 106 without changing ticket 107. All tests should pass. Ask whether your change introduced a false match for the CPU query. Add that counterexample as a new ticket with an empty label set and improve the rule.

<details>
<summary>One possible first patch and its tradeoff</summary>

Change `return set(...) - {...}` in `tokens` to `words = set(...) - {...}`. Keep the existing set of stop words. Append these lines inside the function.

```python
    if "monitor" in words:
        words.add("display")
    return words
```

The original seven cases now produce 100% recall at k = 2. The broad synonym also treats monitoring CPU usage like a display question. Try checking additional context such as “second,” “flickers” or “screen” before expanding. Add fresh cases for several phrasings and reserve some for evaluation only.

</details>

## 4 · Add a read-only tool

Implement `read_guide` to return one full guide by ID. Add its schema to `TOOLS`, dispatch it in `call`, then extend the client’s explicit allowlist. Allow exactly one string field named `id`. Return a tool error for an unknown guide. Keep the structured payload and serialized text consistent.

Add tests for success, a missing guide, an extra argument and the new catalog. Replace the old two-tool count assertion with an exact set of expected names. Finally, call the new tool for the highest-ranked hit, skipping that step on an empty result. Verify this path through `--trace`.

**Finish** · Write a short incident note with the original failure, the patch, before-and-after measurements, one counterexample and a rollback decision. Preserve the fixtures and test suite with your solution.

## Optional protocol reading

- [Initialization and shutdown](https://modelcontextprotocol.io/specification/2025-11-25/basic/lifecycle)
- [Standard I/O transport](https://modelcontextprotocol.io/specification/2025-11-25/basic/transports)
- [Tool discovery, results and errors](https://modelcontextprotocol.io/specification/2025-11-25/server/tools)
