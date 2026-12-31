import type {
  Preset,
  ScreenComponent,
  ScreenId,
  ScreenMetadata,
  Variant,
} from './contracts.js';

export const defaultVariants = {
  title: 'default',
  textbox: 'default',
  choose: 'default',
  save: 'grid-2x5',
  load: 'grid-2x5',
  options: 'tabbed-classic',
  flowchart: 'default',
  menuPanel: 'default',
  backlog: 'default',
  extra: 'gallery-classic',
  bottomControlPanel: 'default',
  globalDialog: 'default',
} as const satisfies Record<ScreenId, string>;

interface Registration extends ScreenMetadata {
  replace?: boolean;
}

export interface Entry<K extends ScreenId> extends Variant<K> {
  id: string;
  revision: number;
}

type Layer = 'project' | 'template';
type Listener = () => void;

function createSlot<K extends ScreenId>(screen: K) {
  const registered = new Map<string, Entry<K>>();
  const listeners = new Set<Listener>();
  const selection: Partial<Record<Layer, string>> = {};
  const dynamic: Partial<Record<Layer, Entry<K>>> = {};
  const tickets = { project: 0, template: 0 };
  let retryLoad: (() => Promise<boolean>) | undefined;
  let revision = 0;
  let current: Entry<K> | undefined;

  function fallback() {
    return registered.get(defaultVariants[screen]);
  }

  function resolve(layer: Layer) {
    const id = selection[layer];
    if (!id) {
      return undefined;
    }
    return dynamic[layer] ?? registered.get(id);
  }

  function refresh() {
    const next = resolve('project') ?? resolve('template') ?? fallback();
    if (current === next) {
      return;
    }
    current = next;
    for (const listener of listeners) {
      listener();
    }
  }

  function register(id: string, component: ScreenComponent<K>, options: Registration = {}) {
    if (!id.trim() || (registered.has(id) && !options.replace)) {
      throw new Error('Invalid or duplicate screen variant: ' + screen + '/' + id);
    }
    const entry = { ...options, id, component, revision: ++revision };
    registered.set(id, entry);
    refresh();

    return () => {
      if (registered.get(id) === entry) {
        registered.delete(id);
        refresh();
      }
    };
  }

  function select(id?: string, layer: Layer = 'project') {
    retryLoad = undefined;
    tickets[layer]++;
    selection[layer] = id;
    delete dynamic[layer];
    refresh();
  }

  async function load(
    id: string,
    loader: () => Promise<Variant<K>>,
    layer: Layer = 'project',
  ) {
    const request = ++tickets[layer];
    retryLoad = undefined;
    try {
      const variant = await loader();
      if (request !== tickets[layer]) {
        return false;
      }
      if (!variant.component) {
        throw new Error('Missing component for ' + screen);
      }
      dynamic[layer] = { ...variant, id, revision: ++revision };
      selection[layer] = id;
      refresh();
      return true;
    } catch (error) {
      if (request !== tickets[layer]) {
        return false;
      }
      // Failed downloads never publish half a variant. A previously mounted screen stays usable.
      retryLoad = () => load(id, loader, layer);
      throw error;
    }
  }

  return {
    register,
    select,
    load,
    retry: () => retryLoad?.(),
    fallback,
    has: (id: string) => registered.has(id),
    getSnapshot: () => current,
    subscribe(listener: Listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

type Slot<K extends ScreenId> = ReturnType<typeof createSlot<K>>;

export function createScreenRegistry() {
  const slots = new Map<ScreenId, unknown>();

  function slot<K extends ScreenId>(screen: K): Slot<K> {
    if (!slots.has(screen)) {
      slots.set(screen, createSlot(screen));
    }
    // The key is also the type parameter of the only value stored under it.
    return slots.get(screen) as Slot<K>;
  }

  function register<K extends ScreenId>(
    screen: K,
    id: string,
    component: ScreenComponent<NoInfer<K>>,
    options?: Registration,
  ) {
    return slot(screen).register(id, component, options);
  }

  function install(preset: Preset) {
    const undo: Listener[] = [];
    const screens = Object.keys(preset) as ScreenId[];

    function entries<K extends ScreenId>(screen: K) {
      return Object.entries(preset[screen] ?? {}) as [string, ScreenComponent<K>][];
    }

    for (const screen of screens) {
      for (const [id] of entries(screen)) {
        if (!id.trim() || slot(screen).has(id)) {
          throw new Error('Invalid or duplicate screen variant: ' + screen + '/' + id);
        }
      }
    }
    for (const screen of screens) {
      for (const [id, component] of entries(screen)) {
        undo.push(register(screen, id, component));
      }
    }
    return () => {
      for (const remove of undo) {
        remove();
      }
    };
  }

  return {
    slot,
    install,
    register,
    select(screen: ScreenId, id?: string, layer?: Layer) {
      slot(screen).select(id, layer);
    },
    load<K extends ScreenId>(
      screen: K,
      id: string,
      loader: () => Promise<Variant<K>>,
      layer?: Layer,
    ) {
      return slot(screen).load(id, loader, layer);
    },
  };
}

export type ScreenRegistry = ReturnType<typeof createScreenRegistry>;
