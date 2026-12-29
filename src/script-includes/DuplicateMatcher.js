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
