export function leftShift(number: number, shift: number): number {
    return number * Math.pow(2, shift);
}

export function rightShift(number: number, shift: number): number {
    return Math.floor(number / Math.pow(2, shift));
}

export function bitwiseAndMath(a: number, b: number) {

    let an = BigInt(a);
    let bn = BigInt(b);

    return Number(an & bn);
}
