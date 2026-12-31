// Optional presenter for the save and load screens. The host owns storage,
// navigation and error policy. Only the latest page request can publish.
export function createSaveController({ mode, pageSize = 10, list, select, render }) {
  let page = 1;
  let summaries = [];
  let generation = 0;
  let busy = false;
  let destroyed = false;

  function publish(error) {
    const first = (page - 1) * pageSize;
    const visible = summaries.filter(({ slot }) => slot >= first && slot < first + pageSize);
    render({ mode, pageSize, page, summaries: visible, busy, error });
  }

  async function refresh(slot) {
    const request = ++generation;
    busy = true;
    publish();
    try {
      if (slot !== undefined) await select(slot);
      if (request !== generation) return;
      const items = await list(page, pageSize);
      if (request !== generation) return;
      summaries = items;
    } catch (error) {
      if (request !== generation) return;
      busy = false;
      publish(String(error));
      return;
    }
    busy = false;
    publish();
  }

  function selectPage(next) {
    if (destroyed || !Number.isSafeInteger(next) || next < 1) return;
    page = next;
    return refresh();
  }

  function selectSlot(slot) {
    if (destroyed || busy || !Number.isSafeInteger(slot) || slot < 0) return;
    if (Math.floor(slot / pageSize) + 1 !== page) return;
    if (mode === 'load' && !summaries.some((item) => item.slot === slot)) return;
    return refresh(slot);
  }

  return {
    selectPage,
    selectSlot,
    destroy() {
      destroyed = true;
      generation++;
    },
  };
}
