export type GameVariables = Record<
  string,
  string | boolean | number | (string | boolean | number)[]
>;

export interface SceneEntry {
  sceneName: string;
  sceneUrl: string;
  continueLine: number;
  locals?: GameVariables;
  writeReturnTo?: string;
}

function emptyScene<Sentence, Asset>() {
  return {
    sceneName: '',
    sceneUrl: '',
    sentenceList: [] as Sentence[],
    assetsList: [] as Asset[],
    subSceneList: [] as string[],
  };
}

// Keep the existing frame layout while the host still owns the parser and commands.
export class SceneManager<Sentence, Asset> {
  readonly settledScenes = new Set<string>();
  readonly settledAssets = new Set<string>();
  readonly sceneData = {
    currentSentenceId: 0,
    sceneStack: [] as SceneEntry[],
    currentScene: emptyScene<Sentence, Asset>(),
    currentLocals: {} as GameVariables,
  };
  lockSceneWrite = false;
  sceneWritePromise: Promise<void> | null = null;

  resetScene() {
    this.sceneData.currentSentenceId = 0;
    this.sceneData.sceneStack = [];
    this.sceneData.currentScene = emptyScene<Sentence, Asset>();
    this.sceneData.currentLocals = {};
    this.sceneWritePromise = null;
    this.settledScenes.clear();
    this.settledAssets.clear();
  }

  pushFrame(locals: GameVariables, writeReturnTo?: string) {
    const data = this.sceneData;
    data.sceneStack.push({
      sceneName: data.currentScene.sceneName,
      sceneUrl: data.currentScene.sceneUrl,
      continueLine: data.currentSentenceId,
      locals: data.currentLocals,
      writeReturnTo,
    });
    data.currentLocals = locals;
  }

  popFrame(): SceneEntry | undefined {
    const entry = this.sceneData.sceneStack.pop();
    if (entry) {
      this.sceneData.currentLocals = entry.locals ?? {};
    }
    return entry;
  }
}
