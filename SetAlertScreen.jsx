// ضبط التنبيه (Figma: 05 Set Alert + 05b Error) — راما.
// اكتشاف الأخطاء (روان): ما فيه طريقة تنبيه، أو الإشعارات مقفلة ← رسالة تتكيف + بديل.
import { useState } from 'react';
import AppBar from '../shared/AppBar';
import Toggle from '../shared/Toggle';
import AdaptiveMessage from '../rawan/AdaptiveMessage';
import TripRow from '../rawan/TripRow';
import { useTaskTracker } from '../rawan/useFrictionTracker';
import { arrivalTime, formatTime, minutesText } from '../shared/tripUtils';
import { requestNotificationPermission, supportsVibration, supportsVoice } from './alertEffects';
import { ALERT_OPTIONS, DEFAULT_METHODS, useAlerts } from './alerts';
import { useSettings } from './settings';
import { BellIcon, SoundIcon, VibrateIcon, VoiceIcon } from '../shared/Icons';

const MIN = 60 * 1000;

export default function SetAlertScreen({ trip, stop, editing, now = Date.now(), banner, onBack, onConfirmed }) {
  const { createAlert } = useAlerts();
  const tracker = useTaskTracker('alert_setup', { hesitationMs: null });
  const arrival = arrivalTime(trip).getTime();
  const minsLeft = Math.floor((arrival - now) / MIN);
  const { settings } = useSettings();
  const walk = settings.walkMinutes ?? 7;
  // خيار "وقت خروجي" = وقت مشيها للمحطة، فيوصلها التنبيه بالضبط وقت ما لازم تطلع
  const options = [...new Set([walk, ...ALERT_OPTIONS])].sort((a, b) => a - b);
  const firstValid = (walk < minsLeft ? walk : null) ?? ALERT_OPTIONS.find((m) => m < minsLeft) ?? ALERT_OPTIONS[0];
  const [minutesBefore, setMinutesBefore] = useState(editing?.minutesBefore ?? firstValid);
  const [methods, setMethods] = useState(editing?.methods ?? DEFAULT_METHODS);
  const [error, setError] = useState(null); // 'no_method' | 'blocked'

  const noMethod = !methods.notification && !methods.sound && !methods.vibration;
  const fireAt = new Date(arrival - minutesBefore * MIN);
  const setMethod = (key) => (val) => { setMethods((m) => ({ ...m, [key]: val })); setError(null); };

  function save(finalMethods) {
    const alert = createAlert({ trip, stop, minutesBefore, methods: finalMethods, replaceId: editing?.id });
    tracker.reportSuccess({ alertId: alert.id });
    onConfirmed(alert);
  }

  async function confirm() {
    if (noMethod) {
      tracker.reportError('alert_setup_failed', { reason: 'no_method' });
      setError('no_method');
      return;
    }
    if (methods.notification) {
      const permission = await requestNotificationPermission();
      if (permission !== 'granted') {
        tracker.reportError('alert_setup_failed', { reason: `notification_${permission}` });
        setError('blocked');
        return;
      }
    }
    save(methods);
  }

  return (
    <div className="rw-screen">
      <AppBar title="ضبط التنبيه" onBack={onBack} />
      <div className="rw-screen__body">
        {banner}
        <TripRow trip={trip} now={now} />

        <section className="rw-section" aria-labelledby="rw-when">
          <h2 id="rw-when">متى أنبّهك قبل وصول الباص؟</h2>
          <div className="rw-chips" role="radiogroup" aria-labelledby="rw-when" style={{ gridTemplateColumns: `repeat(${options.length}, 1fr)`, gap: 8 }}>
            {options.map((m) => {
              const tooLate = m >= minsLeft;
              const isWalk = m === walk;
              return (
                <button key={m} type="button" role="radio" aria-checked={minutesBefore === m} disabled={tooLate}
                  className={`rw-option${minutesBefore === m ? ' is-selected' : ''}${isWalk ? ' rw-option--walk' : ''}`} onClick={() => setMinutesBefore(m)}>
                  {isWalk && <span className="rw-option__tag">وقت خروجك</span>}
                  {minutesText(m)}
                </button>
              );
            })}
          </div>
          {options.some((m) => m >= minsLeft) && (
            <p className="rw-hint">بعض الخيارات مقفلة لأن الباص يوصل بعد {minutesText(Math.max(minsLeft, 1))} فقط</p>
          )}
        </section>

        <section className="rw-section" aria-labelledby="rw-how">
          <h2 id="rw-how">طريقة التنبيه</h2>
          <div className="rw-card rw-card--list">
            <Toggle id="m-notif" label="إشعار" checked={methods.notification} onChange={setMethod('notification')} />
            <Toggle id="m-sound" label="نغمة" checked={methods.sound} onChange={setMethod('sound')} />
            <Toggle id="m-vib" label="اهتزاز" checked={methods.vibration} onChange={setMethod('vibration')}
              hint={supportsVibration() ? undefined : 'جهازك أو متصفحك ما يدعم الاهتزاز (مثل سفاري آيفون)'} />
            <Toggle id="m-voice" label="تنبيه صوتي يقرأ الوقت" checked={methods.voice} onChange={setMethod('voice')}
              disabled={!supportsVoice()} hint={supportsVoice() ? undefined : 'المتصفح ما يدعم القراءة الصوتية'} />
          </div>
        </section>

        <NotificationPreview trip={trip} stop={stop} minutesBefore={minutesBefore} fireAt={fireAt} methods={methods} walk={walk} />

        {error === 'no_method' && (
          <div className="rw-error-box" role="alert">
            <span className="rw-error-box__icon" aria-hidden="true">!</span>
            <p>اختاري طريقة تنبيه وحدة على الأقل</p>
          </div>
        )}
        {error === 'blocked' && (
          <AdaptiveMessage
            level={Math.max(tracker.helpLevel, 1)}
            title={tracker.helpLevel >= 2 ? 'الإشعارات مقفلة في جهازك' : 'ما قدرنا نفعّل الإشعار'}
            hint="افتحي إعدادات المتصفح ← الموقع ← الإشعارات وفعّليها. أو كمّلي بتنبيه داخل التطبيق مع الصوت."
            actionLabel="كمّلي بتنبيه داخل التطبيق"
            onAction={() => save({ ...methods, notification: false, sound: true })}
          />
        )}
      </div>

      <div className="rw-screen__footer">
        <p className={`rw-footnote${noMethod ? ' rw-footnote--warn' : ''}`} aria-live="polite">
          {noMethod ? 'فعّلي إشعار أو صوت أو اهتزاز للمتابعة' : `سيصلك التنبيه الساعة ${formatTime(fireAt)}`}
        </p>
        <button type="button" className="rw-btn rw-btn--primary" onClick={confirm} aria-disabled={noMethod}>
          {editing ? 'حفظ التعديل' : 'تأكيد التنبيه'}
        </button>
      </div>
    </div>
  );
}

