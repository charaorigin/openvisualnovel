import { evaluate } from './variables.js';
import type { GameVariables } from './scene.js';
import type { Args } from './commands.js';

export interface Choice {
  readonly requestId: string;
  readonly label: string;
  readonly options: readonly Readonly<{ id: string; text: string; disabled: boolean }>[];
}

export interface InputRequest {
  readonly requestId: string;
  readonly title: string;
  readonly buttonText: string;
  readonly defaultValue: string;
  readonly ruleText: string;
}

export function choices(content: string, scope: GameVariables) {
  return content.split(/(?<!\\)\|/).flatMap((part, index) => {
    const arrow = part.indexOf('->');
    const prefix = arrow < 0 ? '' : part.slice(0, arrow);
    const [label, destination] = part.slice(arrow < 0 ? 0 : arrow + 2).split(/(?<!\\):/);
    if (!destination?.trim()) {
      throw Error('Missing choice destination');
    }
    const show = prefix.match(/\((.*)\)/)?.[1];
    const enabled = prefix.match(/\[(.*)\]/)?.[1];
    if (show && !evaluate(show, scope, true)) {
      return [];
    }
    return [
      {
        id: String(index + 1),
        text: label.trim().replace(/\\([:|])/g, '$1'),
        disabled: !!enabled && !evaluate(enabled, scope, true),
        target: destination.trim(),
      },
    ];
  });
}

export function choiceView(
  requestId: string,
  content: string,
  args: Args,
  scope: GameVariables,
): Choice {
  const options = choices(content, scope).map(({ id, text, disabled }) =>
    Object.freeze({ id, text, disabled }),
  );
  return Object.freeze({
    requestId,
    label: String(args.label ?? ''),
    options: Object.freeze(options),
  });
}

export function inputView(requestId: string, args: Args): InputRequest {
  return Object.freeze({
    requestId,
    title: String(args.title ?? 'Please Input'),
    buttonText: String(args.buttonText ?? 'OK'),
    defaultValue: String(args.defaultValue ?? ''),
    ruleText: String(args.ruleText ?? ''),
  });
}
