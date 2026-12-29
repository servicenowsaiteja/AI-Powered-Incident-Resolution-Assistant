# Step-by-step configuration

Do this in **your** Personal Developer Instance. These steps expand the original implementation guide. They do not prove the application works until you test it.

## Common setup
1. Request a free PDI at https://developer.servicenow.com and sign in as admin.
2. Note your release name. State values and plugin availability can differ by release.
3. These materials use global scope and `u_` names, as the source does.
4. Create update set `STU_15` and make it current before you build.
5. ACL edits need the elevated `security_admin` role.
6. Export your update set often. PDIs hibernate.

## Original implementation guide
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


## Copy-paste script examples
Paste each script into the record type named in its header. After pasting, save the record and run the test cases. If your release rejects a field name or state value, record the difference. Do not invent a passing result.

### `src/script-includes/DuplicateMatcher.js`

Required helper. The source implementation guide for project 15 says ResolutionAssistant depends on DuplicateMatcher. This file is copied from project 08 so this package can be built on its own. It is a dependency, not a second assigned project.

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

### `src/rest/llm_draft.js`

Copy this source into the ServiceNow record named in the file header. Syntax was checked. It has not been run in a ServiceNow instance.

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

### `src/script-includes/ResolutionAssistant.js`

Copy this source into the ServiceNow record named in the file header. Syntax was checked. It has not been run in a ServiceNow instance.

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

### `src/scripts/ui_action_suggest.js`

Copy this source into the ServiceNow record named in the file header. Syntax was checked. It has not been run in a ServiceNow instance.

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


## Sample data
Load sample files only after the referenced groups, users or CIs exist in your instance. The sample files use fictitious values.

## What you must do yourself
- Create the records in the instance
- Confirm each positive and negative test
- Capture screenshots
- Write what failed and what you changed
