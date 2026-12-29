<p align="center"><img src="https://pawan9-sudo.github.io/servicenow-student-project-hub/readmes/project-15/images/banner.png" alt="AI-Powered Incident Resolution Assistant" width="900"></p>

# AI-Powered Incident Resolution Assistant

![ServiceNow](https://img.shields.io/badge/Platform-ServiceNow-0b1f3a) ![Integration](https://img.shields.io/badge/Category-Integration-e87722) ![Advanced](https://img.shields.io/badge/Level-Advanced-1c3d66)

> **Status:** Starter project. The scripts are syntax-checked examples and have not yet been verified in a ServiceNow instance. Update this line after testing.

## Contents

- [Overview](#overview)
- [Business problem](#business-problem)
- [Features](#features)
- [Technologies](#technologies)
- [Architecture](#architecture)
- [Data model](#data-model)
- [Setup and installation](#setup-and-installation)
- [Implementation](#implementation)
- [Security](#security)
- [Sample data](#sample-data)
- [Testing and results](#testing-and-results)
- [Screenshots](#screenshots)
- [Issues and troubleshooting](#issues-and-troubleshooting)
- [Project tasks](#project-tasks)
- [Deployment](#deployment)
- [Demonstration](#demonstration)
- [Limitations and future work](#limitations-and-future-work)
- [Disclaimer](#disclaimer)

## Overview

An assistant that helps service desk agents find how similar problems were solved. Its core version uses rule-based search to suggest up to three similar resolved incidents and three published knowledge articles that the user is allowed to read. An optional advanced extension can draft a suggestion with an external AI model after masking personal data, and a person reviews it before anything is saved.

| Item | Details |
|---|---|
| Project | 15: AI-Powered Incident Resolution Assistant |
| Category | Integration |
| Level | Advanced |
| Platform | ServiceNow Personal Developer Instance (PDI) |
| Author | YOUR NAME |
| ServiceNow release | YOUR RELEASE |
| Repository | `servicenow-project-15-incident-resolution-assistant` |

## Business problem

Agents lose time searching for how similar problems were solved.

### Objective

Retrieval only: show similar resolved incidents and published knowledge articles. No external AI needed. The MVP is rule-based search, not AI; describe it that way.

## Features

1. Suggest up to 3 similar resolved incidents and 3 articles
2. Respect the user's read access
3. Advanced: draft suggestion with personal data masked
4. A human must review before anything is saved

## Technologies

**ServiceNow areas:** Incident Management, Knowledge Management

**Skills and tools:** Retrieval, GlideRecordSecure, UI Actions, Script Includes, ServiceNow Personal Developer Instance, JavaScript, Mermaid, Git and GitHub

**Capability notes:** B (retrieval). C: Now Assist is licensed. D: advanced stage calls an external LLM API.

_A = native platform, B = custom development, C = licensed product, D = external system._

## Architecture

### System architecture

<p align="center"><img src="https://pawan9-sudo.github.io/servicenow-student-project-hub/readmes/project-15/images/system.png" alt="System architecture" width="849"></p>

### Workflow

<p align="center"><img src="https://pawan9-sudo.github.io/servicenow-student-project-hub/readmes/project-15/images/workflow.png" alt="Workflow" width="311"></p>

### Data flow

<p align="center"><img src="https://pawan9-sudo.github.io/servicenow-student-project-hub/readmes/project-15/images/data-flow.png" alt="Data flow" width="830"></p>

### Integration flow

<p align="center"><img src="https://pawan9-sudo.github.io/servicenow-student-project-hub/readmes/project-15/images/integration.png" alt="Integration flow" width="724"></p>

## Data model

| Table | Type | Fields |
|---|---|---|
| `incident` | Native | short_description, close_notes, state |
| `kb_knowledge` | Native | short_description, text, workflow_state |

### Relationships

<p align="center"><img src="https://pawan9-sudo.github.io/servicenow-student-project-hub/readmes/project-15/images/tables.png" alt="Table relationships" width="216"></p>

## Setup and installation

### Prerequisites

- A ServiceNow PDI from https://developer.servicenow.com with admin access
- The elevated `security_admin` role for any ACL changes
- A GitHub account

### Prepare the instance

1. Sign in to the PDI and note the release name. State values and plugin availability can differ by release.
2. Go to **System Update Sets > Local Update Sets** and create update set `STU_15`.
3. Make `STU_15` the current update set before building. The project uses global scope and `u_` names.

### Build steps

1. Create the `DuplicateMatcher` Script Include first (included in `src/script-includes/`)
2. Create the Script Includes
3. Add a form UI Action named `Suggest resolution` (server side) using the script
4. Advanced only: create REST Message `LLM Service` with method `suggest` and variable ${body}; keep the API key in the record's credential settings

## Implementation

### Components

| File | Where and when it runs |
|---|---|
| `src/script-includes/ResolutionAssistant.js` | Script Include · Name: ResolutionAssistant · Depends on DuplicateMatcher |
| `src/scripts/ui_action_suggest.js` | UI Action · Table: incident · Name: Suggest resolution · Form button · Condition: gs.hasRole('itil') |
| `src/rest/llm_draft.js` | Advanced extension. Adapt payload and parsing to your provider's documentation. |
| `src/script-includes/DuplicateMatcher.js` | Script Include · Name: DuplicateMatcher |

### Flow Designer

Not needed for the MVP.

### Integration

Advanced: an external LLM through RESTMessageV2. Request and response formats differ by provider, so adapt the payload and parsing to the provider's official documentation. Costs and data terms apply.

### Source code

<details>
<summary><b>src/rest/llm_draft.js</b></summary>

```javascript
/*
 * Advanced extension. Adapt payload and parsing to your provider's documentation.
 */
var helper = new ResolutionAssistant();
var prompt = 'Suggest troubleshooting steps. Say if unsure. Problem: ' +
    helper.mask(current.getValue('short_description'));
var msg = new sn_ws.RESTMessageV2('LLM Service', 'suggest');
msg.setStringParameterNoEscape('body', JSON.stringify({ prompt: prompt }));
msg.setHttpTimeout(20000);
var res = msg.execute();
if (res.getStatusCode() === 200) {
    gs.addInfoMessage('AI draft (review before use): ' + GlideStringUtil.escapeHTML(res.getBody()));
} else {
    gs.addErrorMessage('Suggestion service unavailable.');
}
action.setRedirectURL(current);
```

</details>

<details>
<summary><b>src/script-includes/DuplicateMatcher.js</b></summary>

```javascript
/*
 * Script Include | Name: DuplicateMatcher
 */
var DuplicateMatcher = Class.create();
DuplicateMatcher.prototype = {
    initialize: function() {
        this.stopWords = ['the', 'and', 'not', 'for', 'with', 'is', 'my', 'on', 'in', 'to'];
    },

    tokens: function(text) {
        var words = String(text || '').toLowerCase().split(/[^a-z0-9]+/);
        var out = {};
        for (var i = 0; i < words.length; i++) {
            if (words[i].length > 1 && this.stopWords.indexOf(words[i]) === -1) {
                out[words[i]] = true;
            }
        }
        return out;
    },

    similarity: function(a, b) {
        var x = this.tokens(a);
        var y = this.tokens(b);
        var shared = 0;
        var total = Object.keys(x).length;
        for (var k in y) {
            if (x[k]) {
                shared++;
            } else {
                total++;
            }
        }
        return total === 0 ? 0 : shared / total;
    },

    type: 'DuplicateMatcher'
};
```

</details>

<details>
<summary><b>src/script-includes/ResolutionAssistant.js</b></summary>

```javascript
/*
 * Script Include | Name: ResolutionAssistant | Depends on DuplicateMatcher
 */
var ResolutionAssistant = Class.create();
ResolutionAssistant.prototype = {
    initialize: function() {},

    similarResolved: function(text) {
        var matcher = new DuplicateMatcher();
        var found = [];
        var inc = new GlideRecordSecure('incident');
        inc.addQuery('state', 'IN', '6,7');
        inc.addNotNullQuery('close_notes');
        inc.orderByDesc('sys_updated_on');
        inc.setLimit(300);
        inc.query();
        while (inc.next()) {
            var score = matcher.similarity(text, inc.getValue('short_description'));
            if (score >= 0.3) {
                found.push({ number: inc.getValue('number'), notes: inc.getValue('close_notes'), score: score });
            }
        }
        found.sort(function(a, b) { return b.score - a.score; });
        return found.slice(0, 3);
    },

    articles: function(text) {
        var matcher = new DuplicateMatcher();
        var found = [];
        var kb = new GlideRecordSecure('kb_knowledge');
        kb.addQuery('workflow_state', 'published');
        kb.setLimit(300);
        kb.query();
        while (kb.next()) {
            var score = matcher.similarity(text, kb.getValue('short_description'));
            if (score >= 0.2) {
                found.push({ number: kb.getValue('number'), title: kb.getValue('short_description'), score: score });
            }
        }
        found.sort(function(a, b) { return b.score - a.score; });
        return found.slice(0, 3);
    },

    mask: function(text) {
        return String(text || '')
            .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '[email]')
            .replace(/\+?\d[\d\s-]{8,}\d/g, '[number]');
    },

    type: 'ResolutionAssistant'
};
```

</details>

<details>
<summary><b>src/scripts/ui_action_suggest.js</b></summary>

```javascript
/*
 * UI Action | Table: incident | Name: Suggest resolution | Form button | Condition: gs.hasRole('itil')
 */
var helper = new ResolutionAssistant();
var text = current.getValue('short_description');
var lines = [];
helper.similarResolved(text).forEach(function(m) {
    lines.push(m.number + ': ' + m.notes);
});
helper.articles(text).forEach(function(a) {
    lines.push(a.number + ': ' + a.title);
});
var message = lines.length ? lines.join(' | ') : 'No similar resolved incidents or articles found.';
gs.addInfoMessage(GlideStringUtil.escapeHTML(message));
action.setRedirectURL(current);
```

</details>

## Security

UI Action condition: gs.hasRole('itil'). Use GlideRecordSecure for retrieval. Do not send data to an external service without your faculty's permission; use only fictitious data.

## Sample data

Fictitious data. Create any referenced users, groups or CIs before loading it.

`sample-data/resolved.csv`

| short_description | close_notes |
|---|---|
| VPN not connecting from home | Reset VPN profile and renewed certificate |
| Outlook keeps asking password | Cleared cached credentials and signed in again |

## Testing and results

The expected results describe the intended behaviour. Fill in the actual result and status after running each test in the PDI.

| ID | Type | Test steps | Expected result | Actual result | Status |
|---|---|---|---|---|---|
| TC01 | Positive | Incident similar to a resolved one | Suggestion shown | _To be filled after testing_ | Not run |
| TC02 | Positive | mask() on text with email | Email replaced | _To be filled after testing_ | Not run |
| TC03 | Negative | No similar data | Clear no-result message | _To be filled after testing_ | Not run |
| TC04 | Negative | LLM service down | Error message, form still works | _To be filled after testing_ | Not run |
| TC05 | Negative | User without itil | Button hidden | _To be filled after testing_ | Not run |

### Results summary

| Total tests | Passed | Failed | Not run |
|---|---|---|---|
| 5 | 0 | 0 | 5 |

### Expected outcome

When all tests pass, the solution should meet these goals:

- Suggest up to 3 similar resolved incidents and 3 articles
- Respect the user's read access
- Advanced: draft suggestion with personal data masked
- A human must review before anything is saved

**My observed outcome:** _Write two or three lines about what you saw in your instance._

## Screenshots

Save your own screenshots in the `screenshots` folder with these file names, then remove the `<!--` and `-->` around each image line.

### Update set

_Add `screenshots/01-update-set.png`_

<!-- ![Update set](screenshots/01-update-set.png) -->

### Table or form configuration

_Add `screenshots/02-configuration.png`_

<!-- ![Table or form configuration](screenshots/02-configuration.png) -->

### Script record

_Add `screenshots/03-script.png`_

<!-- ![Script record](screenshots/03-script.png) -->

### Security configuration

_Add `screenshots/04-security.png`_

<!-- ![Security configuration](screenshots/04-security.png) -->

### Positive test result

_Add `screenshots/05-positive-test.png`_

<!-- ![Positive test result](screenshots/05-positive-test.png) -->

### Negative test result

_Add `screenshots/06-negative-test.png`_

<!-- ![Negative test result](screenshots/06-negative-test.png) -->

## Issues and troubleshooting

### Common issues and fixes

| Issue | Likely cause | Fix |
|---|---|---|
| A script does not run | Wrong table, condition or trigger, or the record is inactive | Compare the record with the Components table and check that Active is ticked |
| A field or table is not found | A custom name differs from the data model | Match names exactly, including the `u_` prefix |
| A Script Include is undefined | The name or scope does not match | Use the exact name in the file header and the same scope |
| A reference field is empty | The user, group or CI does not exist | Create the referenced record first |
| A user cannot see or edit a record | Missing role or an ACL blocks access | Impersonate the user and check roles and ACLs |
| Changes are missing from the update set | `STU_15` was not current | Make it current and move or redo the changes |

### Where to look

Read messages shown on the form, then System Logs > System Log > All. Use Script Debugger for server scripts and the browser console for client scripts.

### Issues I faced

| # | Problem | Cause | Solution |
|---|---|---|---|
| 1 | _Add your issue_ | _Add the cause_ | _Add your fix_ |

## Project tasks

These tasks can also be created as GitHub Issues.

- [ ] Set up the PDI and update set
- [ ] Create the `DuplicateMatcher` Script Include first (included in `src/script-includes/`)
- [ ] Create the Script Includes
- [ ] Add a form UI Action named `Suggest resolution` (server side) using the script
- [ ] Advanced only: create REST Message `LLM Service` with method `suggest` and variable ${body}; keep the API key in the record's credential settings
- [ ] Run all test cases and record results
- [ ] Add screenshots and finalise the README

## Deployment

1. System Update Sets > Local Update Sets: create `STU_15` and make it current **before** building.
2. Build. Scripts and tables are captured; test data, users and groups generally are not.
3. Mark Complete, then Export to XML.
4. Review the XML for secrets or personal data before committing it here.

## Demonstration

1. State the business problem.
2. Show the data model.
3. Run one positive test: Incident similar to a resolved one.
4. Run one negative test: No similar data.
5. Explain one script and one limitation.

## Limitations and future work

- Word matching, not semantic understanding
- Masking is basic and misses names
- AI output can be wrong

### Future work

Start only after all MVP tests pass. Add one improvement that addresses a limitation below.

## Disclaimer

This is an academic learning project built from course starter material in a ServiceNow PDI. It is not a production or client deployment. ServiceNow is a trademark of ServiceNow, Inc.
