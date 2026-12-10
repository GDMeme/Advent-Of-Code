const { MinHeap } = require('../../utils/MinHeap');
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

function moveRobots(directionIdx, robots, grid) {
    const [dx, dy] = directionArr[directionIdx];
    return robots.map(([x, y]) => {
        const newX = x + dx;
        const newY = y + dy;
        return grid[newY][newX] !== '#' ? [newX, newY] : [x, y];
    });
}

function getHeuristic(robots, tileDistance) {
    let h = 0;
    for (let i = 0; i < robots.length; i++) {
        const [x, y] = robots[i];
        const key = `${x},${y}`;
        h = Math.max(h, tileDistance[i].get(key));
    }
    
    return h;
}

function serializeRobots(robots) {
    return robots.map(([x, y]) => `${x},${y}`).join('|');
}    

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
    
    // Find each robot's shelter (index matched)
    let shelters = [];
    for (let robotIdx = 0; robotIdx < robots.length; robotIdx++) {
        const currRobot = robots[robotIdx];
        const [robotX, robotY] = currRobot;
        
        const visited = new Set([`${robotX},${robotY}`]);
        const queue = [[robotX, robotY]];
        
        while (queue.length !== 0) {
            const [x, y] = queue.shift();
            
            for (const [dx, dy] of directionArr) {
                const newX = x + dx;
                const newY = y + dy;
                
                const key = `${newX},${newY}`;
                
                if (grid[newY][newX] === 'S') {
                    shelters.push([newX, newY]);
                    break; // Each robot only has access to 1 shelter
                }
                
                if (grid[newY][newX] === '.' && !visited.has(key)) {
                    queue.push([newX, newY]);
                    visited.add(key);
                }
            }
        }
    }
    
    // BFS from shelters
    const tileDistance = [];
    for (let i = 0; i < shelters.length; i++) {
        const distances = new Map();
        
        const [startX, startY] = shelters[i];
        
        const visited = new Set([`${startX},${startY}`]);
        const queue = [[startX, startY, 0]];
        
        while (queue.length !== 0) {
            const [x, y, steps] = queue.shift();
            const key = `${x},${y}`;
            distances.set(key, steps);
            
            for (const [dx, dy] of directionArr) {
                const newX = x + dx;
                const newY = y + dy;
                
                const newKey = `${newX},${newY}`;
                
                if (grid[newY][newX] !== '#' && !visited.has(newKey)) {
                    queue.push([newX, newY, steps + 1]);
                    visited.add(newKey);
                }
            }
        }
        
        tileDistance.push(distances);
    }
    
    // A* search algorithm to minimize sum of distances to shelter
    // f = g + h
    const startKey = serializeRobots(robots);
    const startH = getHeuristic(robots, tileDistance);
    
    const bestG = new Map([[startKey, 0]]);
    const minHeap = new MinHeap([{ robots, g: 0, f: startH }], e => e.f);
    
    let minSteps = Infinity;
    
    while (minHeap.size() !== 0) {
        const { robots: currRobots, g, f } = minHeap.extractMin();
        const currKey = serializeRobots(currRobots);
        
        if (g > (bestG.get(currKey) ?? Infinity)) continue;
        
        if (f === g) { // i.e. h === 0 meaning all robots are at a shelter
            minSteps = g;
            break;
        }
        
        for (let directionIdx = 0; directionIdx < directionArr.length; directionIdx++) {
            const nextRobots = moveRobots(directionIdx, currRobots, grid);
            const nextKey = serializeRobots(nextRobots);
            const nextG = g + 1;
            
            if (nextG < (bestG.get(nextKey) ?? Infinity)) {
                const nextH = getHeuristic(nextRobots, tileDistance);
                
                bestG.set(nextKey, nextG);
                minHeap.insert({ robots: nextRobots, g: nextG, f: nextG + nextH });
            }
        }
    }
    
    total *= minSteps;
}