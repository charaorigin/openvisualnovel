import type { Engine, PreviewScene } from '@charaorigin/openvn-engine';
import { createPreviewSyncTransport, type PreviewSyncTransportOptions } from './previewSyncTransport';
import {
  EDITOR_PREVIEW_V1,
  createRequestEnvelope,
  createRequestErrorEnvelope,
  createResponseEnvelope,
  isAnyProtocolEnvelope,
  isPreviewRequestEnvelope,
} from './editorPreviewProtocol';

export function bindPreview(
  engine: Engine,
  gameId: string,
  createSocket?: PreviewSyncTransportOptions['createSocket'],
) {
  const url = new URL(EDITOR_PREVIEW_V1.path, location.href);
  url.protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
  let registration = '';
  let registered = false;
  let lastRequest = '';

  const publish = () => {
    if (!registered) {
      return;
    }
    const view = engine.getSnapshot();
    transport.send({
      kind: 'event',
      type: 'stage.snapshot.updated',
      payload: {
        sceneName: view.sceneId ?? '',
        sentenceId: view.sentenceId ?? 0,
        stageState: view.stage ?? {},
      },
    });
  };

  async function receive(raw: unknown) {
    const message: unknown = JSON.parse(String(raw));
    if (!isAnyProtocolEnvelope(message)) {
      return;
    }
    if (message.kind === 'error' && message.type === 'session.register-preview' &&
        message.requestId === registration) {
      console.warn('OpenVN 编辑器拒绝预览注册', message.error);
      return;
    }
    if (
      message.kind === 'response' &&
      message.type === 'session.register-preview' &&
      message.requestId === registration &&
      !registered
    ) {
      registered = true;
      transport.send({ kind: 'event', type: 'preview.ready.updated', payload: { ready: true } });
      publish();
      return;
    }
    if (!registered || !isPreviewRequestEnvelope(message)) {
      return;
    }
    const { type, requestId, payload } = message;
    if (lastRequest === requestId) {
      return;
    }
    lastRequest = requestId;
    const session = registration;
    try {
      if (type === 'preview.command.reload-templates') {
        transport.send(createResponseEnvelope(type, requestId, {}));
        location.reload();
        return;
      }
      let target: PreviewScene;
      if (type === 'preview.command.sync-scene') {
        target = { sceneName: payload.sceneName, sentenceId: payload.sentenceId };
      } else if (
        type === 'preview.command.run-scene-content' ||
        type === 'preview.command.run-snippet'
      ) {
        target = {
          sceneName: 'temp.txt',
          sentenceId: 0,
          content: 'snippet' in payload ? payload.snippet : payload.sceneContent,
          keepStage: type === 'preview.command.run-snippet',
        };
      } else {
        transport.send(
          createRequestErrorEnvelope(type, requestId, { code: 'unsupported-request-type' }),
        );
        return;
      }
      target.variables = Object.fromEntries(
        (payload.debugVariables ?? []).map((v) => [v.key, v.value]),
      );
      await engine.previewScene!(target);
      if (registration === session) {
        transport.send(createResponseEnvelope(type, requestId, {}));
      }
    } catch (error) {
      if (registration === session) {
        transport.send(
          createRequestErrorEnvelope(type, requestId, {
            code: 'internal-error',
            message: String(error),
          }),
        );
      }
    }
  }

  const transport = createPreviewSyncTransport({
    url: url.href,
    subprotocol: EDITOR_PREVIEW_V1.subprotocol,
    createSocket,
    onConnecting() {
      registered = false;
      lastRequest = '';
      registration = '';
    },
    onOpen() {
      registration = crypto.randomUUID();
      transport.send(createRequestEnvelope('session.register-preview', registration, { gameId }));
    },
    onClose() {
      registered = false;
      registration = '';
    },
    onMessage: (data) => {
      void receive(data).catch(console.warn);
    },
    logInfo: console.info,
    logWarn: console.warn,
    logError: console.error,
  });
  const unsubscribe = engine.subscribe(publish);
  window.addEventListener('focus', transport.ensureConnected);
  window.addEventListener('online', transport.ensureConnected);
  transport.connect();
  return () => {
    registered = false;
    registration = '';
    unsubscribe();
    transport.dispose();
    window.removeEventListener('focus', transport.ensureConnected);
    window.removeEventListener('online', transport.ensureConnected);
  };
}
