import type { GameView, BootState } from '@charaorigin/openvn-react';

export function store<T>(initial: T) {
  let snapshot = initial;
  const listeners = new Set<() => void>();
  return {
    getSnapshot: () => snapshot,
    subscribe(callback: () => void) {
      listeners.add(callback);
      return () => listeners.delete(callback);
    },
    publish(value: T) {
      snapshot = value;
      listeners.forEach((listener) => listener());
    },
    size: () => listeners.size,
  };
}

export function mockSession(mode: string | null = null) {
  const initial: GameView = {
    phase: 'title',
    sceneId: null,
    dialog: [],
    fast: false,
    choice: null,
  };
  const game = store(initial);
  const boot = store<BootState>({ phase: 'idle', completed: 0 });
  const saves = new Map<number, GameView>();
  let sequence = 0;
  let settings = {};

  function update(patch: Partial<GameView>) {
    game.publish({ ...game.getSnapshot(), ...patch });
  }

  function ask() {
    update({
      choice: {
        requestId: String(++sequence),
        label: '',
        options: [
          { id: '1', text: '用手电回应', disabled: false },
          { id: '2', text: '去山坡上找她', disabled: false },
        ],
      },
    });
  }

  async function prepare() {
    boot.publish({ phase: 'ready', completed: 1 });
    if (mode === 'mock') {
      update({
        phase: 'playing',
        dialog: ['模拟对白'],
        choice: {
          requestId: 'mock',
          label: '模拟选择',
          options: [{ id: 'a', text: '预览', disabled: false }],
        },
      });
    }
  }

  async function save(slot: number) {
    saves.set(slot, game.getSnapshot());
  }

  async function load(slot: number) {
    const saved = saves.get(slot);
    if (!saved) {
      throw new Error('Empty slot');
    }
    game.publish({ ...saved, stage: { showName: '灯塔', isDisableTextbox: false } });
    if (saved.choice) {
      ask();
    }
  }

  const session = {
    ...game,
    bootState: {
      ...boot,
      retry: prepare,
      cancel() {
        boot.publish({ phase: 'cancelled', completed: 0 });
      },
    },
    boot: prepare,
    async start() {
      if (mode === 'mock') {
        return;
      }
      update({
        phase: 'playing',
        dialog: ['山那边亮起一盏灯。'],
        stage: { showName: '灯塔', isDisableTextbox: false },
        performing: mode === 'slow',
        textDelay: mode === 'slow' ? 1000 : 0,
      });
      if (mode === 'input') {
        update({
          input: {
            requestId: 'name',
            title: '名字',
            buttonText: '确认',
            defaultValue: '',
            ruleText: '请输入两个字',
          },
        });
      }
    },
    advance() {
      const view = game.getSnapshot();
      if (view.input || view.choice) {
        return;
      }
      if (view.performing) {
        update({ performing: false });
      } else if (view.dialog[0] === '山那边亮起一盏灯。') {
        ask();
      } else {
        update({ phase: 'ended' });
      }
    },
    choose(requestId: string, id: string) {
      const { choice } = game.getSnapshot();
      if (
        choice?.requestId !== requestId ||
        !choice.options.some((item) => item.id === id && !item.disabled)
      ) {
        return false;
      }
      const results: Record<string, string> = {
        '1': '到家了',
        '2': '跑到坡顶',
        a: '模拟分支',
      };
      update({ choice: null, dialog: [results[id]] });
      return true;
    },
    submitInput(requestId: string, value: string) {
      if (game.getSnapshot().input?.requestId !== requestId || value.length < 2) {
        return false;
      }
      update({ input: null, dialog: ['你好，' + value] });
      return true;
    },
    setAuto(auto: boolean) {
      update({ auto, fast: false });
    },
    setFast(fast: boolean) {
      update({ fast, auto: false });
    },
    save,
    load,
    quickSave: () => save(-1),
    quickLoad: () => load(-1),
    async listSaves() {
      return Array.from(saves.entries()).map(([slot, view]) => ({
        slot,
        text: view.dialog.join(''),
        sceneId: 'start',
        saveTime: new Date().toISOString(),
        previewImage: '',
      }));
    },
    getPlayerData() {
      return { optionData: settings, appreciationData: { bgm: [], cg: [] } };
    },
    async updateOptions(values: Record<string, unknown>) {
      settings = { ...settings, ...values };
    },
    getBacklog: () => [],
    unlockedNodes: async () => [],
    async rewind() {},
    async loadNode() {},
    async retryScene() {},
    async idle() {},
    async dispose() {},
  };

  return session;
}

