// ストーリー章選択
import { h, btn } from '../ui/dom.js';
import { DATA, portraitImg, BG_FALLBACK } from '../core/data.js';
import { store } from '../core/storage.js';
import { audio } from '../audio/audio.js';
import { playStory } from '../ui/storyPlayer.js';
import { LEVELS } from '../ai/adaptive.js';

import { I18n } from '../core/i18n.js';

export class StoryMenuScreen {
  constructor(app) { this.app = app; }
  render() {
    audio.playBgm('story');
    const d = store.data;
    const chapters = DATA.story.chapters;
    const list = h('div', { class: 'chapter-list' });
    const isEn = I18n.lang === 'en';
    chapters.forEach((c, i) => {
      const unlocked = i === 0 || d.story.cleared.includes(chapters[i - 1].id);
      const cleared = d.story.cleared.includes(c.id);
      const ch = DATA.charMap[c.opponent];
      const lv = this.app.levelFor(c.level);
      const chName = I18n.charName(c.opponent);
      const chTitle = I18n.charTitle(c.opponent);
      const title = I18n.chapterTitle(c.id, c.title);
      const lvLabel = `Lv.${lv.level} ${I18n.levelName(lv.level)}${lv.auto ? (isEn ? ' (Auto Difficulty)' : '（おまかせ調整）') : ''}`;
      list.appendChild(h('div', { class: `chapter${unlocked ? '' : ' locked'}${cleared ? ' cleared' : ''}`, style: { '--c1': ch.color, '--c2': ch.color2, background: BG_FALLBACK[c.bg] } },
        h('div', { class: 'chapter-portrait' }, unlocked ? portraitImg(c.opponent, 'battle', 'cp-img') : h('div', { class: 'cp-lock' }, '🔒')),
        h('div', { class: 'chapter-info' },
          h('div', { class: 'chapter-title' }, title),
          h('div', { class: 'chapter-opp' }, unlocked ? (isEn ? `VS ${chName} (${chTitle})` : `VS ${chName}（${chTitle}）`) : (isEn ? '???' : '？？？')),
          h('div', { class: 'chapter-lv' }, unlocked ? lvLabel : ''),
          cleared ? h('div', { class: 'chapter-badge' }, I18n.t('story_clear')) : null,
        ),
        unlocked ? btn(cleared ? I18n.t('story_retry') : I18n.t('story_play'), () => this.play(c), 'primary') : null,
      ));
    });
    return h('div', { class: 'screen story-menu' },
      h('div', { class: 'screen-head' }, btn(I18n.t('btn_back'), () => this.app.show('home'), 'ghost', 'back'), h('h2', {}, I18n.t('story_title')), h('div', { class: 'row gap' },
        btn(I18n.t('story_btn_prologue'), () => playStory(DATA.story.prologue).then(() => audio.playBgm('story')), 'ghost small'),
        d.story.endingSeen ? btn(I18n.t('story_btn_ending'), () => playStory(DATA.story.ending, { bgm: 'ending' }).then(() => audio.playBgm('story')), 'ghost small') : null,
      )),
      list,
    );
  }
  async play(c) {
    await playStory({ id: `${c.id}_pre`, bg: c.bg, lines: c.pre });
    const lv = this.app.levelFor(c.level);
    this.app.startMatch({ mode: 'story', opponent: c.opponent, level: lv.level, auto: lv.auto, chapter: c, playerColor: 0 });
  }
}
