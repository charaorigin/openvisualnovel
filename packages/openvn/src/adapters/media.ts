import type { Catalog, MediaDriver } from '@charaorigin/openvn-engine';

export function resourceId(folder: string, file: string) {
  const name = file.replace(/^(?:\.\/)?game\//, '');
  return name.startsWith(folder + '/') ? name : folder + '/' + name;
}

export function createMedia(host: HTMLElement, resources: () => Catalog) {
  const tracks = new Map<HTMLMediaElement, number>();
  const retry = document.createElement('button');
  retry.textContent = '开启声音';
  retry.className = 'player-sound';
  retry.hidden = true;
  host.append(retry);
  let volume = 1;
  let context: AudioContext | undefined;

  function unlock() {
    if (!window.AudioContext) {
      return;
    }
    context ??= new AudioContext();
    void context.resume().catch(() => {
      retry.hidden = false;
    });
  }

  function play(element: HTMLMediaElement) {
    void element.play().catch(() => {
      if (!tracks.has(element)) {
        return;
      }
      retry.hidden = false;
      if (element instanceof HTMLVideoElement) {
        element.muted = true;
        void element.play().catch(() => {
          element.controls = true;
        });
      }
    });
  }
  retry.onclick = () => {
    retry.hidden = true;
    unlock();
    for (const element of tracks.keys()) {
      element.muted = false;
      play(element);
    }
  };

  const driver: MediaDriver = {
    play({ command, content, args }, complete) {
      const video = command === 'playVideo';
      if (!content || content === 'none') {
        complete();
        return;
      }
      const folders = { playVideo: 'video', bgm: 'bgm', playEffect: 'vocal' };
      if (command !== 'bgm' && command !== 'playEffect' && command !== 'playVideo') {
        throw Error('Unsupported media command: ' + command);
      }
      const folder = folders[command];
      const lease = resources().acquireUrl(resourceId(folder, content));
      const element = document.createElement(video ? 'video' : 'audio');
      const gain = Math.min(1, Math.max(0, Number(args.volume ?? 100) / 100));
      tracks.set(element, gain);
      element.volume = gain * volume;
      element.loop = command === 'bgm' || Boolean(args.loop);
      element.onended = complete;
      element.onerror = complete;
      if (element instanceof HTMLVideoElement) {
        element.playsInline = true;
        element.className = 'player-video';
        if (!args.skipOff && !args.nobreak) {
          element.onclick = complete;
        }
        host.append(element);
      }
      element.src = lease.url;
      play(element);
      return () => {
        tracks.delete(element);
        element.onended = null;
        element.onerror = null;
        element.onclick = null;
        element.pause();
        element.removeAttribute('src');
        element.load();
        element.remove();
        lease.release();
        if (!tracks.size) {
          retry.hidden = true;
        }
      };
    },
    dispose() {
      retry.remove();
      void context?.close();
    },
  };

  function preview(item: { kind: 'cg' | 'bgm'; url: string }) {
    const image = item.kind === 'cg';
    const lease = resources().acquireUrl(resourceId(image ? 'background' : 'bgm', item.url));
    const element = document.createElement(image ? 'img' : 'audio');
    element.src = lease.url;
    element.className = 'player-art';
    host.append(element);
    if (element instanceof HTMLAudioElement) {
      element.controls = true;
      element.volume = volume;
      void element.play().catch(() => {});
    }
    return () => {
      if (element instanceof HTMLAudioElement) {
        element.pause();
      }
      element.remove();
      lease.release();
    };
  }

  return {
    driver,
    unlock,
    preview,
    setVolume(value: number) {
      volume = Math.max(0, Math.min(1, value / 100));
      for (const [element, gain] of tracks) {
        element.volume = gain * volume;
      }
    },
  };
}
