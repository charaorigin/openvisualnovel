import { act } from 'react';
import { expect, it, vi } from 'vitest';
import {
  createScreenRegistry,
  GameProvider,
  GameScreens,
  LanguageSelector,
} from '@charaorigin/openvn-react';
import { defaultPreset } from '@charaorigin/openvn-react/screens';
import { mockSession } from '../fixtures/host/mock.js';
import { render } from './render.js';

async function change(select: HTMLButtonElement, code: string) {
  await act(async () => select.click());
  const option = select.parentElement!.querySelector<HTMLElement>(
    '[role="option"][lang="' + code + '"]',
  )!;
  await act(async () => option.click());
}

it('renders only the supplied language options without a provider', async () => {
  const languages = [
    { code: 'fr', label: 'Français' },
    { code: 'ja', label: '日本語' },
  ];
  const onChange = vi.fn();
  const { container } = await render(
    <LanguageSelector language="ja" label="言語" languages={languages} onChange={onChange} />,
  );
  const select = container.querySelector<HTMLButtonElement>('[role="combobox"]')!;
  expect(select.textContent).toBe('日本語');
  expect(container.querySelector('select')).toBeNull();
  expect(
    Array.from(container.querySelectorAll('[role="option"]'), (item) => item.textContent),
  ).toEqual(['Français', '日本語']);
  await change(select, 'fr');
  expect(onChange).toHaveBeenCalledWith('fr');
});

it('tracks engine language changes in GameScreens and updates the provider labels', async () => {
  const host = mockSession();
  const engine = {
    ...host,
    languages: [
      { code: 'zh-CN', label: '中文' },
      { code: 'en', label: 'English' },
    ],
    async setLanguage(language: string) {
      host.publish({ ...host.getSnapshot(), language });
    },
  };
  await engine.boot();
  const registry = createScreenRegistry();
  registry.install(defaultPreset);
  const { container, unmount } = await render(
    <GameProvider engine={engine} registry={registry}>
      <GameScreens />
    </GameProvider>,
  );
  const select = container.querySelector<HTMLButtonElement>('[role="combobox"]')!;
  expect(container.textContent).toContain('开始游戏');
  await change(select, 'en');
  expect(select.getAttribute('aria-label')).toBe('Language');
  expect(container.querySelector('.ovn')?.getAttribute('lang')).toBe('en');
  expect(container.textContent).toContain('Start');
  await act(async () => engine.setLanguage('zh-CN'));
  expect(select.textContent).toBe('中文');
  await act(async () => engine.start());
  expect(container.querySelector<HTMLButtonElement>('[role="combobox"]')).toBeNull();
  unmount();
  expect(engine.size()).toBe(0);
});
