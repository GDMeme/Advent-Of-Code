const { readFileSync } = require('fs');

const input = readFileSync('./input.txt', 'utf-8')
    .trim()
    .split(/\r?\n/);

const seed = input[0].split(' ')[1];
const passwordStart = parseInt(input[1].split(' ')[2]);
const passwordLength = parseInt(input[2].split(' ')[2]);

let password = seed;
let n = 1;
let currIndex = 0;
while (password.length < passwordStart + passwordLength) {
    const toAdd = password.slice(currIndex, currIndex + n).split("").reverse().join("");
    password += toAdd;
    currIndex += 1;
    n++;
}

console.log("Part 1:", password.slice(passwordStart - 1, passwordStart + passwordLength - 1));