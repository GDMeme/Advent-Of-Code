const { readFileSync } = require('fs');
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
const square = Array.from({ length: 41 }, () => Array(41).fill(0));

const corners = [...connectionMap]
    .filter(([_, value]) => value.length === 2)
    .map(([key]) => key);

let startNumber = corners[0];
let currNumber = corners[0];

square[0][0] = corners[0];

// Trace the edge
// Pick a random direction, i.e. go right, then down, then left, then up
// TODO Fix to be line by line instead of tracing edges
let directionIndex = 0;
const directionArray = [[1, 0], [0, 1], [-1, 0], [0, -1]];
let currCoordinates = [0, 0]
let borderComplete = false;
let visited = new Set([corners[0]]);
let ignoreFirst = true;
while (!borderComplete) {
    const neighbours = connectionMap.get(currNumber);
    for (const neighbour of neighbours) {
        if (neighbour === startNumber) {
            if (ignoreFirst) {
                ignoreFirst = false;
                continue;
            }
            
            borderComplete = true;
            break;
        }
        
        const numNeighbours = connectionMap.get(neighbour).length;
        // Edge or corner
        if ((numNeighbours === 3 || numNeighbours === 2) && !visited.has(neighbour)) {
            const [x, y] = currCoordinates;
            const [dx, dy] = directionArray[directionIndex];
            square[y + dy][x + dx] = neighbour;
            
            currCoordinates = [x + dx, y + dy];
            currNumber = neighbour;
            visited.add(neighbour);
            
            if (numNeighbours === 2) { // Corner
                directionIndex++;
            }
            break; // Should only be one edge/corner in the neighbours
        }
    }
}

console.log(printGrid(square));

function printGrid(grid) {
    // Find the longest item to determine column width
    const maxWidth = Math.max(
      ...grid.flat().map(cell => String(cell).length)
    );
  
    const output = grid
      .map(row => 
        row.map(cell => String(cell).padStart(maxWidth, ' ')).join(' ')
      )
      .join('\n');
  
    console.log(output);
  }
  