const { readFileSync } = require('fs');
const { exit } = require('process');
const input = readFileSync('./input.txt', 'utf-8')
    .trim()
    .split(/\r?\n/);

const connectionMap = new Map();

for (let i = 0; i < input.length; i++) {
    let [light, connections] = input[i].split('-');
    light = parseInt(light);
    connections = connections.split(',').map(e => parseInt(e));
    
    for (const connection of connections) {
        if (connectionMap.has(light)) {
            const array = connectionMap.get(light);
            array.push(connection);
            connectionMap.set(light, array);
        } else {
            connectionMap.set(light, [connection]);
        }
        if (connectionMap.has(connection)) {
            const array = connectionMap.get(connection);
            array.push(light);
            connectionMap.set(connection, array);
        } else {
            connectionMap.set(connection, [light]);
        }
    }
}

const squareDim = Math.sqrt(connectionMap.size);
// None of the IDs are 0
const square = Array.from({ length: squareDim }, () => Array(squareDim).fill(0));

const corners = [...connectionMap]
    .filter(([_, value]) => value.length === 2)
    .map(([key]) => key);

square[0][0] = corners[0];
square[0][1] = connectionMap.get(corners[0])[0]; // Randomly pick one of the two neighbours

// Go line by line to fill the square
const visited = new Set([square[0][0], square[0][1]]);
for (let i = 0; i < square.length; i++) {
    for (let j = 0; j < square[i].length; j++) {
        if (square[i][j] === 0) { // Ignore starting coordinate and neighbour
            if (i === 0) { // Look at the left neighbour rather than the top neighbour
                const value = connectionMap.get(square[i][j - 1])
                    .filter(e => (connectionMap.get(e).length === 3 || connectionMap.get(e).length === 2) && !visited.has(e)); // Edge or corner (at the end)
                if (value.length !== 1) { // Sanity check
                    console.log("Something is wrong!")
                    exit(1);
                }
                square[i][j] = value[0];
                visited.add(value[0]);
            } else {
                const value = connectionMap.get(square[i - 1][j])
                    .filter(e => !visited.has(e));
                if (value.length !== 1) { // Sanity check
                    console.log("Something is wrong!")
                    exit(1);
                }
                square[i][j] = value[0];
                visited.add(value[0]);
            }
        }
    }
}

console.log("Part 1:", square[20][20]);
  