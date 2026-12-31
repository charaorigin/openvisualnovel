import type { ResourceProvider } from '@charaorigin/openvn-engine';

// npm consumers can still copy game/ into a prebuilt runtime without running a packer.
export function looseGame(gameId: string): ResourceProvider {
  const base = new URL('./game/', document.baseURI);
  function address(id: string) {
    const url = new URL(id, base);
    if (!url.href.startsWith(base.href)) {
      throw Error('Invalid game file: ' + id);
    }
    return url.href;
  }
  return {
    gameId,
    async mount(task) {
      const controller = new AbortController();
      const dispose = () => controller.abort();
      task.onCancel(dispose);
      async function readText(id: string) {
        const response = await fetch(address(id), { signal: controller.signal });
        if (!response.ok) {
          throw Error(id + ' HTTP ' + response.status);
        }
        return response.text();
      }
      return {
        readText,
        async readJson(id) {
          return JSON.parse(await readText(id));
        },
        // These two files are present after merging the published runtime and game.
        // Other resources are read on demand by their logical IDs.
        has: (id) => id === 'config.txt' || id === 'userStyleSheet.css',
        acquireUrl: (id) => ({ url: address(id), release() {} }),
        async activate() {},
        dispose,
      };
    },
  };
}
