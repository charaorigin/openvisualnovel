import { afterEach, expect, it, vi } from 'vitest';
import { createEngine } from '@charaorigin/openvn-engine';
import { bindPreview } from '../../src/adapters/preview';
import type { PreviewSyncTransportSocket } from '../../src/adapters/previewSyncTransport';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it.each([
  ['http', 'ws'],
  ['https', 'wss'],
])('uses one OpenVN preview connection over %s and registers again after disconnect', async (http, ws) => {
  const events = new EventTarget();
  vi.stubGlobal('location', new URL(http + '://localhost:3000/game/'));
  vi.stubGlobal('window', events);
  const engine = createEngine({ source: { readText: async () => ':开始;' } });
  const sent: string[] = [];
  const sockets: PreviewSyncTransportSocket[] = [];
  const createSocket = vi.fn(() => {
    const socket: PreviewSyncTransportSocket = {
      readyState: 0,
      onopen: null,
      onclose: null,
      onmessage: null,
      onerror: null,
      send: (data) => sent.push(data),
      close: vi.fn(),
    };
    sockets.push(socket);
    return socket;
  });
  const dispose = bindPreview(engine, 'game', createSocket);
  try {
    events.dispatchEvent(new Event('focus'));
    expect(sockets).toHaveLength(1);
    let previous = '';
    for (const attempt of [0, 1]) {
      const socket = sockets[attempt];
      expect(createSocket).toHaveBeenNthCalledWith(
        attempt + 1,
        ws + '://localhost:3000/api/openvnsync',
        'openvn-editor-preview-sync.v1',
      );
      socket.readyState = 1;
      socket.onopen!();
      const request = JSON.parse(sent.shift()!);
      expect(request).toMatchObject({
        kind: 'request', type: 'session.register-preview', payload: { gameId: 'game' },
      });
      expect(request.requestId).not.toBe(previous);
      previous = request.requestId;
      const reply = { data: JSON.stringify({ ...request, kind: 'response', payload: {} }) };
      socket.onmessage!(reply);
      socket.onmessage!(reply);
      expect(sent.splice(0).map((item) => JSON.parse(item))).toMatchObject([
        { type: 'preview.ready.updated', payload: { ready: true } },
        { type: 'stage.snapshot.updated', payload: { sentenceId: 0 } },
      ]);
      if (!attempt) {
        socket.readyState = 3;
        socket.onclose!();
        events.dispatchEvent(new Event('online'));
        socket.onmessage!(reply);
        expect(sent).toHaveLength(0);
      }
    }
  } finally {
    dispose();
    await engine.dispose();
  }
  expect(sockets[1].close).toHaveBeenCalledOnce();
  events.dispatchEvent(new Event('focus'));
  events.dispatchEvent(new Event('online'));
  expect(sockets).toHaveLength(2);
});

it('reports a refused preview connection without retrying another protocol', async () => {
  vi.stubGlobal('location', new URL('http://localhost:3000/'));
  vi.stubGlobal('window', new EventTarget());
  const engine = createEngine({ source: { readText: async () => '' } });
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  const refused = new Error('refused');
  const open = vi.fn(() => { throw refused; });
  const dispose = bindPreview(engine, 'game', open);
  dispose();
  await engine.dispose();
  expect(warn).toHaveBeenCalledWith(expect.stringContaining('/api/openvnsync'), refused);
  expect(open).toHaveBeenCalledOnce();
});
