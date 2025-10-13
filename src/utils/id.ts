import { ulid } from 'ulid';

export function newRunId() {
  return ulid();
}

