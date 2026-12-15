# Verification Strategy and Quality Requirements

**Owner:** Riana (Research & Verification)
**Version:** 1.0 (first release, due 14 Dec 2026)
**Handover to:** Yousuf (lead), Abid (operations)

## 1. Purpose
Verify engineering outputs produced by the agent harness, independently of how the agent made them. A verification result must never depend on the same model that produced the answer.

## 2. Scope and boundaries
- I verify using **public or synthetic (made-up) examples only**.
- I do not access restricted competition task data, private harness code or hidden tasks.
- My calculations are **educational checks**, not certified engineering review. Uncertain engineering assumptions are flagged for qualified human review.
- Methodology findings go to Yousuf through approved team channels only.

## 3. What I verify
| ID | Area | Question I answer |
|----|------|-------------------|
| A1 | Arithmetic | Is every calculated value correct when recomputed another way? |
| A2 | Units | Are units and dimensions consistent everywhere (m vs mm, kN vs N)? |
| A3 | Missing or conflicting inputs | Are gaps and contradictions flagged instead of guessed? |
| A4 | Source traceability | Does every number point to a source file, page, sheet or cell? |
| A5 | Output format | Are required files, names, fields and schemas present and valid? |
| A6 | Validity level | Is the result syntactically, semantically and physically plausible? |

## 4. Test types
- **Positive:** good input, expected good result.
- **Negative:** bad input, expected clear failure.
- **Boundary:** values at the limits (zero, minimum, maximum).
- **Adversarial:** tricky inputs designed to fool the checker.
Expected answers are always worked out **independently** (by hand and with SymPy/NumPy), never copied from the agent.

## 5. Verification matrix (requirement, test, evidence)
| Req ID | Requirement | Test ID | Expected result | Severity if failed |
|--------|-------------|---------|-----------------|--------------------|
| VR-01 | Calculated values are correct | T-ARITH-01 | Matches independent result within tolerance | Critical |
| VR-02 | Units are consistent | T-UNIT-01 | Seeded unit error is detected | High |
| VR-03 | Missing input is flagged | T-MISS-01 | Reported as missing, never guessed | High |
| VR-04 | Conflicting inputs are flagged | T-CONF-01 | Conflict reported with both values | High |
| VR-05 | Numbers are traceable to a source | T-TRACE-01 | Number without source is reported | Medium |
| VR-06 | Output format is valid | T-SCHEMA-01 | Missing field or wrong file name is reported | Medium |
| VR-07 | Boundary values are handled | T-BOUND-01 | Zero and extreme values handled safely | Medium |

## 6. Result statuses
- **PASS:** check ran and evidence supports the result.
- **FAIL:** check ran and the result is wrong or invalid.
- **WARNING:** unresolved assumption or incomplete evidence needing review.
- **Missing evidence is never converted into a PASS.**

## 7. Severity levels
| Level | Meaning | Action |
|-------|---------|--------|
| Critical | Wrong result presented as correct, or a failed check silently passed | Blocks release. Report to Yousuf immediately |
| High | Unit error, missing or conflicting input not caught | Fix before release |
| Medium | Traceability gap or output format issue | Fix or document before release |
| Low | Wording or cosmetic issue | Fix when convenient |
No critical issue is silently waived. Unresolved issues are reported openly.

## 8. Tolerances and assumptions (team recommendations, open to review)
- Pure arithmetic: relative difference of 0.000000001 (1e-9) or less.
- Engineering results (rounded values): relative difference of 0.1 percent or less.
- Units: must match exactly, with no tolerance.
- Assumption: all test examples are synthetic or public.
- Assumption: formulas used for checks are standard textbook formulas, cited in notes.
- Tolerance choices will be explained per quantity as examples are added.

## 9. Evidence recorded for every test
Test ID, input fixture, expected output, actual output, status, severity, tool versions, date and run ID. Tests must be re-runnable from a clean setup.

## 10. Tools
Python 3.12+, pytest, Hypothesis, SymPy, NumPy, Pandas, Matplotlib, VS Code, Markdown. Environment: WSL2 Ubuntu 24.04.

## 11. Plan and deliverables
| Date | Deliverable |
|------|-------------|
| 14 Dec | This strategy and quality requirements |
| 18 Dec | Initial test cases and validation framework |
| 22 Dec | Independent verification module |
| 26 Dec | First QA results and failure report |
| 29 Dec | Expanded test coverage and security review |
| 1 Jan | Final verification framework and test results |
| 3 Jan | QA documentation and compliance report |
| 4 Jan | Final sign-off and handover |
| 5 Jan | Final submission quality review |

## 12. What I will NOT do
- Use restricted competition data or private harness code.
- Present educational calculations as certified engineering approval.
- Guess missing inputs or hide unresolved defects.
- Hard-code answers for public or hidden tasks.

## 13. Open questions for the team lead
1. Which approved channel should I use to send findings?
2. Which output schema will the harness use, so I can write schema checks?
3. Are the tolerances in section 8 acceptable?