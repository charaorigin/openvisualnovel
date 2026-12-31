export default function BrokenScreen() {
  throw new Error('External screen render failure');
}
export const defaultCssText = '.ovn button { color: red; }';
