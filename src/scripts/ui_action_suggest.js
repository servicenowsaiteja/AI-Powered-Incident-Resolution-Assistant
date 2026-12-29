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
