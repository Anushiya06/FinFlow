export interface Db {
  exec(sql: string): Promise<void>;
  first<T>(sql: string): Promise<T | null>;
}
