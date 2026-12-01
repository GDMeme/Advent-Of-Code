const { readFileSync } = require('fs');

const input = readFileSync('./input.txt', 'utf-8')
    .trim()
    .split(/\r?\n/);
    
const occurrence = new Map();

for (let num of input) {
    num = parseInt(num);
    if (occurrence.has(num)) {
        occurrence.set(num, occurrence.get(num) + 1);
    } else {
        occurrence.set(num, 1);
    }
}

const sortedOccurrence = [...occurrence].sort((a, b) => b[1] - a[1]).slice(0, 3);

console.log("Part 1:", sortedOccurrence.reduce((acc, [key]) => acc * key, 1));

const reverseSortedOccurrence = [...occurrence].sort((a, b) => a[1] - b[1]).slice(0, 3);

console.log("Part 2:", reverseSortedOccurrence.reduce((acc, [key]) => acc * key, 1));