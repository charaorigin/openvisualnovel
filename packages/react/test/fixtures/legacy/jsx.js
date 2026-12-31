const { jsx } = globalThis.__OPENVN_UI_SDK__.jsxRuntime;

export default function JsxChoices({ options, onSelect }) {
  return jsx('section', {
    children: options.map((item) =>
      jsx(
        'button',
        {
          type: 'button',
          disabled: item.disabled,
          onClick: () => onSelect(item.id),
          children: 'JSX · ' + item.text,
        },
        item.id,
      ),
    ),
  });
}
