import { Graphics, type Application } from 'pixi.js';

export function createWeather(app: Application) {
  let effect = '';
  let particles: Graphics | undefined;

  function draw() {
    if (!particles) {
      return;
    }
    const { width, height } = app.screen;
    const time = performance.now() / 1000;
    const rain = effect === 'rain';
    const color = effect === 'cherryBlossoms' ? 0xffccdd : 0xffffff;
    const count = effect === 'heavySnow' ? 440 : 160;
    particles.clear();
    particles.beginFill(color, 0.65);

    for (let index = 0; index < count; index++) {
      const speed = rain ? 950 : 60 + (index % 55);
      const drift = time * 42 + 22 * Math.sin(index + time);
      const x = (index * 173 + drift + width) % width;
      const y = (index * 97 + time * speed) % height;
      particles.drawEllipse(x, y, rain ? 1 : 3, rain ? 14 : 4);
    }
    particles.endFill();
  }

  function clear() {
    app.ticker.remove(draw);
    app.stop();
    particles?.destroy();
    particles = undefined;
    effect = '';
  }

  function set(name: string) {
    if (name === effect) {
      return;
    }
    clear();
    if (!name) {
      return;
    }
    effect = name;
    particles = new Graphics();
    particles.zIndex = 5;
    app.stage.addChild(particles);
    app.ticker.add(draw);
    app.start();
  }

  return { set, clear };
}
