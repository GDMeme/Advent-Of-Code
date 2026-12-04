const { readFileSync } = require('fs');

const input = readFileSync('./input.txt', 'utf-8')
    .trim()
    .split(/\r?\n/);

function repeatToEnd(sequence, length) { // Length guaranteed >= sequence
    const numTimesToRepeat = Math.ceil(length / sequence.length);
    return sequence.repeat(numTimesToRepeat).slice(0, length);
}

function build(current, chars, maxLength, results) {
    // Save every non-empty string as we build it
    if (current.length > 0) {
        results.push(current);
    }
  
    // Stop branching once we hit the max length
    if (current.length === maxLength) return;
  
    for (const char of chars) {
        build(current + char, chars, maxLength, results);
    }
}
  
function generateUpToLength(chars, maxLength) {
    const results = [];
    build("", chars, maxLength, results);
  
    // Prioritize shorter sequences
    return results.sort((a, b) => a.length - b.length);
}

function satisfies(orig, compare) { // Guaranteed to be same length
    for (let i = 0; i < orig.length; i++) {
        if (orig[i] === '?') {
            continue;
        }
        
        if (orig[i] !== compare[i]) {
            return false;
        }
    }
    
    return true;
}

let total = 0;

for (let i = 0; i < input.length; i++) {
    console.log("i is: ", i);
    let forcedChars = '';
    for (const letter of input[i]) {
        if (letter !== '?') {
            forcedChars += letter;
        }
    }
    if (forcedChars === '') { // All ?'s, automatically true
        total++;
        continue;
    }
    
    const permutations = generateUpToLength(forcedChars, input[i].length);
    
    for (const sequence of permutations) {
        if (satisfies(input[i], repeatToEnd(sequence, input[i].length))) {
            total += sequence.length;
            break;
        }
    }
}

// Part 1 brute forced, takes like a minute to run
console.log("Part 1:", total);

function repeatsWithPeriod(barcode, period) {
    const assigned = new Array(period);
    
    for (let i = 0; i < barcode.length; i++) {
        const letter = barcode[i];
        
        if (letter === '?') continue;
        
        const assignedIndex = i % period;
        const existing = assigned[assignedIndex];
        
        if (!existing) {
            assigned[assignedIndex] = letter;
            continue;
        }
        
        if (existing !== letter) {
            return false;
        }
    }
    
    return true;
}

const fullBarcode = input.join("");

let period = -1;
for (let i = 1; i < fullBarcode.length; i++) {
    if (repeatsWithPeriod(fullBarcode, i)) {
        period = i;
        break;
    }
}

console.log("Part 2:", period);