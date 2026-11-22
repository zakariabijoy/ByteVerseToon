# Episode 001 · How binary search finds 23

The viewer sees a sorted row of seven numbers. A raised 3D block marks the
current comparison, and dimmed blocks show the candidates already discarded.
The regular edit explains each comparison. The Short opens directly on the
lookup and compresses the transitions into a single question and payoff.

| Claim | Evidence |
| --- | --- |
| Sorted order lets a midpoint comparison exclude a contiguous group of candidates. | Python's bisection documentation describes the sorted-order partition and shows how to check for an exact value after finding an insertion point. The sample uses a direct equality-checking binary search. [Python documentation](https://docs.python.org/3/library/bisect.html#searching-sorted-lists) |
| The example finds 23 with probes at 18, 31, and 23. | Run `python studio/episodes/001/demo.py` from the checkout root. The demo checks a match, an absent value and an empty input. |

| Beat | Active values | Probe |
| --- | --- | --- |
| Open on the sorted row | 3, 7, 11, 18, 23, 31, 42 | 18 |
| Keep the higher values | 23, 31, 42 | 31 |
| Keep the lower value | 23 | 23 |
| Hold the result | 23 | Match |

The [landscape edition](landscape.en.json) and [portrait edition](portrait.en.json)
contain the English narration, draft phrase cues, motion states and upload
copy. Render them as silent previews. For a voiced production, generate or
attach local recordings and align the cuts before review using the
[Studio workflow](../../README.md#narration-and-delivery).
