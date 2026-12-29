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
