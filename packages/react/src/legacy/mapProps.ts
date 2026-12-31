import type {
  ChoiceProps,
  DialogProps,
  SaveProps,
  TextboxProps,
  TitleProps,
} from '../registry/contracts.js';
import type { SaveSummary } from '../session.js';

function silent() {
  // Sound playback belongs to the host.
}

export const legacyDefaults = {
  visible: true,
  t: (key: string) => key,
  playSe: {
    enter: silent,
    click: silent,
    switch: silent,
    pageChange: silent,
    dialogOpen: silent,
  },
};

export function mapChoiceProps({ model, actions }: ChoiceProps) {
  const requestId = model.requestId;
  return {
    ...legacyDefaults,
    fontFamily: 'inherit',
    options: model.options.map((option) => ({ ...option })),
    onSelect(id: string) {
      return actions.choose(requestId, id);
    },
  };
}

export function mapTitleProps({ model, actions }: TitleProps) {
  return {
    ...legacyDefaults,
    backgroundUrl: '',
    canContinue: model.canContinue,
    enableContinue: true,
    enableExtra: model.panels.includes('extra'),
    hasAppreciationItems: model.panels.includes('extra'),
    onStart: actions.start,
    onContinue: actions.resume,
    onOpenLoad: () => actions.open('load'),
    onOpenOptions: () => actions.open('options'),
    onOpenExtra: () => actions.open('extra'),
    onExit: silent,
  };
}

export function mapTextboxProps({ model }: TextboxProps) {
  return {
    ...legacyDefaults,
    isHasName: Boolean(model.speaker),
    showName: model.speaker,
    dialogSegments: [...model.segments],
    currentDialogKey: JSON.stringify(model.segments),
    isRead: model.isRead,
    miniAvatarUrl: '',
    fontFamily: 'inherit',
    fontSizePercent: 100,
    lineHeight: 1.5,
    lineLimit: 0,
    textDelayMs: model.textDelay,
    textDurationMs: model.textDelay,
    textboxOpacity: 1,
    isDialogNotend: false,
    settledSignal: model.performing ? 0 : 1,
  };
}

export function mapDialogProps({ model, actions }: DialogProps) {
  return {
    ...legacyDefaults,
    ...model,
    onConfirm: actions.confirm,
    onCancel: actions.cancel,
  };
}

function legacySummary(item: SaveSummary) {
  return {
    ...item,
    index: item.slot + 1,
    nowStageState: { showName: '', showText: item.text },
  };
}

export function mapSaveProps(
  { model, actions }: SaveProps,
  convert: (summary: SaveSummary) => unknown = legacySummary,
) {
  const savesByIndex: Record<number, unknown> = {};
  for (const summary of model.summaries) {
    savesByIndex[summary.slot + 1] = convert(summary);
  }
  return {
    ...legacyDefaults,
    slPage: model.page,
    savesByIndex,
    onSelectPage: actions.selectPage,
    onLoadRange: silent,
    onSlotAction: (index: number) => actions.selectSlot(index - 1),
  };
}
