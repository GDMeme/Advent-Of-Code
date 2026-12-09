const { readFileSync } = require('fs');

const input = readFileSync('./input.txt', 'utf-8')
    .trim()
    .split(/\r?\n/)[0]
    .split('');

const distanceArr = [
    ['r', 0],
    ['o', 1],
    ['y', 2],
    ['g', 3],
    ['b', 4],
    ['v', 5]
];
const distances = new Map(distanceArr);

let curr = 0; // 'r'
let total = 0;
for (const colour of input) {
    const next = distances.get(colour);
    
    if (next > curr) {
        total += next - curr;
    } else if (next === curr) {
        total += 6;
    } else {
        total += (5 - curr + 1) + next; // (5 - curr + 1) resets it back to 'r'
    }
    curr = next;
}

console.log("Part 1:", total);

const occurrence = new Map();

for (const colour of input) {
    occurrence.set(colour, (occurrence.get(colour) || 0) + 1);
}

console.log("Part 2:",
        6 * (occurrence.get('r') || 1) +
    5 + 6 * ((occurrence.get('v') || 0) - 1) +
    5 + 6 * ((occurrence.get('b') || 0) - 1) +
    5 + 6 * ((occurrence.get('g') || 0) - 1) +
    5 + 6 * ((occurrence.get('y') || 0) - 1) +
    5 + 6 * ((occurrence.get('o') || 0) - 1)
);