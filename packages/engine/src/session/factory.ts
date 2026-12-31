import {
  createHostedEngine,
  type EngineOptions,
  type HostedEngine,
  type StageData,
} from './createEngine.js';
import { createStory, type StoryOptions, type Engine } from '../runtime/advance.js';

export function createEngine(options: StoryOptions): Engine;
export function createEngine<S extends StageData, T = unknown, A = unknown>(
  options: EngineOptions<S, T, A>,
): HostedEngine;
export function createEngine<S extends StageData, T, A>(
  options: StoryOptions | EngineOptions<S, T, A>,
) {
  return 'createRuntime' in options ? createHostedEngine(options) : createStory(options);
}
