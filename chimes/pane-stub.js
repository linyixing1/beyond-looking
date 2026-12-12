// 空调试面板替身：打包版离线运行时不需要 tweakpane（面板默认隐藏）。
// 保留链式 API，避免触碰任何面板调用处。
class StubNode {
  constructor() {
    this.hidden = true;
    this.element = {
      classList: { add() {}, remove() {}, toggle() {} },
      setAttribute() {},
      appendChild() {},
      style: {}
    };
  }
  addFolder() { return new StubNode(); }
  addBinding() { return this; }
  addButton() { return this; }
  addMonitor() { return this; }
  addBlade() { return this; }
  on() { return this; }
  off() { return this; }
  refresh() {}
  dispose() {}
}

export class Pane extends StubNode {}
