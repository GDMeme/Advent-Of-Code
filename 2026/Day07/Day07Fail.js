const { readFileSync } = require('fs');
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
        throw new Error(`Unknown input line: ${input[i]}`);
    }
}

const coordinateCache = new Map();

function determineCoordinates(location, pathSoFar) {
    // Return cached coordinates if we've already solved this location
    if (coordinateCache.has(location)) {
        return coordinateCache.get(location);
    }

    const options = relMap.get(location);
    if (!options) return null;

    for (const [command, output] of options) {
        if (command === 'at') {
            coordinateCache.set(location, output);
            return output;
        }

        else if (command === 'from') {
            const [offset, other] = output;

            if (pathSoFar.has(other)) continue;

            pathSoFar.add(other);
            const res = determineCoordinates(other, pathSoFar);
            pathSoFar.delete(other);

            if (!res) continue;

            const [x, y] = res;
            const [dx, dy] = offset.split(',').map(Number);

            const result = [x + dx, y + dy];

            coordinateCache.set(location, result);
            return result;
        }

        else if (command === 'between') {
            const [a, b] = output;

            if (pathSoFar.has(a) || pathSoFar.has(b)) continue;

            pathSoFar.add(a);
            const res1 = determineCoordinates(a, pathSoFar);
            pathSoFar.delete(a);

            pathSoFar.add(b);
            const res2 = determineCoordinates(b, pathSoFar);
            pathSoFar.delete(b);

            if (!res1 || !res2) continue;

            const result = [
                (res1[0] + res2[0]) / 2,
                (res1[1] + res2[1]) / 2
            ];

            coordinateCache.set(location, result);
            return result;
        }

        else if (command === 'endpoint') {
            const [midpoint, other] = output;

            if (pathSoFar.has(midpoint) || pathSoFar.has(other)) continue;

            pathSoFar.add(midpoint);
            const resMid = determineCoordinates(midpoint, pathSoFar);
            pathSoFar.delete(midpoint);

            pathSoFar.add(other);
            const resOther = determineCoordinates(other, pathSoFar);
            pathSoFar.delete(other);

            if (!resMid || !resOther) continue;

            const result = [
                2 * resMid[0] - resOther[0],
                2 * resMid[1] - resOther[1]
            ];

            coordinateCache.set(location, result);
            return result;
        }

        else {
            throw new Error(`Unknown command: ${command}`);
        }
    }

    return null;
}

console.log("Part 1:", determineCoordinates('SHOVEL', new Set(['SHOVEL'])).join());
console.log("Part 2:", determineCoordinates('X', new Set(['X'])));