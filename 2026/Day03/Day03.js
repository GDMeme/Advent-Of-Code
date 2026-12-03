const { readFileSync } = require('fs');

const input = readFileSync('./input.txt', 'utf-8')
    .trim()
    .split(/\r?\n/);

function outOfBoundsY(y) {
    return y < 0 || y >= input.length;
}

let numSquares = 0;

for (let i = 0; i < input.length; i++) {
    let treeIndices = [];
    for (let j = 0; j < input[i].length; j++) {
        if (input[i][j] === '#') {
            treeIndices.push(j);
        }
    }
    
    for (let j = 0; j < treeIndices.length - 1; j++) {
        const firstX = treeIndices[j];
        for (let k = j + 1; k < treeIndices.length; k++) {
            const secondX = treeIndices[k];
            const difference = secondX - firstX;
            const checkDown = i + difference;
            
            if (!outOfBoundsY(checkDown)) {
                if (input[checkDown][firstX] === '#' && input[checkDown][secondX] === '#') {
                    numSquares++;
                }
            }
        }
    }
}

console.log("Part 1:", numSquares);

numSquares = 0;

const treeArray = [];
for (let i = 0; i < input.length; i++) {
    treeArray.push([]);
    for (let j = 0; j < input[i].length; j++) {
        if (input[i][j] === '#') {
            treeArray[i].push(j);
        }
    }
}

function outOfBoundsY(x, y) {
    return x < 0 || x >= input[0].length || y < 0 || y >= input.length;
}

for (let i = 0; i < treeArray.length - 1; i++) {
    const currTrees = treeArray[i];
    for (let j = 0; j < currTrees.length; j++) {
        const currTree = currTrees[j];
        for (let k = i + 1; k < treeArray.length; k++) {
            const secondTrees = treeArray[k];
            for (let l = 0; l < secondTrees.length; l++) { 
                const secondTree = secondTrees[l];
                if (secondTree < currTree) continue;
                
                const yDifference = Math.abs(k - i);
                const xDifference = Math.abs(secondTree - currTree);
                
                let firstX;
                let secondX;
                
                if (secondTree > currTree) {
                    firstX = currTree;
                    secondX = secondTree;
                } else {
                    firstX = secondTree;
                    secondX = currTree;
                }
                
                let firstY;
                let secondY;
                if (k > i) {
                    firstY = i;
                    secondY = k;
                } else {
                    firstY = k;
                    secondY = i;
                }
                
                const coordinateToCheck = [
                    [firstX - yDifference, firstY + xDifference],
                    [secondX - yDifference, secondY + xDifference]
                ];
                
                let validSquare = true;
                for (const [x, y] of coordinateToCheck) {
                    if (outOfBoundsY(x, y) || input[y][x] !== '#') {
                        validSquare = false;
                        break;
                    }
                }
                    
                if (validSquare) {
                    numSquares++;
                }
            }
        }
    }
}

console.log("Part 2:", numSquares);