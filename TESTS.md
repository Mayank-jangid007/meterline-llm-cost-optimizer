# Tests

Run `npm test`. Node's built-in runner, TypeScript stripped natively, 15 tests, all
passing at the time of writing.

## Cost engine, `tests/engine.test.ts` (9)

1. Monthly cost math: tokens times price per 1M.
2. Caching discounts only the repeated share of input, not all of it.
3. Batch share halves only that share.
4. No double counting. Lever savings sum exactly to the total saving. This is the
   one I care about most.
5. The recommended model meets the requested quality tier, checked at all 4 levels.
6. An already-cheap setup gets the under-$50 verdict.
7. A big spender gets the over-$1,000 Meterline verdict.
8. The catalog really has 6 providers with flagship, mid and small each.
9. Top-3 comparison comes back sorted and tier-safe.

## Intake and share, `tests/intake.test.ts` (6)

10. LLM JSON wrapped in code fences still gets extracted.
11. Invalid LLM fields get clamped or replaced, never trusted as-is.
12. Garbage LLM output yields no workloads, so the fallback path runs.
13. The rule parser understands a typical support-chatbot description.
14. It converts per-day volume to monthly and flags the fields it guessed.
15. A share link round-trips and contains no personal fields. Bad links return null.
