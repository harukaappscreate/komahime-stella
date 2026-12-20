// 設定
import { h, btn, confirmDialog, toast, download } from '../ui/dom.js';
import { store } from '../core/storage.js';
import { audio } from '../audio/audio.js';
import { LEVELS } from '../ai/adaptive.js';
import { selectEl, checkEl, rangeEl } from '../ui/battleHud.js';
import { DATA } from '../core/data.js';
import { I18n } from '../core/i18n.js';

export class SettingsScreen {
  constructor(app) { this.app = app; }
  render() {
    audio.playBgm('home');
    const s = store.settings;
    const save = () => { store.save(); this.app.applySettings(); };
    const row = (label, ctrl, note = '') => h('label', { class: 'set-row' }, h('span', {}, label, note ? h('small', {}, note) : null), ctrl);
    const defaultName = I18n.t('ask_name_default');
    const name = h('input', {
      class: 'name-input',
      value: store.data.player.name,
      maxlength: 10,
      onChange: (e) => {
        store.data.player.name = e.target.value.trim() || defaultName;
        store.save();
      }
    });
    const voiceCount = Object.values(DATA.voiceManifest).reduce((n, c) => n + (c.files?.length || 0), 0);
    const imgCount = (DATA.manifest.images || []).length;
    return h('div', { class: 'screen settings-screen' },
      h('div', { class: 'screen-head' }, btn(I18n.t('btn_back'), () => this.app.show('home'), 'ghost', 'back'), h('h2', {}, I18n.t('set_title'))),
      h('div', { class: 'settings-body' },
        h('section', {}, h('h3', {}, I18n.t('set_sec_lang')),
          row(I18n.t('set_sec_lang'), selectEl(
            ['auto', I18n.t('set_lang_auto')],
            ['en', I18n.t('set_lang_en')],
            ['ja', I18n.t('set_lang_ja')],
            s.lang || 'auto',
            (v) => {
              I18n.setLanguage(v, store);
              toast(I18n.t('set_lang_changed'));
            }
          ))
        ),
        h('section', {}, h('h3', {}, I18n.t('set_sec_player')), row(I18n.t('set_player_name'), name)),
        h('section', {}, h('h3', {}, I18n.t('set_sec_sound')),
          row(I18n.t('set_vol_master'), rangeEl(s.master, (v) => { s.master = v; save(); })),
          row(I18n.t('set_vol_bgm'), rangeEl(s.bgm, (v) => { s.bgm = v; save(); })),
          row(I18n.t('set_vol_sfx'), rangeEl(s.sfx, (v) => { s.sfx = v; save(); audio.play('place'); })),
          row(I18n.t('set_vol_voice'), rangeEl(s.voice, (v) => { s.voice = v; save(); }), I18n.t('set_voice_count', { count: voiceCount })),
        ),
        h('section', {}, h('h3', {}, I18n.t('set_sec_display')),
          row(I18n.t('set_fx_level'), selectEl(['high', I18n.t('set_fx_high')], ['normal', I18n.t('set_fx_normal')], ['low', I18n.t('set_fx_low')], s.fx, (v) => { s.fx = v; save(); this.app.stage?.setFxLevel({ low: 0, normal: 1, high: 2 }[v]); })),
          row(I18n.t('set_cutins'), checkEl(s.cutins, (v) => { s.cutins = v; save(); })),
          row(I18n.t('set_quality'), selectEl(['auto', I18n.t('set_quality_auto')], ['high', I18n.t('set_quality_high')], ['mid', I18n.t('set_quality_mid')], ['low', I18n.t('set_quality_low')], s.quality, (v) => { s.quality = v; save(); this.app.rebuildStage(); }), I18n.t('set_quality_note')),
          row(I18n.t('set_show_coords'), checkEl(s.showCoords, (v) => { s.showCoords = v; save(); this.app.rebuildStage(); })),
          row(I18n.t('set_eval_bar'), checkEl(s.evalBar, (v) => { s.evalBar = v; save(); })),
          row(I18n.t('set_commentary'), checkEl(s.commentary, (v) => { s.commentary = v; save(); })),
          row(I18n.t('set_anim_speed'), selectEl(['0.7', I18n.t('set_speed_slow')], ['1', I18n.t('set_speed_normal')], ['1.6', I18n.t('set_speed_fast')], String(s.animSpeed), (v) => { s.animSpeed = +v; save(); })),
          row(I18n.t('set_text_speed'), selectEl(['0.6', I18n.t('set_speed_slow')], ['1', I18n.t('set_speed_normal')], ['2', I18n.t('set_speed_fast')], String(s.textSpeed), (v) => { s.textSpeed = +v; save(); })),
        ),
        h('section', {}, h('h3', {}, I18n.t('set_sec_ai')),
          row(I18n.t('set_ai_strength'), selectEl(['auto', I18n.t('set_ai_auto')], ['fixed', I18n.t('set_ai_fixed')], s.aiMode, (v) => { s.aiMode = v; save(); })),
          row(I18n.t('set_ai_fixed_lv'), selectEl(...LEVELS.slice(1).map((L) => [String(L.lv), `Lv.${L.lv} ${I18n.levelName(L.lv)}`]), String(s.aiLevel), (v) => { s.aiLevel = +v; save(); })),
          row(I18n.t('set_ai_side'), selectEl(['black', I18n.t('setup_side_black')], ['white', I18n.t('setup_side_white')], ['random', I18n.t('setup_side_random')], s.playerSide, (v) => { s.playerSide = v; save(); })),
          h('p', { class: 'note' }, I18n.t('set_rating_note', { rating: store.data.stats.rating })),
        ),
        h('section', {}, h('h3', {}, I18n.t('set_sec_data')),
          h('div', { class: 'row gap wrap' },
            btn(I18n.t('set_export_save'), () => download('komahime_save.json', store.exportJson(), 'application/json'), 'ghost'),
            h('label', { class: 'btn ghost' }, I18n.t('set_import_save'), h('input', { type: 'file', accept: '.json', style: { display: 'none' }, onChange: async (e) => {
              const f = e.target.files[0]; if (!f) return;
              try { store.importJson(await f.text()); toast(I18n.t('an_copied')); this.app.show('home'); } catch { toast('Import failed', 'warn'); }
            } })),
            btn(I18n.t('set_reset_save'), async () => { if (await confirmDialog(I18n.t('set_reset_confirm'), { ok: I18n.t('set_reset_ok'), danger: true })) { store.reset(); location.reload(); } }, 'danger'),
          ),
          h('p', { class: 'note' }, I18n.t('set_assets_note', { img: imgCount })),
        ),
      ),
    );
  }
}
