# Project 15: AI-Powered Incident Resolution Assistant

Agents lose time searching for how similar problems were solved.

> **Status:** example code, syntax-checked only. It has **not** been run or tested in a ServiceNow instance. Record your own results.

**MVP:** Retrieval only: show similar resolved incidents and published knowledge articles. No external AI needed. The MVP is rule-based search, not AI; describe it that way.

**Capability class:** B (retrieval). C: Now Assist is licensed. D: advanced stage calls an external LLM API.
(A native, B custom, C licensed, D external. See [the legend](../../docs/common-setup.md).)

## Documents
| File | Content |
|---|---|
| [requirements.md](requirements.md) | Requirements and limitations |
| [architecture.md](architecture.md) | Diagrams |
| [data-model.md](data-model.md) | Tables, fields, relationships |
| [implementation-guide.md](implementation-guide.md) | Build steps and security |
| [test-cases.md](test-cases.md) | Positive and negative tests |
| [interview-questions.md](interview-questions.md) | Practice questions |
| [resume-bullets.md](resume-bullets.md) | Example bullets |
| [screenshots/](screenshots/README.md) | Evidence checklist |

## Demonstration (5 minutes)
1. State the business problem.
2. Show the data model.
3. Run one positive test: Incident similar to a resolved one.
4. Run one negative test: No similar data.
5. Explain one script and one limitation.
