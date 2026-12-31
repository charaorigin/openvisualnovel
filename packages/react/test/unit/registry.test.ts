import { describe, expect, it, vi } from 'vitest';
import { createScreenRegistry, defaultVariants } from '@charaorigin/openvn-react';
import {
  defaultPreset,
  optionalVariants,
  minimalPreset,
  CardChoices,
  ChooseScreen,
} from '@charaorigin/openvn-react/screens';

describe('screen registry', () => {
  it('retains the 12 default IDs and 12 additional generator variants', () => {
    expect(Object.keys(defaultPreset)).toHaveLength(12);
    expect(Object.keys(minimalPreset)).toEqual(['textbox', 'choose']);
    const registry = createScreenRegistry();
    registry.install(defaultPreset);
    registry.install(optionalVariants);
    for (const key of Object.keys(defaultVariants) as Array<keyof typeof defaultVariants>) {
      expect(registry.slot(key).getSnapshot()?.id).toBe(defaultVariants[key]);
    }
    const extras = Object.values(optionalVariants).flatMap((group) => Object.keys(group));
    expect(extras).toHaveLength(12);
  });

  it('isolates instances and only notifies affected slots', () => {
    const first = createScreenRegistry();
    const second = createScreenRegistry();
    first.install(defaultPreset);
    second.install(defaultPreset);
    const choiceChanged = vi.fn();
    const titleChanged = vi.fn();
    first.slot('choose').subscribe(choiceChanged);
    first.slot('title').subscribe(titleChanged);
    first.register('choose', 'cards', CardChoices);
    first.select('choose', 'cards');
    expect(choiceChanged).toHaveBeenCalledTimes(1);
    expect(titleChanged).not.toHaveBeenCalled();
    expect(second.slot('choose').getSnapshot()?.component).toBe(ChooseScreen);
  });

  it('rejects duplicates, including partial duplicate presets, and ignores stale disposal', () => {
    const registry = createScreenRegistry();
    const remove = registry.register('choose', 'default', CardChoices);
    expect(() => registry.install(minimalPreset)).toThrow('duplicate');
    expect(registry.slot('textbox').getSnapshot()).toBeUndefined();
    const undo = registry.register('choose', 'default', ChooseScreen, { replace: true });
    remove();
    expect(registry.slot('choose').getSnapshot()?.component).toBe(ChooseScreen);
    undo();
    expect(registry.slot('choose').getSnapshot()).toBeUndefined();
  });

  it('prefers project, then template, then default', () => {
    const registry = createScreenRegistry();
    registry.install(defaultPreset);
    registry.install(optionalVariants);
    registry.register('choose', 'cards', CardChoices);
    registry.select('choose', 'sleek-dark', 'template');
    registry.select('choose', 'cards');
    const current = registry.slot('choose').getSnapshot;
    expect(current()?.id).toBe('cards');
    registry.select('choose', 'missing');
    expect(current()?.id).toBe('sleek-dark');
    registry.select('choose', undefined, 'template');
    expect(current()?.id).toBe('default');
  });

  it('invalidates unfinished loads on explicit selection', async () => {
    const registry = createScreenRegistry();
    registry.install(defaultPreset);
    const load = registry.load('choose', 'late', async () => ({ component: CardChoices }));
    registry.select('choose', 'default');
    expect(await load).toBe(false);
    expect(registry.slot('choose').getSnapshot()?.component).toBe(ChooseScreen);
  });

  it('retries a failed first download when there is no default', async () => {
    const registry = createScreenRegistry();
    const loader = vi
      .fn()
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValueOnce({ component: CardChoices });
    await expect(registry.load('choose', 'remote', loader)).rejects.toThrow('offline');
    expect(await registry.slot('choose').retry()).toBe(true);
    expect(registry.slot('choose').getSnapshot()?.component).toBe(CardChoices);
  });
});
