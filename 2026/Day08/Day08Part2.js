const fs = require("fs");

const input = fs.readFileSync("./input.txt", "utf8")
    .trim()
    .split(/\r?\n/);

const seed = input[0].split(" ")[1];
const passwordStart = Number(input[1].split(" ")[2]) + 100000000000000;
const passwordLength = Number(input[2].split(" ")[2]);

const cache = new Map();

// Find the index in the original seed by backtracking
function seedIndex(targetIndex) {
    if (targetIndex <= seed.length) {
        return targetIndex;
    }

    if (cache.has(targetIndex)) {
        return cache.get(targetIndex);
    }

    // We want to find the level (n) at which the target indexes were made
    // Password length = seed.length + n(n + 1) / 2
    // The total string length must be >= targetIndex
    // i.e. Password length >= targetIndex
    // Seed.length + n(n + 1)/2 >= targetIndex
    // Solve for n using quadratic formula
    const n = Math.ceil(
        (Math.sqrt(1 + 8 * (targetIndex - seed.length)) - 1) / 2
    );

    // Backtrack to where the targetIndex was copied from
    // Since password length = seed.length + n(n + 1) / 2, substitute n - 1
    const prevLength = seed.length + n * (n - 1) / 2;

    // Last index of the copied section is n + n - 1 = 2n - 1
    // Offset from the start is targetIndex - prevLength - 1
    // Because reversed, the original index came from last index - offset
    const result = seedIndex(2 * n - targetIndex + prevLength);

    cache.set(targetIndex, result);

    return result;
}

let password = "";

// Calculate indexes one at a time
for (let i = passwordStart; i < passwordStart + passwordLength; i++) {
    password += seed[seedIndex(i) - 1];
}

console.log(password);