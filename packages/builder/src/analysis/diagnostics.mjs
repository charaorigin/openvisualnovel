export const runtime = ['web', 'single-html', 'android', 'electron'];

export function diagnostic(code, file, message, blocks = runtime, detail = {}) {
  return { severity: 'warning', code, file, message, blocks, ...detail };
}
