import { createContext, useContext } from 'react';
import type { GameSession, LanguageOption } from '../session.js';
import type { ScreenRegistry } from '../registry/createScreenRegistry.js';
import type {
  Artwork,
  Dialog,
  FlowNode,
  Navigation,
  Panel,
  Setting,
} from '../registry/contracts.js';

export interface GameOptions {
  title?: string;
  language?: string;
  languages?: readonly LanguageOption[];
  onLanguageChange?(code: string): void | Promise<void>;
  translate?(key: string, language: string): string;
  panels?: readonly Panel[];
  settings?: readonly Setting[];
  nodes?: readonly FlowNode[];
  preview?(item: Artwork): () => void;
}

export interface GameContextValue {
  engine: GameSession;
  registry: ScreenRegistry;
  options: GameOptions;
}

export interface InterfaceState extends Navigation {
  panel: Panel | null;
  dialog: Dialog | null;
  showDialog(dialog: Dialog | null): void;
  run(operation: () => void | Promise<void>): void;
  report(error: unknown): void;
}

export const GameContext = createContext<GameContextValue | null>(null);
export const InterfaceContext = createContext<InterfaceState | null>(null);

export function useGameContext() {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('OpenVN game hooks and ScreenSlot require a GameProvider.');
  }
  return context;
}

export function useGameUI() {
  const context = useContext(InterfaceContext);
  if (!context) {
    throw new Error('useGameUI requires a GameProvider.');
  }
  return context;
}
