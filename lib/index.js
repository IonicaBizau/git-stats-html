"use strict";

const ajs = require("ajs")
    , ghLegend = require("github-calendar-legend")
    , Daty = require("daty")
    , mapO = require("map-o")
    ;

const DATE_FORMAT = "MMM D, YYYY"
    , PIE_RADIUS = 100
    , PIE_COLORS = [
        "#1e6823"
      , "#44a340"
      , "#8cc665"
      , "#d6e685"
      , "#2b7bb9"
      , "#6baed6"
      , "#f0a830"
      , "#e45f56"
      , "#9467bd"
      , "#8c8c8c"
    ]
    ;

/**
 * pieSlicePath
 * Builds the SVG path of a pie slice centered in `(0, 0)`.
 *
 * @name pieSlicePath
 * @function
 * @param {Number} start The start angle (as fraction of the circle).
 * @param {Number} end The end angle (as fraction of the circle).
 * @returns {String} The SVG path.
 */
function pieSlicePath (start, end) {
    const point = fraction => {
        const angle = 2 * Math.PI * fraction - Math.PI / 2;
        return `${(PIE_RADIUS * Math.cos(angle)).toFixed(3)} ${(PIE_RADIUS * Math.sin(angle)).toFixed(3)}`;
    };
    const largeArc = end - start > 0.5 ? 1 : 0;
    return `M 0 0 L ${point(start)} A ${PIE_RADIUS} ${PIE_RADIUS} 0 ${largeArc} 1 ${point(end)} Z`;
}

/**
 * authorsHtml
 * Renders the output of `git-stats --authors --raw` as a pie chart.
 *
 * @name authorsHtml
 * @function
 * @param {Object} json The JSON returned by `git-stats --authors --raw`.
 * @param {Function} cb The callback function.
 */
function authorsHtml (json, cb) {
    const total = json.authors.reduce((sum, c) => sum + (+c.value || 0), 0);
    let angle = 0;
    json.total = total;
    json.authors = json.authors.map((c, i) => {
        const value = +c.value || 0
            , fraction = total ? value / total : 0
            , author = {
                label: c.label
              , value: value
              , percent: (fraction * 100).toFixed(1)
              , color: PIE_COLORS[i % PIE_COLORS.length]
              , full: fraction === 1
              , path: pieSlicePath(angle, angle + fraction)
            }
            ;
        angle += fraction;
        return author;
    }).filter(c => c.value > 0);
    ajs.renderFile(`${__dirname}/authors.html`, json, cb);
}

/**
 * gitStatsHtml
 * Turn git-stats result into HTML output.
 *
 * @name gitStatsHtml
 * @function
 * @param {Object} json The JSON returned by `git-stats --raw` or
 * `git-stats --authors --raw`.
 * @param {Function} cb The callback function.
 */
module.exports = function gitStatsHtml (json, cb) {
    json = Object(json);

    if (Array.isArray(json.authors)) {
        return authorsHtml(json, cb);
    }

    if (!Array.isArray(json.levels)) {
        return cb(new Error("Unsupported input: expected the JSON output of `git-stats --raw` or `git-stats --authors --raw`."));
    }

    json.theme = {
        levels: ghLegend
    };
    json.days = Object(json.days);
    json.start = new Daty(json.start);
    json.end = new Daty(json.end);
    json.months = [];
    let lastMonth = null;
    let cDate = new Daty(json.start._);
    json.levels.forEach((c, weekIndex) => {
        c.forEach(c => {
            if (c.level !== -1) {
                c.date = cDate.format(DATE_FORMAT);
                c.count = Object(json.days[c.date]).c || 0;
                cDate.add(1, "days");
            }
            if (c.month === lastMonth) { return; }
            json.months.push({
                name: c.month
              , index: weekIndex
              , left: 13 + 12 * weekIndex
            });
            lastMonth = c.month;
        });
    });
    if (json.months.length > 1 && json.months[1].index - json.months[0].index < 4) {
        json.months.splice(0, 1);
    }
    mapO(json.currentStreak, value => new Daty(value));
    mapO(json.longestStreak, value => new Daty(value));
    ajs.renderFile(`${__dirname}/template.html`, json, cb);
};
