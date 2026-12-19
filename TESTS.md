# Tests

Run `npm test`. Node's built-in runner, TypeScript stripped natively, 27 tests, all
passing at the time of writing.

## Cost engine, `tests/engine.test.ts` (15)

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
10. Hidden costs priced separately: system prompt, resent history, retries.
11. History-trimming and retry-reduction levers save the exact expected amounts
    and still sum to the total saving, no double counting.
12. Hidden tokens clamp inside avg input; retry rate clamps to 100%.
13. No hidden inputs means zero hidden cost and the old math is unchanged.
14. Negative requests/tokens/shares clamp to zero; costs never go negative.
15. Annual saving is the unrounded monthly saving times 12.

## Intake and share, `tests/intake.test.ts` (7)

16. LLM JSON wrapped in code fences still gets extracted.
17. Invalid LLM fields get clamped or replaced, never trusted as-is.
18. Garbage LLM output yields no workloads, so the fallback path runs.
19. The rule parser understands a typical support-chatbot description.
20. It converts per-day volume to monthly and flags the fields it guessed.
21. A share link round-trips and contains no personal fields. Bad links return null.
22. Share-page annual saving comes from the unrounded monthly figure, so it
    matches the report card exactly (no rounded-monthly-times-12 drift).

## Bonus features, `tests/bonus.test.ts` (5)

23. Spot-check token estimate is chars/4, at least 1.
24. Same prompt priced cheaper on the recommended model; per-1,000 and
    monthly-at-volume savings agree.
25. Spot-check caps prompt at 1,000 chars and output at 256 tokens.
26. Embed snippet is one script tag pointing at this origin's widget.js.
27. Widget estimate reuses the engine and clamps silly inputs.
