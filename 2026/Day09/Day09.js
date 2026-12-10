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

function outOfBounds(x, y) {
    return x < 0 || x >= width || y < 0 || y >= height;
}

//* 0 is up, 1 is right, 2 is down, 3 is left

const directionsToChar = {
    [[0, 2]]: '|',
    [[1, 3]]: '-',
    [[1, 2]]: 'F',
    [[2, 3]]: '7',
    [[0, 1]]: 'L',
    [[0, 3]]: 'J'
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

let changed = true;
while (changed) {
    changed = false;
    
    for (let i = 0; i < height; i++) {
        for (let j = 0; j < width; j++) {
            if (input[i][j] !== '.') continue;
            
            let possibleConnections = [];
            let forcedConnections = [];
            for (let k = 0; k < directionArr.length; k++) {
                const [dx, dy] = directionArr[k];
                const newX = j + dx;
                const newY = i + dy;
                
                if (outOfBounds(newX, newY)) continue;
                
                if (input[newY][newX] === '.') {
                    possibleConnections.push(k);
                }
                if (connections[k].has(input[newY][newX]) ) {
                    forcedConnections.push(k);
                }
            }
            
            if (forcedConnections.length + possibleConnections.length < 2) throw new Error("Less than 2 possible connections found");
            if (forcedConnections.length > 2) throw new Error("More than 2 forced connections found");
            
            if (forcedConnections.length === 2) {
                changed = true;
                forcedConnections.sort((a, b) => a - b);
                input[i][j] = directionsToChar[[forcedConnections]];
            } else if (forcedConnections.length + possibleConnections.length === 2) {
                changed = true;
                const combined = forcedConnections.concat(possibleConnections).sort((a, b) => a - b);
                input[i][j] = directionsToChar[[combined]];
            }
        }
    }
}

const msToTime = {
    '|': 2,
    '-': 3,
    'F': 5,
    '7': 7,
    'L': 11,
    'J': 13
}

let time = 0;
for (let i = 0; i < input.length; i++) {
    for (let j = 0; j < input[i].length; j++) {
        if (input[i][j] === '.' || input[i][j] === '#') continue;
        
        time += msToTime[input[i][j]] * (1 + i + (1000 * j));
    }
}

console.log("Part 1:", time);