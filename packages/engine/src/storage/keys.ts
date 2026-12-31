export class SaveKeys {
  constructor(readonly gameKey: string) {
    if (!gameKey.trim()) {
      throw Error('Game_key is required');
    }
  }

  slot(index: number) {
    if (!Number.isSafeInteger(index) || index < 0) {
      throw Error('Invalid slot');
    }
    return this.gameKey + '-saves' + index;
  }

  index(key: string) {
    const prefix = this.gameKey + '-saves';
    if (!key.startsWith(prefix)) {
      return null;
    }
    const suffix = key.slice(prefix.length);
    if (!/^(0|[1-9]\d*)$/.test(suffix)) {
      return null;
    }
    const index = Number(suffix);
    return Number.isSafeInteger(index) ? index : null;
  }

  get quick() {
    return this.gameKey + '-saves-fast';
  }

  get progress() {
    return this.gameKey + '-flowchart';
  }

  node(id: string) {
    return this.progress + '-' + id;
  }
}
