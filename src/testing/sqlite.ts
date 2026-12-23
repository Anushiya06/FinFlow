// Node's built-in SQLite (Node 22.13+), so tests need no native compile step.
const { DatabaseSync } = process.getBuiltinModule('node:sqlite');
export const memoryDb = () => new DatabaseSync(':memory:');
export type TestDb = ReturnType<typeof memoryDb>;
