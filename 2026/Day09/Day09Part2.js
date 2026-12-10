const { readFileSync } = require('fs');

const input = readFileSync('./input.txt', 'utf-8')
    .trim()
    .split(/\r?\n/)
    .map(e => e.split(''));

const width = input[0].length;
const height = input.length;

// Set the corners
input[0][0] = 'F';
input[0][width - 1] = '7';
input[height - 1][0] = 'L';
input[height - 1][width - 1] = 'J';

const totalCells = input.flat().filter(c => c !== '#').length;

function outOfBounds(x, y) {
    return x < 0 || x >= width || y < 0 || y >= height;
}

// 0 is up, 1 is right, 2 is down, 3 is left
const pipeDirections = {
    '#': [],
    '|': [0, 2],
    '-': [1, 3],
    'F': [1, 2],
    '7': [2, 3],
    'L': [0, 1],
    'J': [0, 3]
};

const upConnections = new Set(['|', 'F', '7']);
const rightConnections = new Set(['-', '7', 'J']);
const downConnections = new Set(['|', 'L', 'J']);
const leftConnections = new Set(['-', 'F', 'L']);

const connections = [
    upConnections,
    rightConnections,
    downConnections,
    leftConnections
];

const directionArr = [[0, -1], [1, 0], [0, 1], [-1, 0]];

const pipeTypes = ['|', '-', 'F', '7', 'L', 'J'];

const history = [];

function setTile(grid, x, y, tile) {
    history.push([x, y, grid[y][x]]);
    grid[y][x] = tile;
}

function undo(grid, checkpoint) {
    while (history.length > checkpoint) {
        const [x, y, oldTile] = history.pop();
        grid[y][x] = oldTile;
    }
}

const possibleTilesCache = new Map();

function getPossibleTiles(grid, x, y) {
    let key = '';

    for (const [dx, dy] of directionArr) {
        const nx = x + dx;
        const ny = y + dy;

        key += outOfBounds(nx, ny) ? '#' : grid[ny][nx];
    }

    if (possibleTilesCache.has(key)) {
        return possibleTilesCache.get(key);
    }

    const possibleConnections = [];
    const forcedConnections = [];

    for (let k = 0; k < directionArr.length; k++) {
        const neighbour = key[k];

        if (neighbour === '.') {
            possibleConnections.push(k);
        }

        if (connections[k].has(neighbour)) {
            forcedConnections.push(k);
        }
    }

    if (forcedConnections.length > 2 || forcedConnections.length + possibleConnections.length < 2) {
        possibleTilesCache.set(key, []);
        return [];
    }

    const combined = forcedConnections.concat(possibleConnections);

    const result = pipeTypes.filter(tile => {
        const dirs = pipeDirections[tile];

        if (!forcedConnections.every(k => dirs.includes(k))) return false;

        if (!dirs.every(k => combined.includes(k))) return false;

        return true;
    });

    possibleTilesCache.set(key, result);

    return result;
}

function isValidPipe(grid, x, y) {
    const dirs = pipeDirections[grid[y][x]];

    for (let k = 0; k < directionArr.length; k++) {
        const [dx, dy] = directionArr[k];
        const newX = x + dx;
        const newY = y + dy;

        const connects = dirs.includes(k);

        if (outOfBounds(newX, newY)) {
            if (connects) return false;
            
            continue;
        }

        const neighbour = grid[newY][newX];

        if (neighbour === '.') continue;

        const neighbourConnects = connections[k].has(neighbour);

        if (connects !== neighbourConnects) return false;
    }

    return true;
}

function getNeighbours(x, y) {
    const neighbours = [];

    for (const [dx, dy] of directionArr) {
        const nx = x + dx;
        const ny = y + dy;

        if (!outOfBounds(nx, ny)) {
            neighbours.push([nx, ny]);
        }
    }

    return neighbours;
}

function enqueue(grid, queue, queued, x, y) {
    if (grid[y][x] === '#') return;

    const key = y * width + x;

    if (queued.has(key)) return;

    queued.add(key);
    queue.push([x, y]);
}

