// بطاقة "الباص القادم" في الصفحة الرئيسية (Figma: 01 Home › Next Bus Card).
// تحسين بعد ملاحظة الدكتورة: البطاقة صارت تجاوب على سؤال الطالبة الحقيقي "متى أطلع من البيت؟"
// مو بس "متى يوصل الباص؟". نحسب وقت الخروج = وقت وصول الباص − وقت مشيها للمحطة،
// ونعرضه بعدّاد تنازلي حي ودائرة تقدّم، مع ثلاث حالات: عندك وقت / اطلعي الحين / ما تلحقين.
import { useEffect, useState } from 'react';
import CrowdIndicator from './CrowdIndicator';
import { DelayChip } from './TripStatus';
import { useSettings } from '../rama/settings';
import { BusSolidIcon, PinIcon, WalkIcon } from '../shared/Icons';
import { ar, arrivalTime, CROWDING, formatTime, getTripStatus, minutesText } from '../shared/tripUtils';

const MIN = 60 * 1000;
const RING_WINDOW_SEC = 30 * 60; // الدائرة تمثل آخر ٣٠ دقيقة قبل وقت الخروج
const LEAVE_NOW_GRACE_SEC = 2 * 60; // لو تأخرت أقل من دقيقتين، تقدر تلحق إذا مشت بسرعة

/** ساعة حية كل ثانية عشان العدّاد يتحرك قدام الطالبة */
function useTicker(ms = 1000) {
  const [t, setT] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setT(Date.now()), ms);
    return () => clearInterval(id);
  }, [ms]);
  return t;
}

/** حالة الخروج: ready (عندك وقت) / now (اطلعي الحين) / missed (ما تلحقين مشي) */
export function getLeaveState(trip, walkMinutes, now) {
  const leaveAt = new Date(arrivalTime(trip).getTime() - walkMinutes * MIN);
  const secs = Math.round((leaveAt - now) / 1000);
  if (secs > 0) return { type: 'ready', leaveAt, secs };
  if (secs > -LEAVE_NOW_GRACE_SEC) return { type: 'now', leaveAt, secs };
  return { type: 'missed', leaveAt, secs };
}

const mmss = (secs) => `${ar(Math.floor(secs / 60))}:${ar(String(secs % 60).padStart(2, '0'))}`;

function LeaveRing({ state }) {
  const r = 44;
  const c = 2 * Math.PI * r;
  const frac = state.type === 'ready' ? Math.min(1, state.secs / RING_WINDOW_SEC) : state.type === 'now' ? 1 : 0;
  let big;
  let small;
  if (state.type === 'ready' && state.secs < 10 * 60) { big = mmss(state.secs); small = 'دقيقة:ثانية'; }
  else if (state.type === 'ready') { big = ar(Math.ceil(state.secs / 60)); small = 'دقيقة'; }
  else if (state.type === 'now') { big = 'الحين'; small = ''; }
  else { big = '—'; small = ''; }
  return (
    <div className={`rw-ring rw-ring--${state.type}`} aria-hidden="true">
      <svg viewBox="0 0 104 104" width="104" height="104">
        <circle cx="52" cy="52" r={r} className="rw-ring__track" />
        <circle cx="52" cy="52" r={r} className="rw-ring__value"
          strokeDasharray={c} strokeDashoffset={c * (1 - frac)} transform="rotate(-90 52 52)" />
      </svg>
      <div className="rw-ring__label">
        <span className="rw-ring__big" key={big}>{big}</span>
        {small && <span className="rw-ring__small">{small}</span>}
      </div>
    </div>
  );
}

function WalkStepper({ value, onChange, onDone }) {
  const set = (v) => onChange(Math.min(30, Math.max(1, v)));
  return (
    <div className="rw-walk-stepper" role="group" aria-label="وقت مشيك من البيت للمحطة">
      <button type="button" className="rw-walk-stepper__btn" onClick={() => set(value - 1)} aria-label="أقل دقيقة">−</button>
      <output className="rw-walk-stepper__value" aria-live="polite">{minutesText(value)} مشي</output>
      <button type="button" className="rw-walk-stepper__btn" onClick={() => set(value + 1)} aria-label="دقيقة زيادة">+</button>
      <button type="button" className="rw-walk-stepper__done" onClick={onDone}>تم</button>
    </div>
  );
}

/** النصيحة السياقية تحت العدّاد */
function getTip(trip, alternative, state, following, walkMinutes) {
  if (!trip.expected) return { text: '📡 ما فيه بيانات مباشرة الحين، نحسب على الموعد المجدول', tone: 'warn' };
  if (trip.crowding === 'full' && alternative) {
    return { text: `🧍‍♀️ الباص ممتلئ · رحلة ${formatTime(arrivalTime(alternative))} أقل ازدحاماً`, tone: 'warn', action: true };
  }
  if (state.type === 'missed') {
    if (!following) return { text: '😕 ما فيه رحلة بعدها قريبة من هالمحطة', tone: 'warn' };
    const nextLeave = new Date(arrivalTime(following).getTime() - walkMinutes * MIN);
    return { text: `🔁 الباص الجاي ${formatTime(arrivalTime(following))} · اطلعي له الساعة ${formatTime(nextLeave)}`, tone: 'warn' };
  }
  if (state.type === 'now') return { text: '🏃‍♀️ اطلعي الحين، وبتوصلين المحطة مع وصول الباص' };
  if (trip.crowding === 'full') return { text: '🧍‍♀️ الباص ممتلئ · ما فيه رحلة أقل ازدحاماً قريبة', tone: 'warn' };
  if (state.secs > 10 * 60) return { text: '☕ لديك وقت، كمّلي اللي بيدك ونذكّرك' };
  return { text: '🎒 جهّزي أغراضك، باقي شوي وتطلعين' };
}

