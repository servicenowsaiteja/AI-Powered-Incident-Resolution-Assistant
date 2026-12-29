# Implementation guide: AI-Powered Incident Resolution Assistant

Do the [common setup](../../docs/common-setup.md) first.

## Steps
1. Complete project 8 first (reuses DuplicateMatcher)
2. Create the Script Includes
3. Add a form UI Action named `Suggest resolution` (server side) using the script
4. Advanced only: create REST Message `LLM Service` with method `suggest` and variable ${body}; keep the API key in the record's credential settings

## Components: where to create them
| File | Where and when it runs |
|---|---|
| [ResolutionAssistant.js](src/script-includes/ResolutionAssistant.js) | Script Include ; Name: ResolutionAssistant ; Depends on DuplicateMatcher |
| [ui_action_suggest.js](src/scripts/ui_action_suggest.js) | UI Action ; Table: incident ; Name: Suggest resolution ; Form button ; Condition: gs.hasRole('itil') |
| [llm_draft.js](src/rest/llm_draft.js) | Advanced extension. Adapt payload and parsing to your provider's documentation. |

## Flow Designer
Not needed for the MVP.

## Security
UI Action condition: gs.hasRole('itil'). Use GlideRecordSecure for retrieval. Do not send data to an external service without your faculty's permission; use only fictitious data.

## Integration
Advanced: an external LLM through RESTMessageV2. Request and response formats differ by provider, so adapt the payload and parsing to the provider's official documentation. Costs and data terms apply.

## Error handling
Read messages shown on the form, then System Logs > System Log > All. Use Script Debugger for server scripts and the browser console for client scripts.
