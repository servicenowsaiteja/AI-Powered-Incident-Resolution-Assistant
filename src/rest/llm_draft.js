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
