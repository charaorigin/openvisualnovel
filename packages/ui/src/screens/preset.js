import { createChoices } from './choose.js';
import { createTextbox } from './textbox.js';
import {
  createTitle,
  createMenuPanel,
  createBottomControlPanel,
  createGlobalDialog,
} from './navigation.js';
import { createSaveSlots } from './saveSlots.js';
import { createOptions } from './options.js';
import { createBacklog, createExtra, createFlowchart } from './collections.js';

export {
  createTitle,
  createChoices,
  createTextbox,
  createMenuPanel,
  createBottomControlPanel,
  createGlobalDialog,
  createSaveSlots,
  createOptions,
  createBacklog,
  createExtra,
  createFlowchart,
};

export const defaultPreset = {
  title: { default: createTitle },
  textbox: { default: createTextbox },
  choose: { default: createChoices },
  menuPanel: { default: createMenuPanel },
  bottomControlPanel: { default: createBottomControlPanel },
  globalDialog: { default: createGlobalDialog },
  save: { 'grid-2x5': createSaveSlots },
  load: { 'grid-2x5': createSaveSlots },
  options: { 'tabbed-classic': createOptions },
  backlog: { default: createBacklog },
  flowchart: { default: createFlowchart },
  extra: { 'gallery-classic': createExtra },
};

// Variants share behavior. Their layouts are selected by data-variant.
export const optionalVariants = {
  title: { classic: createTitle, 'editorial-right': createTitle },
  textbox: { bare: createTextbox, black: createTextbox, classic: createTextbox },
  choose: { 'sleek-dark': createChoices },
  save: { 'list-vertical': createSaveSlots, 'split-preview': createSaveSlots },
  load: { 'list-vertical': createSaveSlots, 'split-preview': createSaveSlots },
  options: { 'single-scroll': createOptions },
  extra: { 'split-tabs': createExtra },
};