export default function NextBusCard({ trip, alternative, following, focus, onDetails, onAlert, onShowLessCrowded }) {
  const { settings, update } = useSettings();
  const [editingWalk, setEditingWalk] = useState(false);
  const now = useTicker(1000);

  if (!trip) {
    return (
      <section className="rw-nextbus rw-nextbus--empty" aria-label="الباص القادم">
        <p>لا توجد رحلات قادمة من هذي المحطة حاليًا</p>
      </section>
    );
  }

  const walk = settings.walkMinutes ?? 7;
  const state = getLeaveState(trip, walk, now);
  const tip = getTip(trip, alternative, state, following, walk);
  const hasLive = !!trip.expected;
  const arrival = arrivalTime(trip);

  const headline = state.type === 'ready' ? `اطلعي الساعة ${formatTime(state.leaveAt)}`
    : state.type === 'now' ? 'اطلعي الحين!' : 'ما تلحقين هالباص مشي';
  const spoken = `${headline}. ${state.type === 'ready' ? `باقي ${minutesText(Math.ceil(state.secs / 60))}. ` : ''}`
    + `الباص ${trip.route} ${trip.direction} يصل الساعة ${formatTime(arrival)}، ${getTripStatus(trip).spoken}، `
    + `الازدحام ${CROWDING[trip.crowding]?.label ?? 'غير معروف'}. محسوب على ${minutesText(walk)} مشي للمحطة.`;

  return (
    <section className={`rw-nextbus rw-nextbus--${state.type}${focus ? ' rw-nextbus--focus' : ''}`} aria-label="الباص القادم">
      <p className="rw-sr-only" aria-live="off">{spoken}</p>
      <div className="rw-nextbus__top" aria-hidden="true">
        <p className="rw-nextbus__title"><span className="rw-nextbus__busbadge"><BusSolidIcon size={20} /></span>الباص القادم · {trip.route} {trip.direction}</p>
        <DelayChip trip={trip} />
      </div>

      <div className="rw-nextbus__leave" aria-hidden="true">
        <LeaveRing state={state} />
        <div className="rw-nextbus__leave-text">
          {state.type === 'ready' ? (
            <p className="rw-nextbus__headline"><span className="rw-nextbus__label">⏰ اطلعي الساعة</span>
              <span className="rw-nextbus__leave-time">{formatTime(state.leaveAt)}</span></p>
          ) : (
            <p className="rw-nextbus__headline">{headline}</p>
          )}
          <p className="rw-nextbus__eta">الباص يوصل {formatTime(arrival)} · {hasLive ? 'متوقع' : 'مجدول'}</p>
          <p className="rw-nextbus__sched">المجدول {formatTime(trip.scheduled)}</p>
          <CrowdIndicator level={trip.crowding} />
        </div>
      </div>

      <BusTrack arrival={arrival} now={now} />

      {editingWalk ? (
        <WalkStepper value={walk} onChange={(v) => update({ walkMinutes: v })} onDone={() => setEditingWalk(false)} />
      ) : (
        <button type="button" className="rw-walk-chip" onClick={() => setEditingWalk(true)}
          aria-label={`محسوب على ${minutesText(walk)} مشي من البيت للمحطة. تعديل`}>
          <WalkIcon /> {minutesText(walk)} مشي للمحطة <span className="rw-walk-chip__edit">تعديل</span>
        </button>
      )}

      {tip.action ? (
        <button type="button" className="rw-nextbus__tip rw-nextbus__tip--warn rw-nextbus__tip--action" onClick={onShowLessCrowded}>
          {tip.text} <span className="rw-chevron" aria-hidden="true" />
        </button>
      ) : (
        <p className={`rw-nextbus__tip${tip.tone ? ` rw-nextbus__tip--${tip.tone}` : ''}`}>{tip.text}</p>
      )}

      <div className="rw-nextbus__actions">
        <button type="button" className="rw-btn rw-btn--on-dark" onClick={onAlert}>نبهيني وقت الخروج</button>
        <button type="button" className="rw-btn rw-btn--on-dark-outline" onClick={onDetails}>تفاصيل الرحلة</button>
      </div>
    </section>
  );
}

/** مسار الباص: خط من مكان الباص الحين لين محطتك، والباص يتحرك عليه كل ما قرب (آخر ٣٠ دقيقة) */
function BusTrack({ arrival, now }) {
  const mins = Math.max(0, Math.ceil((arrival - now) / 60000));
  const progress = Math.min(1, Math.max(0, 1 - mins / 30));
  const label = mins <= 0 ? 'وصل المحطة' : mins === 1 ? 'دقيقة وحدة ويوصل' : `يوصل محطتك بعد ${minutesText(mins)}`;
  return (
    <div className="rw-bustrack" aria-hidden="true">
      <div className="rw-bustrack__line">
        <span className="rw-bustrack__done" style={{ width: `${progress * 100}%` }} />
        <span className="rw-bustrack__bus" style={{ insetInlineStart: `${progress * 100}%` }}><BusSolidIcon size={30} /></span>
        <span className="rw-bustrack__pin"><PinIcon /></span>
      </div>
      <p className="rw-bustrack__label">{label}</p>
    </div>
  );
}
