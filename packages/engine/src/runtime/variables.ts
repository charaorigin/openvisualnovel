import { compile } from 'angular-expressions';
import type { GameVariables } from './scene.js';
import type { Args, Sentence } from './commands.js';

export function scalar(value: string | number | boolean) {
  if (typeof value !== 'string') {
    return value;
  }
  if (value === 'true' || value === 'false') {
    return value === 'true';
  }
  return value.trim() !== '' && Number.isFinite(Number(value)) ? Number(value) : value;
}

export function evaluate(
  raw: string,
  scope: GameVariables,
  condition = false,
): string | number | boolean {
  const text = raw.trim();
  if (!text) {
    return condition || '';
  }
  if (Object.prototype.hasOwnProperty.call(scope, text)) {
    const value = scope[text];
    return Array.isArray(value) ? value.join(',') : value;
  }
  if (!condition && !/[+\-*/()<>=!'"&|]/.test(text)) {
    return scalar(text);
  }
  const random = /^random\(([^()]*)\)$/.exec(text);
  if (random) {
    const bounds = random[1].split(',').map(Number);
    if (!random[1]) {
      return Math.random();
    }
    const [min, max] = bounds.length === 1 ? [0, bounds[0]] : bounds;
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }
  try {
    const result = compile(text, {
      disabledSyntaxes: [
        'AssignmentExpression',
        'CallExpression',
        'FilterExpression',
        'MemberExpression',
        'ThisExpression',
      ],
    })(scope);
    if (
      typeof result === 'string' ||
      typeof result === 'boolean' ||
      (typeof result === 'number' && Number.isFinite(result))
    ) {
      return result;
    }
  } catch {
    /* Unquoted strings such as names may not be expressions. */
  }
  return condition ? false : text;
}

export function resolve(sentence: Sentence, scope: GameVariables) {
  const interpolate = (text: string) =>
    text
      .replace(/(?<!\\)\{([^{}]+)\}/g, (all, key) =>
        Object.prototype.hasOwnProperty.call(scope, key) ? String(scope[key]) : all,
      )
      .replace(/\\([{}])/g, '$1');
  const args: Args = Object.create(null);
  for (const { key, value } of sentence.args) {
    args[key] = typeof value === 'string' ? interpolate(value) : value;
  }
  return { content: interpolate(sentence.content), args };
}
