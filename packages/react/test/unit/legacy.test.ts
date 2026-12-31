import { it, expect, vi } from 'vitest';
import { createScreenRegistry } from '@charaorigin/openvn-react';
import {
  checkTemplateCompatibility,
  createLegacySdk,
  installGlobalUiSdk,
  loadLegacyScreen,
  mapChoiceProps,
  mapSaveProps,
} from '@charaorigin/openvn-react/legacy';

it.each([
  [{ 'openvn-version': '1.0.0' }, true],
  [{ uiApiVersion: '1.0' }, true],
  [{ uiApiVersion: '1.0.0' }, true],
  [{ 'openvn-version': '1.0.0', uiApiVersion: '2' }, false],
  [{ 'openvn-version': '5.0.0' }, false],
  [{ 'openvn-version': '99.0.0', uiApiVersion: 1 }, true],
  [{ uiMode: 'legacy', uiApiVersion: 1 }, false],
  [{}, false],
])('checks UI protocol independently of product version %j', (template, compatible) => {
  expect(checkTemplateCompatibility({ uiMode: 'custom', ...template }).compatible).toBe(
    compatible,
  );
});

it('does not execute an unsupported plugin', async () => {
  const module = vi.fn();
  const result = await loadLegacyScreen(
    createScreenRegistry(),
    {
      screens: { choose: 'custom' },
      uiApiVersion: '99',
    },
    'choose',
    { module, mapProps: mapChoiceProps },
  );
  expect(result).toBe(false);
  expect(module).not.toHaveBeenCalled();
});

it('only the legacy adapter converts save summaries to one-based entries', () => {
  const selectSlot = vi.fn();
  const summary = { slot: 0, sceneId: 'a', text: 'hello', previewImage: '', saveTime: '' };
  const legacy = mapSaveProps({
    model: { mode: 'load', summaries: [summary], page: 1, pageSize: 10, busy: false },
    actions: { selectSlot, selectPage: vi.fn() },
  });
  expect(legacy.savesByIndex[1]).toMatchObject({
    index: 1,
    nowStageState: { showText: 'hello' },
  });
  legacy.onSlotAction(1);
  expect(selectSlot).toHaveBeenCalledWith(0);
});

it('installs the OpenVN SDK only on demand and reuses it across screens', () => {
  const factory = vi.fn(createLegacySdk);
  try {
    const sdk = installGlobalUiSdk(factory);
    expect(Reflect.get(globalThis, '__OPENVN_UI_SDK__')).toBe(sdk);
    expect(installGlobalUiSdk(factory)).toBe(sdk);
    expect(installGlobalUiSdk(createLegacySdk())).toBe(sdk);
    expect(factory).toHaveBeenCalledTimes(1);
    expect(sdk.useScreenParts('choose', [], '').rootProps['data-openvn-screen']).toBe('choose');
  } finally {
    Reflect.deleteProperty(globalThis, '__OPENVN_UI_SDK__');
  }
});
