// シンプルなイベントバス（モジュール間の疎結合用）
export class EventBus {
  constructor() { this.map = new Map(); }
  on(ev, fn) { if (!this.map.has(ev)) this.map.set(ev, new Set()); this.map.get(ev).add(fn); return () => this.off(ev, fn); }
  off(ev, fn) { this.map.get(ev)?.delete(fn); }
  emit(ev, ...args) { this.map.get(ev)?.forEach((fn) => { try { fn(...args); } catch (e) { console.error(e); } }); }
}
export const bus = new EventBus();
