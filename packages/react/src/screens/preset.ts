import type { Preset } from '../registry/contracts.js';
import { ChooseScreen, ChooseSleekDark } from './choose/CardChoices.js';
import {
  TextBoxScreen,
  TextBoxBare,
  TextBoxBlack,
  TextBoxClassic,
} from './textbox/TextBoxScreen.js';
import { TitleScreen, TitleClassic, TitleEditorialRight } from './title/TitleScreen.js';
import {
  BottomControlPanelScreen,
  GlobalDialogScreen,
  MenuPanelScreen,
} from './menu/Navigation.js';
import { OptionsSingleScroll, OptionsTabbedClassic } from './menu/Options.js';
import {
  BacklogScreen,
  FlowchartDefault,
  ExtraGalleryClassic,
  ExtraSplitTabs,
} from './menu/Collections.js';
import {
  SaveGrid2x5,
  SaveListVertical,
  SaveSplitPreview,
  LoadGrid2x5,
  LoadListVertical,
  LoadSplitPreview,
} from './menu/SaveSlots.js';

export const minimalPreset = {
  textbox: { default: TextBoxScreen },
  choose: { default: ChooseScreen },
} satisfies Preset;

export const defaultPreset = {
  ...minimalPreset,
  title: { default: TitleScreen },
  menuPanel: { default: MenuPanelScreen },
  bottomControlPanel: { default: BottomControlPanelScreen },
  globalDialog: { default: GlobalDialogScreen },
  save: { 'grid-2x5': SaveGrid2x5 },
  load: { 'grid-2x5': LoadGrid2x5 },
  options: { 'tabbed-classic': OptionsTabbedClassic },
  backlog: { default: BacklogScreen },
  flowchart: { default: FlowchartDefault },
  extra: { 'gallery-classic': ExtraGalleryClassic },
} satisfies Preset;

export const optionalVariants = {
  title: { classic: TitleClassic, 'editorial-right': TitleEditorialRight },
  textbox: { bare: TextBoxBare, black: TextBoxBlack, classic: TextBoxClassic },
  choose: { 'sleek-dark': ChooseSleekDark },
  save: { 'list-vertical': SaveListVertical, 'split-preview': SaveSplitPreview },
  load: { 'list-vertical': LoadListVertical, 'split-preview': LoadSplitPreview },
  options: { 'single-scroll': OptionsSingleScroll },
  extra: { 'split-tabs': ExtraSplitTabs },
} satisfies Preset;
