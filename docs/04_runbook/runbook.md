# Runbook: How to Set Up, Run and Repeat
Owner: Mahbuba (writing) / Rafi (commands)
Status: skeleton - commands marked [UNVERIFIED] are not tested yet
Last updated: 2026-12-22

## Golden rule
Only write a command as "works" after someone really ran it.
If nobody ran it yet, write [UNVERIFIED].

## 1. What you need first
- Git [UNVERIFIED version]
- Python 3.12 [UNVERIFIED version]
- uv (a Python helper tool) [UNVERIFIED version]

## 2. Get the code
git clone <repo-link>        [UNVERIFIED - ask Rafi for the real link]
cd <repo-folder>

## 3. Install
uv sync                      [UNVERIFIED]

## 4. Run the practice evaluation
(copy the exact command from the official repo README)

## 5. Check the files
uv run python -m kit check <path>       [UNVERIFIED]
uv run python -m kit artifacts <path>   [UNVERIFIED]

## 6. Repeat an old result
1. Find the run ID in 05_experiments/experiment_index.csv
2. Go to the saved commit SHA
3. Run the same command
4. Compare the new result with the saved result

## 7. If something breaks
| What I see | Why it may happen | What to try | Who checked |
|------------|-------------------|-------------|-------------|
| (empty)    |                   |             |             |

## 8. Questions for Rafi
- What is the real repository link?
- What is the exact run command?
