const sdk = globalThis.__OPENVN_UI_SDK__;
const { createElement } = sdk.react;

export const parts = [
  { id: 'item', name: '外部选项', selector: '.fixture-item', allowLayoutEdit: false },
];
export const defaultCssText = '.fixture-item { color: rgb(90, 21, 65); }';

export function Screen({ visible, options, onSelect }) {
  const { rootProps } = sdk.useScreenParts('choose', parts, defaultCssText);
  if (!visible) {
    return null;
  }
  return createElement(
    'div',
    rootProps,
    options.map((option) =>
      createElement(
        'button',
        {
          type: 'button',
          key: option.id,
          className: 'fixture-item',
          disabled: option.disabled,
          onClick: () => onSelect(option.id),
        },
        '外部组件 · ' + option.text,
      ),
    ),
  );
}
