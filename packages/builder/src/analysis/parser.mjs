import { createRequire } from 'node:module';
import { hash, digest } from '../tools/hash.mjs';
const require = createRequire(import.meta.url);

export async function parser() {
  const { default: Parser, ADD_NEXT_ARG_LIST, SCRIPT_CONFIG } = require('@charaorigin/openvn-parser');
  return {
    instance: new Parser(
      () => {},
      (name) => name,
      ADD_NEXT_ARG_LIST,
      SCRIPT_CONFIG,
    ),
    profile: 'parser-default',
    parserVersion: require('@charaorigin/openvn-parser/package.json').version,
    parserDigest: await hash(require.resolve('@charaorigin/openvn-parser')),
    commandsDigest: digest(JSON.stringify([SCRIPT_CONFIG, ADD_NEXT_ARG_LIST])),
    commands: SCRIPT_CONFIG.map(({ scriptString, scriptType }) => ({
      scriptString,
      scriptType,
      next: ADD_NEXT_ARG_LIST.includes(scriptType),
    })),
  };
}
