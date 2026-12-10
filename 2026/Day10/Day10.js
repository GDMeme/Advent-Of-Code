const { readFileSync } = require('fs');

const input = readFileSync('./input.txt', 'utf-8')
    .trim()
    .split(/\r?\n/);

const grids = input
    .reduce((groups, current) => {
        if (current.length === 0) {
            groups.push([]);
        } else {
            groups[groups.length - 1].push(current);
        }
        return groups;
    }, [[]])
    .filter(group => group.length > 0);

const directionArr = [[0, -1], [1, 0], [0, 1], [-1, 0]];

let total = 1;
for (const grid of grids) {
    // Find robot positions
    const robots = [];
    for (let i = 0; i < grid.length; i++) {
        for (let j = 0; j < grid[i].length; j++) {
            if (grid[i][j] === '@') {
                robots.push([j, i]);
            }
        }
    }
    
    let subTotal = 0;
    for (let robotIdx = 0; robotIdx < robots.length; robotIdx++) {
        const currRobot = robots[robotIdx];
        const [robotX, robotY] = currRobot;
        
        const visited = new Set([`${robotX},${robotY}`]);
        const queue = [[robotX, robotY, 0]];
        while (queue.length !== 0) {
            const [x, y, steps] = queue.shift();
            
            for (const [dx, dy] of directionArr) {
                const newX = x + dx;
                const newY = y + dy;
                
                const newKey = `${newX},${newY}`;
                
                if (grid[newY][newX] === 'S') {
                    subTotal += steps + 1;
                    break; // Each robot only has access to 1 shelter
                }
                
                if (grid[newY][newX] === '.' && !visited.has(newKey)) {
                    queue.push([newX, newY, steps + 1]);
                    visited.add(newKey);
                }
            }
        }
    }
    
    total *= subTotal;
}

console.log("Part 1:", total);