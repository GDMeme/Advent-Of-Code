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
let square = Array.from({ length: squareDim }, () => Array(squareDim).fill(0));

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


function findXY(id, arr) {
    for (let i = 0; i < arr.length; i++) {
        for (let j = 0; j < arr[i].length; j++) {
            if (arr[i][j] === id) {
                return [j, i];
            }
        }
    }
    
    console.log("Something went wrong!");
    exit(1);
}

let [x1, y1] = findXY(1, square);
let [x2, y2] = findXY(2, square);
let [x3, y3] = findXY(3, square);

function flipX(arr) {
    const newSquare = Array.from({ length: arr.length });
    for (let i = 0; i < arr.length; i++) {
        newSquare[i] = arr[i].toReversed();
    }
    return newSquare;
}

function flipY(arr) {
    const newSquare = Array.from({ length: arr.length });
    for (let i = 0; i < arr.length; i++) {
        newSquare[arr.length - i - 1] = arr[i];
    }
    return newSquare;
}

function rotate90(arr) {
    let newSquare = Array.from({ length: squareDim }, () => Array(squareDim));
    for (let i = 0; i < arr.length; i++) {
        for (let j = 0; j < arr[i].length; j++) {
            newSquare[j][i] = square[i][j];
        }
    }
    return newSquare;
}

const ID1Coords = [47, 30];
const ID2Coords = [29, 59];
const ID3Coords = [56, 35];

// Check if need to rotate 90
if ((y3 > y2 && y3 > y1) || (y3 < y2 && y3 < y1)) { // ID1/3 must be at an extreme for x
    square = rotate90(square);
} 

// Check if need to flip across y axis
if (x2 > x3) {
    square = flipX(square);
}

// Check if need to flip across x axis
if (y1 > y2) {
    square = flipY(square);
}

// Could calculate where the new point would end up, but I'm lazy
[x1, y1] = findXY(1, square);
[x2, y2] = findXY(2, square);
[x3, y3] = findXY(3, square);

const dx = x1 - x2;
const dy = y2 - y1;

const xUnit = (ID1Coords[0] - ID2Coords[0]) / dx;
const yUnit = (ID2Coords[1] - ID1Coords[1]) / dy;

// Sanity check on ID3Coords
const testDx = x3 - x2;
if (ID2Coords[0] + (xUnit * testDx) !== ID3Coords[0]) {
    console.log("Something is wrong!");
    exit(1);
}

const testDy = y2 - y3;
if (ID3Coords[1] + (yUnit * testDy) !== ID2Coords[1]) {
    console.log("Something is wrong!");
    exit(1);
}

const [targetX, targetY] = findXY(2026, square);
const finalDx = targetX - x1;
const finalDy = targetY - y1;

const finalX = ID1Coords[0] + finalDx;
const finalY = ID1Coords[1] + finalDy;

console.log("Part 2:", `${finalX},${finalY}`);