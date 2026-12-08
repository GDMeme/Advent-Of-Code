
const { readFileSync } = require('fs');

const input = readFileSync('./input.txt', 'utf-8')
    .trim()
    .split(/\r?\n/);

const known = new Map();
const rules = [];
const nameSet = new Set();

for (const line of input) {
    let match;

    // \S+ is any amount of non-whitespace character
    // -? is optional minus sign
    // \d+ is any amount of digits
    // $ is end of the string
    if ((match = line.match(/^(\S+) is at (-?\d+),(-?\d+)$/))) {
        // Entire matched string, then the capture groups
        const [, name, x, y] = match;

        known.set(name, [Number(x), Number(y)]);
        nameSet.add(name);
    }

    // [+-] matches either + or -
    else if ((match = line.match(/^(\S+) is ([+-]\d+),([+-]\d+) from (\S+)$/))) {
        const [, name, dx, dy, other] = match;

        rules.push({
            type: 'from',
            name,
            other,
            dx: Number(dx),
            dy: Number(dy)
        });

        nameSet.add(name);
        nameSet.add(other);
    } else if ((match = line.match(/^(\S+) is between (\S+) and (\S+)$/))) {
        const [, name, first, second] = match;

        rules.push({
            type: 'between',
            name,
            first,
            second
        });

        nameSet.add(name);
        nameSet.add(first);
        nameSet.add(second);
    }

    else {
        throw new Error(`Could not parse line: ${line}`);
    }
}

const names = [...nameSet];

// Pick an index for each name
const indices = new Map(names.map((name, i) => [name, i]));

const n = names.length;
const m = input.length;

const matrix = [];

function addEquation(coefficients, x, y) {
    // Use Float64Array for slight optimization for Gaussian elimination
    const row = new Float64Array(n + 2); // x and y columns on RHS

    for (const [name, coefficient] of coefficients) {
        row[indices.get(name)] = coefficient;
    }

    row[n] = x;
    row[n + 1] = y;

    matrix.push(row);
}

// Known coordinates
for (const [name, [x, y]] of known) {
    addEquation([[name, 1]], x, y);
}

for (const rule of rules) {
    if (rule.type === 'from') {
        // name = other + (dx, dy)
        // name - other = (dx, dy)

        addEquation(
            [
                [rule.name, 1],
                [rule.other, -1]
            ],
            rule.dx,
            rule.dy
        );
    }

    else if (rule.type === 'between') {
        // name is the midpoint of first and second
        // name - (0.5 * first) - (0.5 * second) = 0

        addEquation(
            [
                [rule.name, 1],
                [rule.first, -0.5],
                [rule.second, -0.5]
            ],
            0,
            0
        );
    }
}

// Gaussian Elimination
function solve(matrix, n) {
    const EPS = 1e-10;

    const rows = matrix.length;
    let pivotRow = 0;

    const pivotCols = [];

    for (let col = 0; col < n && pivotRow < rows; col++) {
        // Find the row with the largest pivot
        let bestRow = pivotRow;
        let bestValue = 0;

        for (let r = pivotRow; r < rows; r++) {
            const value = Math.abs(matrix[r][col]);

            if (value > bestValue) {
                bestValue = value;
                bestRow = r;
            }
        }

        // No pivot in this column: it's a free variable
        if (bestValue < EPS) {
            continue;
        }

        // Swap pivot row into position
        [matrix[pivotRow], matrix[bestRow]] = [matrix[bestRow], matrix[pivotRow]];

        const pivot = matrix[pivotRow];

        // Normalize pivot row
        const divisor = pivot[col];

        for (let c = col; c < n + 2; c++) {
            pivot[c] /= divisor;
        }

        // Eliminate this column from every other row
        for (let r = 0; r < rows; r++) {
            if (r === pivotRow) continue;

            const row = matrix[r];
            const factor = row[col];

            if (Math.abs(factor) < EPS) {
                continue;
            }

            for (let c = col; c < n + 2; c++) {
                row[c] -= factor * pivot[c];
            }

            row[col] = 0;
        }

        pivotCols.push(col);
        pivotRow++;
    }

    // Determined or free variables?
    const pivotSet = new Set(pivotCols);
    const result = new Map();

    for (let row = 0; row < pivotCols.length; row++) {
        const col = pivotCols[row];

        let determined = true;

        for (let c = 0; c < n; c++) {
            if (!pivotSet.has(c) && Math.abs(matrix[row][c]) > 1e-7) {
                determined = false;
                break;
            }
        }

        if (determined) {
            result.set(names[col], [
                matrix[row][n],
                matrix[row][n + 1]
            ]);
        }
    }

    return result;
}

const solution = solve(matrix, n);

function printLocation(name) {
    const position = solution.get(name);

    if (!position) {
        console.log(`${name}: not uniquely determined`);
        return;
    }

    const [x, y] = position;

    console.log(`${name}: ${x},${y}`);
}

printLocation('SHOVEL');
printLocation('X');
