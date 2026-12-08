## Documentation

You can see below the API reference of this module.

### `pieSlicePath(start, end)` <sup><small><kbd>function</kbd></small></sup>

Builds the SVG path of a pie slice centered in `(0, 0)`.

#### Params
- **Number** `start`: The start angle (as fraction of the circle).
- **Number** `end`: The end angle (as fraction of the circle).

#### Return
- **String** The SVG path.

### `authorsHtml(json, cb)` <sup><small><kbd>function</kbd></small></sup>

Renders the output of `git-stats --authors --raw` as a pie chart.

#### Params
- **Object** `json`: The JSON returned by `git-stats --authors --raw`.
- **Function** `cb`: The callback function.

### `gitStatsHtml(json, cb)` <sup><small><kbd>function</kbd></small></sup>

Turn git-stats result into HTML output.

#### Params
- **Object** `json`: The JSON returned by `git-stats --raw` or `git-stats --authors --raw`.
- **Function** `cb`: The callback function.

