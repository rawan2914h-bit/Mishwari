// طرق التنبيه: إشعار، صوت، اهتزاز، وتنبيه صوتي يقرأ الوقت (Voice Alert).
// كل طريقة تشتغل باستقلال، وإذا وحدة ما يدعمها الجهاز ما توقف الباقي.

/** طلب إذن الإشعارات. يرجع 'granted' | 'denied' | 'default' | 'unsupported' */
export async function requestNotificationPermission() {
  if (!('Notification' in window)) return 'unsupported';
  if (Notification.permission !== 'default') return Notification.permission;
  try { return await Notification.requestPermission(); } catch { return 'denied'; }
}

export function supportsVibration() {
  return typeof navigator !== 'undefined' && 'vibrate' in navigator; // غير مدعوم في سفاري آيفون
}

export function supportsVoice() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

function showNotification(title, body) {
  if (!('Notification' in window) || Notification.permission !== 'granted') return false;
  try { new Notification(title, { body, lang: 'ar', dir: 'rtl', tag: 'mishwari-alert' }); return true; } catch { return false; }
}

/** صوت تنبيه قصير بـ Web Audio (بدون ملفات صوت) */
function playChime() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return false;
    const ctx = new Ctx();
    [0, 0.25].forEach((delay, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = i === 0 ? 880 : 1175;
      gain.gain.setValueAtTime(0.0001, ctx.currentTime + delay);
      gain.gain.exponentialRampToValueAtTime(0.3, ctx.currentTime + delay + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + delay + 0.22);
      osc.connect(gain).connect(ctx.destination);
      osc.start(ctx.currentTime + delay);
      osc.stop(ctx.currentTime + delay + 0.25);
    });
    setTimeout(() => ctx.close(), 800);
    return true;
  } catch { return false; }
}

function vibrate() {
  if (!supportsVibration()) return false;
  try { return navigator.vibrate([250, 120, 250]); } catch { return false; }
}

// ===== صوت ElevenLabs =====
// مقاطع صوتية مسجلة مسبقًا بصوت عربي من ElevenLabs (في public/voice/).
// ما نستدعي ElevenLabs من التطبيق مباشرة عشان ما ينكشف مفتاح الـ API في المتصفح.
// إذا ما فيه مقطع يناسب الرسالة، أو المقطع ما اشتغل، نرجع لصوت الجهاز (speechSynthesis).
export const VOICE_CLIPS = {
  sample: '/voice/sample.mp3',
  leave_now: '/voice/leave_now.mp3',
  bus_5: '/voice/bus_5.mp3',
  bus_10: '/voice/bus_10.mp3',
  bus_15: '/voice/bus_15.mp3',
};

let currentClip = null;
/** يشغل مقطع ElevenLabs، ولو فشل يقرأ النص البديل بصوت الجهاز */
export function playVoiceClip(key, fallbackText) {
  const src = VOICE_CLIPS[key];
  if (!src || typeof Audio === 'undefined') return speak(fallbackText);
  try {
    if (currentClip) { currentClip.pause(); currentClip = null; }
    if (supportsVoice()) window.speechSynthesis.cancel();
    const a = new Audio(src);
    currentClip = a;
    a.play().catch(() => speak(fallbackText));
    a.onerror = () => speak(fallbackText);
    return true;
  } catch { return speak(fallbackText); }
}

/** يختار المقطع المناسب لعدد الدقائق قبل وصول الباص */
export function clipForMinutes(mins, walkMinutes) {
  if (walkMinutes && mins <= walkMinutes + 1) return 'leave_now';
  if (mins >= 4 && mins <= 6) return 'bus_5';
  if (mins >= 9 && mins <= 11) return 'bus_10';
  if (mins >= 14 && mins <= 16) return 'bus_15';
  return null;
}

export function speak(text) {
  if (!supportsVoice()) return false;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'ar-SA';
    u.rate = 0.95;
    window.speechSynthesis.speak(u);
    return true;
  } catch { return false; }
}

/**
 * يطلق التنبيه بكل الطرق المختارة.
 * يرجع ما نجح منها (للسجل والتجربة).
 */
export function fireAlertEffects({ methods, title, body, spokenText, voiceClip }) {
  return {
    notification: methods.notification ? showNotification(title, body) : null,
    sound: methods.sound ? playChime() : null,
    vibration: methods.vibration ? vibrate() : null,
    voice: methods.voice ? playVoiceClip(voiceClip, spokenText ?? body) : null,
  };
}
