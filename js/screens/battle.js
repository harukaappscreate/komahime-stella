// 対局画面（3Dステージ + HUD + Match）
import { h } from '../ui/dom.js';
import { BattleHUD } from '../ui/battleHud.js';
import { Match } from '../game/match.js';
import { voice } from '../audio/voice.js';

export class BattleScreen {
  constructor(app, params) { this.app = app; this.cfg = params.cfg; this.stageMode = 'play'; }
  render() {
    this.root = h('div', { class: 'screen battle-screen' });
    this.hud = new BattleHUD(this.root, this.app, { abort: () => this.app.show('home') });
    this.match = new Match(this.app, this.cfg, this.hud);
    return this.root;
  }
  afterRender() {
    this.match.start().catch((e) => console.error(e));
  }
  leave() {
    voice.stop();
    this.match?.dispose();
    const st = this.app.stage;
    st.clearHighlights(); st.setCheck(-1); st.setStar(-1); st.clearArrows();
    st.setView('standard');
  }
}
