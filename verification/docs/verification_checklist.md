# Verification Checklist (Riana) - DRAFT v0.1

| # | Check | How I test it | Pass rule |
|---|-------|---------------|-----------|
| 1 | Arithmetic | Recalculate by hand + SymPy | Matches within tolerance |
| 2 | Units | Compare units on every number | No unit mismatch |
| 3 | Missing inputs | Remove one input on purpose | Reported as missing, never guessed |
| 4 | Source traceability | Every number points to a file/page/cell | No number without a source |
| 5 | Output format | Check required file name and fields | Matches the required format |

Tolerance (draft): 0.1 percent relative difference.
Assumption (draft): all examples are made up (synthetic) or public.