function propagate(grid, initialCells) {
    const queue = [];
    const queued = new Set();

    for (const [x, y] of initialCells) {
        enqueue(grid, queue, queued, x, y);
    }

    let head = 0;

    while (head < queue.length) {
        const [x, y] = queue[head++];
        queued.delete(y * width + x);

        // Validate confirmed pipes
        if (grid[y][x] !== '.') {
            if (!isValidPipe(grid, x, y))
                return false;

            continue;
        }

        const possibleTiles = getPossibleTiles(grid, x, y);

        // Contradiction
        if (possibleTiles.length === 0) return false;

        // Not enough information yet
        if (possibleTiles.length > 1) continue;

        // Only one possible tile
        setTile(grid, x, y, possibleTiles[0]);

        // Only neighbours are affected
        for (const [nx, ny] of getNeighbours(x, y)) {
            enqueue(grid, queue, queued, nx, ny);
        }
    }

    return true;
}

// Check whether all cells can still be connected
function isConnected(grid) {
    const visited = new Set([0]);
    const frontier = [[0, 0]];

    while (frontier.length > 0) {
        const [x, y] = frontier.pop();
        const current = grid[y][x];

        for (let k = 0; k < directionArr.length; k++) {
            const [dx, dy] = directionArr[k];
            const newX = x + dx;
            const newY = y + dy;

            if (outOfBounds(newX, newY)) continue;

            const neighbour = grid[newY][newX];

            if (neighbour === '#') continue;

            if (current !== '.' && !pipeDirections[current].includes(k)) continue;

            if (neighbour !== '.' && !connections[k].has(neighbour)) continue;

            const key = newY * width + newX;

            if (!visited.has(key)) {
                visited.add(key);
                frontier.push([newX, newY]);
            }
        }
    }

    return visited.size === totalCells;
}

// Find the cell with the fewest possible tiles
function findUnconfirmed(grid) {
    let bestCell = null;
    let minPossibilities = Infinity;

    for (let i = 0; i < height; i++) {
        for (let j = 0; j < width; j++) {
            if (grid[i][j] !== '.') continue;

            const possibleTiles = getPossibleTiles(grid, j, i);

            if (possibleTiles.length < minPossibilities) {
                minPossibilities = possibleTiles.length;

                bestCell = {
                    x: j,
                    y: i,
                    possibleTiles
                };
            }

            // Propagation already resolved all single choices
            if (minPossibilities === 2)
                return bestCell;
        }
    }

    return bestCell;
}

let recursiveCalls = 0;
let backtracks = 0;

function solve(grid) {
    recursiveCalls++;

    if (!isConnected(grid)) return false;

    const cell = findUnconfirmed(grid);

    // All cells have been confirmed
    if (cell === null) return true;

    const { x, y, possibleTiles } = cell;

    for (const tile of possibleTiles) {
        const checkpoint = history.length;

        setTile(grid, x, y, tile);

        // Only check the guessed cell and its neighbours
        const affectedCells = [
            [x, y],
            ...getNeighbours(x, y)
        ];

        if (propagate(grid, affectedCells) && solve(grid)) {
            return true;
        }

        // Restore the grid to before the guess
        undo(grid, checkpoint);
        backtracks++;
    }

    return false;
}

const msToTime = {
    '|': 2,
    '-': 3,
    'F': 5,
    '7': 7,
    'L': 11,
    'J': 13
};

// Initially, every cell needs to be checked
const initialCells = [];

for (let i = 0; i < height; i++) {
    for (let j = 0; j < width; j++) {
        if (input[i][j] !== '#') {
            initialCells.push([j, i]);
        }
    }
}

if (!propagate(input, initialCells)) {
    throw new Error("Invalid initial grid");
}

// Get ready to backtrack
history.length = 0;

if (!solve(input)) {
    throw new Error("No solution found");
}

let time = 0;

for (let i = 0; i < height; i++) {
    for (let j = 0; j < width; j++) {
        if (input[i][j] === '#') continue;

        time += msToTime[input[i][j]] * (1 + i + 1000 * j);
    }
}

console.log("Part 2:", time);