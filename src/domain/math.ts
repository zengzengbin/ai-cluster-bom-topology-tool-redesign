export function ceilDivide(value: number, divisor: number) {
  return Math.ceil(value / divisor);
}

export function roundUpToEven(value: number) {
  return value % 2 === 0 ? value : value + 1;
}

export function roundUpPowerOfTwo(value: number) {
  return 2 ** Math.ceil(Math.log2(Math.max(1, value)));
}
