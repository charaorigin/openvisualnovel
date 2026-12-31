// Engine settles a skip itself and calls the returned cancel function.
// Standalone hosts may use finish() to skip and notify their own listener.
export function animateLayer(node, frames, duration, complete, cleanup) {
  const animation = node.animate(frames, { duration, easing: 'ease-out' });
  let settled = false;

  function settle(notify) {
    if (settled) return;
    settled = true;
    animation.onfinish = null;
    animation.oncancel = null;
    animation.cancel();
    cleanup();
    if (notify) complete();
  }

  const finish = () => settle(true);
  const cancel = () => settle(false);
  animation.onfinish = finish;
  animation.oncancel = cancel;
  return { finish, cancel };
}
