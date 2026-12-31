export type Target = 'project' | 'web' | 'single-html' | 'electron' | 'android';
export interface Options {
  config?: string;
  gameDir?: string;
  engineDir?: string;
  outputDir?: string;
  target?: string | Target[];
  targets?: string | Target[];
  variant?: 'debug' | 'release';
  staticJs?: boolean;
  chinaMirrors?: boolean;
  dryRun?: boolean;
}
type State = 'pending' | 'running' | 'succeeded' | 'skipped' | 'failed' | 'cancelled';
export interface Hooks {
  signal?: AbortSignal;
  onProgress?(event: { runId: string; taskId: string; target: string | null;
    state: State; completed: number; total: number }): void;
}
export interface BuilderError extends Error { code: string; exitCode: number }
interface Plan {
  requested: string[];
  tasks: { id: string; deps: string[]; state: State; code?: string; message?: string }[];
  exitCode: number;
}
export interface Checks extends Plan {
  config: { gameDir: string; outputDir: string; engineDir?: string; standalone: boolean; targets: Target[];
    web: { base: './'; archive: boolean; staticJs: boolean } };
  checks: { id: string; target: string; status: 'ok' | 'warn' | 'error'; actual?: unknown; fix: string }[];
}
export interface Report extends Plan {
  runId: string;
  output: string;
  status: 'succeeded' | 'failed' | 'partial' | 'cancelled';
  targets: Record<string, { state: State; artifacts: string[]; code?: string }>;
  files: { path: string; bytes: number; sha256: string }[];
  analysis?: { parserDigest: string; parserVersion: string; diagnostics: unknown[] };
  webDigest?: string;
}
export declare function doctor(options?: Options): Promise<Checks>;
export declare function inspect(options?: Options, hooks?: Hooks): Promise<Checks | Report>;
export declare function build(options?: Options, hooks?: Hooks): Promise<Checks | Report>;
