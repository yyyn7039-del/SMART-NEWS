export type Kind = 'news' | 'contest' | 'olympiad' | 'club';
export type Role = 'admin' | 'editor' | 'student';
export interface Content {
  kind: Kind;
  title: string;
  tag: string;
  summary: string;
  body: string;
  date: string;
  deadline: string;
  image: string;
  grades: string;
  details: Record<string, string | boolean>;
  demo: boolean;
  translations?: Record<string, unknown>;
}
export interface SchoolUser {
  id: string;
  login: string;
  role: Role;
  scopes: Kind[];
  reviewer: boolean;
}
export interface Statement {
  bind(...v: any[]): Statement;
  first(): Promise<any>;
  all(): Promise<{
    results: any[];
  }>;
  run(): Promise<{
    meta: {
      changes: number;
    };
  }>;
}
export interface SchoolDB {
  prepare(sql: string): Statement;
  batch(statements: Statement[]): Promise<any[]>;
}
