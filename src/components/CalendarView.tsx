import { useMemo, useState } from "react";
import { buildCalendar, shiftCalendarMonth } from "../lib/calendar";
import { calculateStreak, toLocalDateKey } from "../lib/date";
import { MOODS, type AppData, type Mood, type MoodRecord } from "../types";

interface CalendarViewProps {
  data: AppData;
  onBack: () => void;
}

const WEEKDAYS = ["一", "二", "三", "四", "五", "六", "日"];

const dateLabel = (key: string) => {
  const [year, month, day] = key.split("-").map(Number);
  return new Intl.DateTimeFormat("zh-CN", { month: "long", day: "numeric", weekday: "long" }).format(new Date(year, month - 1, day));
};

export function CalendarView({ data, onBack }: CalendarViewProps) {
  const today = new Date();
  const [visibleMonth, setVisibleMonth] = useState({
    year: today.getFullYear(),
    month: today.getMonth(),
  });
  const [selected, setSelected] = useState<MoodRecord | null>(null);
  const { year, month } = visibleMonth;
  const monthPrefix = `${year}-${String(month + 1).padStart(2, "0")}`;
  const cells = useMemo(() => buildCalendar(year, month), [year, month]);
  const recordsByDate = useMemo(() => new Map(data.records.map((record) => [record.date, record])), [data.records]);
  const monthRecords = data.records.filter((record) => record.date.startsWith(monthPrefix));

  const commonMood = useMemo(() => {
    if (monthRecords.length === 0) return null;
    const counts = monthRecords.reduce<Record<Mood, number>>(
      (result, record) => ({ ...result, [record.mood]: result[record.mood] + 1 }),
      { happy: 0, calm: 0, normal: 0, sad: 0, tired: 0 },
    );
    return MOODS.reduce((best, item) => (counts[item.id] > counts[best.id] ? item : best), MOODS[0]);
  }, [monthRecords]);

  const moveMonth = (amount: number) => {
    setVisibleMonth(shiftCalendarMonth(year, month, amount));
    setSelected(null);
  };

  return (
    <main className="calendar-page app-shell">
      <header className="subpage-header">
        <button type="button" className="back-button" onClick={onBack}><span aria-hidden="true">←</span> 返回小屋</button>
        <div className="brand brand--small"><span className="brand__mark" aria-hidden="true"><i /><b /></span><span>心芽</span></div>
        <span className="header-spacer" />
      </header>

      <section className="calendar-hero">
        <div>
          <p className="eyebrow">心情小册</p>
          <h1>这些日子，都算数</h1>
          <p>开心的、疲惫的、没什么特别的——它们都属于你。</p>
        </div>
        <div className="mini-sprout" aria-hidden="true"><i /><b /></div>
      </section>

      <section className="calendar-stats" aria-label="本月记录概览">
        <article><span className="stat-icon stat-icon--yellow">☀</span><div><b>{monthRecords.length}<small> 天</small></b><p>这个月来过</p></div></article>
        <article><span className="stat-icon stat-icon--green">{commonMood?.emoji ?? "·"}</span><div><b>{commonMood?.label ?? "等你来写"}</b><p>最常出现</p></div></article>
        <article><span className="stat-icon stat-icon--pink">♨</span><div><b>{calculateStreak(data.records)}<small> 天</small></b><p>最近常见面</p></div></article>
      </section>

      <div className="calendar-layout">
        <section className="calendar-card">
          <div className="month-switcher">
            <button className="icon-button" type="button" onClick={() => moveMonth(-1)} aria-label="上个月">‹</button>
            <h2>{year} 年 {month + 1} 月</h2>
            <button className="icon-button" type="button" onClick={() => moveMonth(1)} aria-label="下个月">›</button>
          </div>
          <div className="calendar-grid calendar-grid--weekdays">
            {WEEKDAYS.map((day) => <span key={day}>{day}</span>)}
          </div>
          <div className="calendar-grid calendar-grid--days">
            {cells.map((day, index) => {
              if (!day) return <span className="calendar-empty" key={`empty-${index}`} />;
              const key = `${monthPrefix}-${String(day).padStart(2, "0")}`;
              const record = recordsByDate.get(key);
              const meta = record ? MOODS.find((item) => item.id === record.mood) : null;
              return (
                <button
                  type="button"
                  key={key}
                  className={`${record ? `has-record mood-day--${record.mood}` : ""} ${key === toLocalDateKey() ? "is-today" : ""} ${selected?.date === key ? "is-active" : ""}`}
                  onClick={() => record && setSelected(record)}
                  disabled={!record}
                  aria-label={`${month + 1}月${day}日${meta ? `，${meta.label}` : "，无记录"}`}
                >
                  <span>{day}</span>
                  {meta && <b>{meta.emoji}</b>}
                </button>
              );
            })}
          </div>
          <div className="mood-legend">
            {MOODS.map((mood) => <span key={mood.id}><i style={{ background: mood.color }} />{mood.label}</span>)}
          </div>
        </section>

        <aside className={`record-detail ${selected ? "has-detail" : ""}`} aria-live="polite">
          {selected ? (
            <>
              <button className="icon-button detail-close" type="button" onClick={() => setSelected(null)} aria-label="关闭详情">×</button>
              <p className="eyebrow">翻到这一天</p>
              <p className="detail-date">{dateLabel(selected.date)}</p>
              <div className={`detail-mood detail-mood--${selected.mood}`}>
                <span>{MOODS.find((item) => item.id === selected.mood)?.emoji}</span>
                <div><small>那天的心情</small><b>{MOODS.find((item) => item.id === selected.mood)?.label}</b></div>
              </div>
              <div className="detail-note">
                <span aria-hidden="true">“</span>
                <p>{selected.note || "这一天没有留下文字，但心情已经被好好收下了。"}</p>
              </div>
            </>
          ) : (
            <div className="detail-placeholder">
              <span>❀</span>
              <h3>有颜色的日子，都可以翻开</h3>
              <p>点一点日历，看看那天的你留下了什么。</p>
            </div>
          )}
        </aside>
      </div>
    </main>
  );
}
