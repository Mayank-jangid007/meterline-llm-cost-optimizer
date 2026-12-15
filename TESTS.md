# Tests

Run: `npm test` (Node's built-in runner, TypeScript stripped natively). 15 tests, all passing.

## Cost engine (`tests/engine.test.ts`) — 9 tests
1. Monthly cost math: tokens × price per 1M.
2. Caching discounts only the repeated share of input.
3. Batch share halves only that share.
4. **No double counting**: lever savings sum exactly to total saving.
5. Recommended model meets the requested quality tier (all 4 quality levels).
6. Already-cheapest setup gets the honest under-$50 verdict.
7. Big spender gets the over-$1,000 Meterline verdict.
8. Catalog has 6 providers × flagship/mid/small.
9. Top-3 comparison is sorted and tier-safe.

## Intake + share (`tests/intake.test.ts`) — 6 tests
10. LLM JSON inside code fences is extracted.
11. Invalid LLM fields are clamped/replaced, never trusted.
12. Garbage LLM output yields no workloads (fallback path).
13. Rule parser understands a typical support-chatbot description.
14. Rule parser converts per-day volume and flags guessed fields.
15. Share link round-trips and contains no personal fields; bad links return null.
