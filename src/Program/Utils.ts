export function leftShift(number: number, shift: number): number {
    return number * Math.pow(2, shift);
}

export function rightShift(number: number, shift: number): number {
    return Math.floor(number / Math.pow(2, shift));
}

export function bitwiseAndMath(a: number, b: number) {
    let result = 0;
    let bit = 1; // start at the least significant bit (LSB)

    while (a !== 0 || b !== 0) {
        const abit = a % 2; // current bit of a
        const bbit = b % 2; // current bit of b

        if (abit === 1 && bbit === 1) {
            result += bit;
        }

        a = Math.floor(a / 2);
        b = Math.floor(b / 2);
        bit *= 2;
    }

    return result;
}
