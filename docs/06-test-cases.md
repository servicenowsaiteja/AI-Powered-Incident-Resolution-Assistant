# Test cases and expected results

Fill **Actual result** and **Pass/Fail** yourself after you run the test in your PDI. Empty cells mean the test has not been run.

| ID | Type | Steps | Expected result | Actual result | Pass/Fail |
|---|---|---|---|---|---|
| TC01 | Positive | Incident similar to a resolved one | Suggestion shown |  |  |
| TC02 | Positive | mask() on text with email | Email replaced |  |  |
| TC03 | Negative | No similar data | Clear no-result message |  |  |
| TC04 | Negative | LLM service down | Error message, form still works |  |  |
| TC05 | Negative | User without itil | Button hidden |  |  |

## How to record a result
1. Note the instance release.
2. Perform the steps exactly.
3. Write what the instance actually did.
4. If the result differs from the expected result, keep the failure and fix the configuration. Do not rewrite the expected result to match a failure.
