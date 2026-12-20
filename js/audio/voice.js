// ============================================================
//  VoiceManager: ElevenLabs で生成したボイスを後から結合する受け口
//  ファイル規約: assets/voices/<charId>/<key>.mp3
//  存在リスト:   assets/voices/manifest.json
//     { "<charId>": { "name": "...", "voice_id": "...", "files": ["start","win",...] } }
//  （tools/generate_komahime_voices.py が自動生成・更新）
//  ファイルが無いセリフは字幕のみ表示（無音）
// ============================================================
import { DATA } from '../core/data.js';
import { audio } from './audio.js';

class VoiceManager {
  constructor() { this.current = null; }

  has(charId, key) {
    const isEn = window.I18n && window.I18n.lang === 'en';
    if (isEn && DATA.voiceManifestEn && DATA.voiceManifestEn[charId]?.files?.includes(key)) {
      return true;
    }
    const m = DATA.voiceManifest[charId];
    return !!(m && m.files && m.files.includes(key));
  }
  url(charId, key) {
    const isEn = window.I18n && window.I18n.lang === 'en';
    if (isEn && DATA.voiceManifestEn && DATA.voiceManifestEn[charId]?.files?.includes(key)) {
      return `assets/voices_en/${charId}/${key}.mp3`;
    }
    return `assets/voices/${charId}/${key}.mp3`;
  }

  stop() { if (this.current) { this.current.pause(); this.current = null; audio.duck(false); } }

  // 再生。戻り値: 再生終了で resolve する Promise（ファイルなしは即 resolve）
  play(charId, key) {
    this.stop();
    if (!charId || !key || !this.has(charId, key)) return Promise.resolve(false);
    audio.init();
    const a = new Audio(this.url(charId, key));
    a.volume = Math.min(1, audio.vol.voice * audio.vol.master);
    this.current = a;
    audio.duck(true);
    return new Promise((res) => {
      const done = () => { if (this.current === a) { this.current = null; audio.duck(false); } res(true); };
      a.onended = done; a.onerror = done;
      a.play().catch(done);
    });
  }

  // キャラの定型セリフ（characters.json の lines キー）
  line(charId, key) {
    const ch = DATA.charMap[charId];
    const text = ch?.lines?.[key] || '';
    return { text, promise: this.play(charId, key) };
  }
}

export const voice = new VoiceManager();
