import Parser, { SCRIPT_CONFIG, ADD_NEXT_ARG_LIST } from '@charaorigin/openvn-parser';

export type { Stage } from '../stage/state.js';

import { definitions } from './definitions.js';

export type Command = (typeof definitions)[number]['scriptString'];

const names = new Map<number, Command>();
const continuous: number[] = [];
for (const definition of definitions) {
  const { scriptType, scriptString, next } = definition;
  // Comments are emitted directly by the lexer and have no public parser entry.
  if (scriptString !== '__commment') {
    const entry = SCRIPT_CONFIG.find((item) => item.scriptType === scriptType);
    if (entry?.scriptString !== scriptString || next !== ADD_NEXT_ARG_LIST.includes(scriptType)) {
      throw Error('Parser mismatch: ' + scriptString);
    }
  }
  names.set(scriptType, scriptString);
  if (next) {
    continuous.push(scriptType);
  }
}

export const commands = Object.freeze(definitions.map((row) => Object.freeze(row)));

export type Scene = ReturnType<Parser['parse']>;

export type Sentence = Scene['sentenceList'][number];

export type Args = Record<string, string | number | boolean>;

export interface Intent {
  readonly command: Command;
  readonly content: string;
  readonly args: Readonly<Args>;
}

export function parser() {
  const folders = ['background', 'bgm', 'figure', '', 'tex', 'vocal', 'video'];
  return new Parser(
    undefined,
    (name, type) => {
      const folder = folders[type];
      if (!folder || !name || name.startsWith(folder + '/')) {
        return name;
      }
      return folder + '/' + name;
    },
    [...continuous],
    [...commands],
  );
}

export function commandName(id: number): Command {
  const name = names.get(id);
  if (!name) {
    throw Error('Unknown command ' + id);
  }
  return name;
}
