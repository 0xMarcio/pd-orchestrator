export function now() {
  return new Date();
}

export function durationMs(start: Date, end: Date) {
  return end.getTime() - start.getTime();
}

