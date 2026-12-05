const { readFileSync } = require('fs');
const input = readFileSync('./input.txt', 'utf-8')
    .trim()
    .split(/\r?\n/);
    
const buttons = input[0].split(' ').map(e => e.slice(1, e.length - 1));

function decodeInstruction(instruction, currentNum, part2) {
    if (instruction[0] === '*') {
        const number = currentNum * parseInt(instruction.slice(1));
        if (number.toString().length > 4 && part2) {
            return currentNum;
        }
        return number;
    } else if (instruction[0] === '/') {
        const number = parseInt(instruction.slice(1));
        return Math.trunc(currentNum / number);
    } else if (instruction.slice(1, 3) === '->') {
        const firstNum = instruction[0];
        const secondNum = instruction[instruction.length - 1];
        return parseInt(currentNum.toString().replaceAll(firstNum, secondNum));
    } else if (instruction === 'oct') {
        const number = parseInt(currentNum.toString(8));
        if (number.toString().length > 4 && part2) {
            return currentNum;
        }
        return number;
    } else if (instruction === 'bksp') {
        const length = currentNum.toString().length;
        if (length === 1) {
            return 0;
        } else {
            return parseInt(currentNum.toString().slice(0, length - 1));
        }
    } else {
        const number = parseInt(currentNum.toString() + instruction);
        if (number.toString().length > 4 && part2) {
            return currentNum;
        }
        return number;
    }
}

const result = new Set();

for (let i = 0; i < buttons.length; i++) {
    const currentNum = decodeInstruction(buttons[i], 0, false);
    result.add(currentNum);
    for (let j = 0; j < buttons.length; j++) {
        const currentNum2 = decodeInstruction(buttons[j], currentNum, false);
        result.add(currentNum2);
        for (let k = 0; k < buttons.length; k++) {
            const currentNum3 = decodeInstruction(buttons[k], currentNum2, false);
            result.add(currentNum3);
        }
    }
}

console.log("Part 1:", [...result].reduce((acc, curr) => acc + curr, 0));

const frontier = [0];
const visited = new Set([0]);

result.clear();

while (frontier.length !== 0) {
    const num = frontier.pop();
    
    for (let i = 0; i < buttons.length; i++) {
        const currentNum = decodeInstruction(buttons[i], num, true);
        
        if (!visited.has(currentNum)) {
            result.add(currentNum);
            visited.add(currentNum);
            frontier.push(currentNum);
        }
        
        // console.log(visited.size);
    }
}

console.log("Part 2:", [...result].reduce((acc, curr) => acc + curr, 0));