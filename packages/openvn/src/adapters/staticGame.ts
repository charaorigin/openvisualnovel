import type { BootTask, Manifest } from '@charaorigin/openvn-engine';
import { createBrowserPackSource } from '@charaorigin/openvn-engine/browser';

// Each classic script deposits its payload on its own element, even for parallel loads.
function loadScript(hash: string, task: BootTask): Promise<string> {
  task.assertCurrent();
  return new Promise((resolve, reject) => {
    const script: HTMLScriptElement & { openvnPack?: string } = document.createElement('script');
    script.src = './content/' + hash + '.js';
    function cleanup() {
      script.onload = script.onerror = null;
      script.remove();
      off();
    }
    const off = task.onCancel(() => {
      cleanup();
      reject(Error('Boot cancelled'));
    });
    script.onerror = () => {
      cleanup();
      reject(Error('无法加载资源包 ' + hash));
    };
    script.onload = () => {
      cleanup();
      if (typeof script.openvnPack === 'string') resolve(script.openvnPack);
      else reject(Error('无效资源包 ' + hash));
    };
    document.head.append(script);
  });
}

export function staticGame(gameId: string, data: Manifest) {
  return createBrowserPackSource({
    gameId,
    async manifest() {
      return { data, url: document.baseURI };
    },
    async download(_url, _base, pack, task) {
      const encoded = await loadScript(pack.sha256, task);
      task.assertCurrent();
      if (encoded.length !== Math.ceil(pack.packedBytes / 3) * 4) {
        throw Error('资源包长度不符 ' + pack.id);
      }
      // Decode complete Base64 groups in blocks to bound temporary string sizes.
      const bytes = new Uint8Array(pack.packedBytes);
      let offset = 0;
      for (let i = 0; i < encoded.length; i += 65536) {
        const block = atob(encoded.slice(i, i + 65536));
        for (let j = 0; j < block.length; j++) bytes[offset++] = block.charCodeAt(j);
      }
      if (offset !== bytes.length) throw Error('资源包解码失败 ' + pack.id);
      return new Blob([bytes]);
    },
  });
}
