// タイトル画面
import { h, btn, modal } from '../ui/dom.js';
import { portraitImg, DATA } from '../core/data.js';
import { store } from '../core/storage.js';
import { audio } from '../audio/audio.js';
import { playStory } from '../ui/storyPlayer.js';
import { sparkleRain } from '../ui/cutscene.js';
import { I18n } from '../core/i18n.js';

export class TitleScreen {
  constructor(app) { this.app = app; this.stageMode = 'backdrop'; }
  render() {
    const st = this.app.stage;
    st.setPlayerColor(0);
    st.setTheme({ top: '#1b1240', bottom: '#ff8fc4', circle: '#ffd6f0', rim: '#ff9ad5' });
    st.setView('standard');
    st.clearHighlights(); st.setCheck(-1); st.setLastMove(-1, -1);
    audio.playBgm('title');
    const el = h('div', { class: 'screen title-screen' },
      h('div', { class: 'title-chars' },
        h('div', { class: 'tc left' }, portraitImg('koharu', 'smile', 'tc-img')),
        h('div', { class: 'tc right' }, portraitImg('tiara', 'default', 'tc-img')),
      ),
      h('div', { class: 'title-logo' },
        h('div', { class: 'title-star' }, '✦'),
        h('h1', { class: 'title-jp' }, h('span', { class: 't1' }, '駒姫'), h('span', { class: 't2' }, 'ステラ')),
        h('div', { class: 'title-en' }, 'KOMAHIME  STELLA'),
        h('div', { class: 'title-sub' }, I18n.t('title_sub')),
      ),
      h('div', { class: 'title-tap' }, I18n.t('title_tap')),
      h('div', { class: 'title-foot' },
        h('span', {}, 'v1.0.0'),
        btn(I18n.t('title_credits'), (e) => { e.stopPropagation(); this.app.show('credits', { back: 'title' }); }, 'ghost small'),
      ),
    );
    el.addEventListener('click', () => this.start(), { once: true });
    return el;
  }
  async start() {
    audio.unlock(); audio.playBgm('title'); audio.play('sparkle'); sparkleRain(30);
    const d = store.data;
    if (!d.story.seenPrologue) {
      await askName();
      await playStory(DATA.story.prologue);
      d.story.seenPrologue = true; store.save();
    }
    this.app.show('home');
  }
}

export function askName() {
  return new Promise((resolve) => {
    const defaultName = I18n.t('ask_name_default');
    const input = h('input', { class: 'name-input', maxlength: 10, value: store.data.player.name || defaultName, placeholder: defaultName });
    const m = modal(h('div', { class: 'col gap center' },
      h('p', {}, I18n.t('ask_name_prompt')),
      input,
      btn(I18n.t('btn_confirm'), () => { store.data.player.name = input.value.trim() || defaultName; store.save(); m.close(); resolve(); }, 'primary'),
    ), { title: I18n.t('ask_name_title'), closable: false });
    setTimeout(() => input.focus(), 300);
  });
}
