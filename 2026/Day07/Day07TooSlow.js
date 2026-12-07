const { readFileSync } = require('fs');
const { exit } = require('process');
const input = readFileSync('./input.txt', 'utf-8')
    .trim()
    .split(/\r?\n/);

const relMap = new Map();
    
function updateRelMap(location, toPush) {
    if (relMap.has(location)) {
        const old = relMap.get(location);
        old.push(toPush);
        relMap.set(location, old);
    } else {
        relMap.set(location, [toPush]);
    }
}

for (let i = 0; i < input.length; i++) {
    const splitted = input[i].split(' ');
    const location = splitted[0];
    if (splitted[2] === 'between') {
        const midpoint = location;
        const endA = splitted[3];
        const endB = splitted[5];
        
        const toPushMidpoint = ['between', [splitted[3], splitted[5]]];
        updateRelMap(midpoint, toPushMidpoint);
        
        const toPushEndA = ['endpoint', [midpoint, endB]];
        updateRelMap(endA, toPushEndA);
        
        const toPushEndB = ['endpoint', [midpoint, endA]];
        updateRelMap(endB, toPushEndB);
    } else if (splitted[3] === 'from') {
        const toPush = ['from', [splitted[2], splitted[4]]];
        updateRelMap(location, toPush);
        const reverse = splitted[2].split(',').map(e => e * -1).join();
        const toPushReversed = ['from', [reverse, location]];
        updateRelMap(splitted[4], toPushReversed);
    } else if (splitted[2] === 'at') {
        const toPush = ['at', splitted[3].split(',').map(Number)];
        updateRelMap(location, toPush);
    } else {
        console.log("Something went wrong!");
        exit(1);
    }
}

function determineCoordinates(location, pathSoFar) {
    const options = relMap.get(location);
    if (!options) return null;
    
    for (const [command, output] of options) {
        if (command === 'at') {
            return output;
        } else if (command === 'from') {
            if (pathSoFar.has(output[1])) continue; // Don't go backwards
            
            const newPath = new Set(pathSoFar);
            newPath.add(output[1]);
            
            const res = determineCoordinates(output[1], newPath);
            if (!res) continue;
            
            const [x, y] = res;
            const [dx, dy] = output[0].split(',').map(Number);
            return [x + dx, y + dy];
        } else if (command === 'between') {
            if (pathSoFar.has(output[0]) || pathSoFar.has(output[1])) continue;
            
            const path1 = new Set(pathSoFar);
            path1.add(output[0]);
            const res1 = determineCoordinates(output[0], path1);
            
            const path2 = new Set(pathSoFar);
            path2.add(output[1]);
            const res2 = determineCoordinates(output[1], path2);
            
            if (!res1 || !res2) continue;
            const [x1, y1] = res1;
            const [x2, y2] = res2;
            return [(x1 + x2) / 2, (y1 + y2) / 2];
        } else if (command === 'endpoint') {
            if (pathSoFar.has(output[0]) || pathSoFar.has(output[1])) continue;

            const path1 = new Set(pathSoFar);
            path1.add(output[0]);
            const resMid = determineCoordinates(output[0], path1);

            const path2 = new Set(pathSoFar);
            path2.add(output[1]);
            const resOther = determineCoordinates(output[1], path2);

            if (!resMid || !resOther) continue;

            const [xMid, yMid] = resMid;
            const [xOther, yOther] = resOther;
            return [2 * xMid - xOther, 2 * yMid - yOther];
        } else {
            console.log("Something went wrong!");
            exit(1);
        }
    }
    
    return null;
}

console.log("Part 1:", determineCoordinates('SHOVEL', new Set(['SHOVEL'])).join());
console.log("Part 2:", determineCoordinates('X', new Set(['X'])));