/** معاينة حية لشكل التنبيه قبل التأكيد (feedforward): الطالبة تشوف وش بيوصلها ومتى وبأي طريقة */
function NotificationPreview({ trip, stop, minutesBefore, fireAt, methods, walk }) {
  const leaveNow = minutesBefore <= walk;
  const items = [
    { key: 'notification', label: 'إشعار', Icon: BellIcon },
    { key: 'sound', label: 'نغمة', Icon: SoundIcon },
    { key: 'vibration', label: 'اهتزاز', Icon: VibrateIcon },
    { key: 'voice', label: 'صوت', Icon: VoiceIcon },
  ];
  return (
    <section className="rw-section" aria-labelledby="rw-preview">
      <h2 id="rw-preview">كذا بيوصلك التنبيه</h2>
      <div className="rw-notif-preview" key={`${minutesBefore}`}>
        <div className="rw-notif-preview__app" aria-hidden="true">م</div>
        <div className="rw-notif-preview__body">
          <p className="rw-notif-preview__meta"><b>مشواري</b> · {formatTime(fireAt)}</p>
          <p className="rw-notif-preview__title">
            {leaveNow ? '🏃‍♀️ اطلعي الحين' : `🚌 باصك بعد ${minutesText(minutesBefore)}`}
          </p>
          <p className="rw-notif-preview__text">
            باص {trip.route} يوصل {stop?.name ?? 'المحطة'} الساعة {formatTime(arrivalTime(trip))}
            {leaveNow ? ' · لو طلعتي الحين توصلين معه' : ` · اطلعي بعد ${minutesText(minutesBefore - walk)}`}
          </p>
        </div>
      </div>
      <ul className="rw-notif-methods" aria-label="طرق التنبيه المفعّلة">
        {items.map(({ key, label, Icon }) => (
          <li key={key} className={methods[key] ? 'is-on' : ''}>
            <Icon /> <span>{label}</span> <span className="rw-sr-only">{methods[key] ? 'مفعّل' : 'متوقف'}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
