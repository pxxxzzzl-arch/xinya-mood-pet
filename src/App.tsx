import { useMemo, useState } from "react";
import { CalendarView } from "./components/CalendarView";
import { MoodModal } from "./components/MoodModal";
import { Onboarding } from "./components/Onboarding";
import { Pet } from "./components/Pet";
import { calculateStreak, getCompanionDay, getLevel, getLevelProgress, toLocalDateKey } from "./lib/date";
import { upsertMoodRecord } from "./lib/records";
import { loadAppData, saveAppData } from "./lib/storage";
import { MOODS, MOOD_RESPONSES, PET_STYLES, type AppData, type Mood, type PetStyle } from "./types";

type View = "home" | "records";

const randomResponse = (mood: Mood) => {
  const options = MOOD_RESPONSES[mood];
  return options[Math.floor(Math.random() * options.length)];
};

export default function App() {
  const [data, setData] = useState<AppData | null>(() => loadAppData());
  const [view, setView] = useState<View>("home");
  const [showMoodModal, setShowMoodModal] = useState(false);
  const [dialogue, setDialogue] = useState(() => {
    const record = data?.records.find((item) => item.date === toLocalDateKey());
    return record
      ? MOOD_RESPONSES[record.mood][0]
      : "你来啦。今天不用表现得很好，做你自己就可以。";
  });
  const [xpBurst, setXpBurst] = useState(false);
  const [savedBurst, setSavedBurst] = useState(false);
  const [levelUp, setLevelUp] = useState(false);
  const [reactionToken, setReactionToken] = useState(0);
  const [storageWarning, setStorageWarning] = useState(false);
  const [showStylePicker, setShowStylePicker] = useState(false);

  const todayKey = toLocalDateKey();
  const todayRecord = data?.records.find((record) => record.date === todayKey);
  const level = getLevel(data?.pet.xp ?? 0);
  const progress = getLevelProgress(data?.pet.xp ?? 0);
  const streak = calculateStreak(data?.records ?? []);

  const todayMeta = useMemo(
    () => MOODS.find((item) => item.id === todayRecord?.mood),
    [todayRecord],
  );

  const persist = (nextData: AppData) => {
    setData(nextData);
    setStorageWarning(!saveAppData(nextData));
  };

  const handleOnboarding = (name: string, style: PetStyle) => {
    const nextData: AppData = {
      pet: { name, xp: 0, createdAt: new Date().toISOString(), style },
      records: [],
    };
    persist(nextData);
    setDialogue(`你好呀，我是 ${name}。以后每一种心情，都可以放心交给我。`);
  };

  const handleStyleChange = (style: PetStyle) => {
    if (!data || data.pet.style === style) {
      setShowStylePicker(false);
      return;
    }
    const selected = PET_STYLES.find((option) => option.id === style);
    persist({ ...data, pet: { ...data.pet, style } });
    setDialogue(`${selected?.name ?? "新模样"}也很适合我。谢谢你陪我挑选喜欢的样子。`);
    setShowStylePicker(false);
  };

  const handleMoodSubmit = (mood: Mood, note: string) => {
    if (!data) return;
    const result = upsertMoodRecord(data, todayKey, mood, note);

    persist(result.data);
    setDialogue(randomResponse(mood));
    setReactionToken((token) => token + 1);
    setShowMoodModal(false);

    if (result.isFirstToday) {
      setXpBurst(true);
      window.setTimeout(() => setXpBurst(false), 1500);
      if (result.didLevelUp) {
        setLevelUp(true);
        window.setTimeout(() => setLevelUp(false), 2800);
      }
    } else {
      setSavedBurst(true);
      window.setTimeout(() => setSavedBurst(false), 1500);
    }
  };

  if (!data) return <Onboarding onComplete={handleOnboarding} />;
  if (view === "records") return <CalendarView data={data} onBack={() => setView("home")} />;

  return (
    <main className="home-page app-shell">
      <header className="main-header">
        <a className="brand" href="#top" aria-label="心芽首页">
          <span className="brand__mark" aria-hidden="true"><i /><b /></span>
          <span><b>心芽</b><small>和心情一起生长</small></span>
        </a>
        <button className="records-button" type="button" onClick={() => setView("records")}>
          <span aria-hidden="true">▦</span> 我的记录
        </button>
      </header>

      {storageWarning && (
        <div className="storage-warning" role="status">记录暂时无法保存到此设备，请检查浏览器的存储设置。</div>
      )}

      <section className="home-grid" id="top">
        <div className={`pet-card pet-card--${data.pet.style}`}>
          <div className="room-sun" aria-hidden="true"><i /></div>
          <div className="room-shelf" aria-hidden="true"><i /><i /><b /></div>
          <div className="pet-card-toolbar">
            <div className="day-chip"><span /> 陪伴第 {getCompanionDay(data.pet.createdAt)} 天</div>
            <div className="appearance-control">
              <button
                className="appearance-button"
                type="button"
                aria-expanded={showStylePicker}
                aria-controls="appearance-picker"
                onClick={() => setShowStylePicker((visible) => !visible)}
              >
                <span className={`appearance-dot appearance-dot--${data.pet.style}`} aria-hidden="true" />
                换个样子
              </button>
              {showStylePicker && (
                <div className="appearance-popover" id="appearance-picker">
                  <p>今天想穿哪一种颜色？</p>
                  <div role="group" aria-label="更换宠物外观">
                    {PET_STYLES.map((option) => (
                      <button
                        key={option.id}
                        className={`appearance-option appearance-option--${option.id}`}
                        type="button"
                        aria-pressed={data.pet.style === option.id}
                        onClick={() => handleStyleChange(option.id)}
                      >
                        <span aria-hidden="true"><i /></span>
                        <b>{option.name}</b>
                      </button>
                    ))}
                  </div>
                  <small>只是换件喜欢的衣裳，成长和记录都不会改变。</small>
                </div>
              )}
            </div>
          </div>
          <div className="pet-area">
            <span className="leaf-doodle leaf-doodle--left" aria-hidden="true">⌁</span>
            <span className="leaf-doodle leaf-doodle--right" aria-hidden="true">⌁</span>
            <Pet
              key={reactionToken}
              level={level}
              name={data.pet.name}
              appearance={data.pet.style}
              mood={todayRecord?.mood ?? "calm"}
              celebrating={xpBurst || levelUp}
              reacting={reactionToken > 0}
            />
            {xpBurst && <div className="xp-burst" aria-live="polite">+10 XP <span>✦</span></div>}
            {savedBurst && <div className="save-burst" aria-live="polite">这一刻，收好啦 <span>♡</span></div>}
          </div>
          <div className="pet-identity">
            <p>{level >= 5 ? "心花守护者" : level >= 3 ? "绿芽精灵" : "小芽团"}</p>
            <h1>{data.pet.name}</h1>
            <span className="level-badge">{level} 级</span>
            {todayMeta && <span className={`pet-feeling-tag pet-feeling-tag--${todayMeta.id}`}>{todayMeta.emoji} 今天{todayMeta.label}</span>}
          </div>
          <div className="progress-block">
            <div className="progress-label">
              <span>今天也在一点点长大</span>
              <b>{data.pet.xp} XP{progress.needed ? ` · 还差 ${progress.needed - progress.current}` : " · 花开正好"}</b>
            </div>
            <div className="progress-track" role="progressbar" aria-label="成长进度" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress.percent)}>
              <span style={{ width: `${progress.percent}%` }}><i /></span>
            </div>
          </div>
        </div>

        <div className="home-content">
          <section className="greeting-section">
            <p className="date-line">{new Intl.DateTimeFormat("zh-CN", { month: "long", day: "numeric", weekday: "long" }).format(new Date())}</p>
            <h2>{new Date().getHours() < 11 ? "早上好" : new Date().getHours() < 18 ? "你回来啦" : "晚上好"}<span>，先在这里歇一会儿</span></h2>
            <div className={`speech-card ${reactionToken > 0 ? "has-new-reply" : ""}`} key={`reply-${reactionToken}`}>
              <span className="quote-mark">“</span>
              <p>{dialogue}</p>
              <span className="speech-sign">— {data.pet.name}</span>
            </div>
          </section>

          <section className={`checkin-card ${todayRecord ? "is-complete" : ""}`}>
            <div className="checkin-status">
              <span className="checkin-icon">{todayMeta?.emoji ?? "♡"}</span>
              <div>
                <p>{todayRecord ? "今天的小纸条" : "留一点时间给自己"}</p>
                <h3>{todayRecord ? `今天的你，有一点${todayMeta?.label}` : "此刻的心里，是什么天气？"}</h3>
                <span>{todayRecord ? "想换一种说法也没关系，随时都可以改" : "没有标准答案，选最接近的那一种就好"}</span>
              </div>
            </div>
            <button className="primary-button checkin-button" type="button" onClick={() => setShowMoodModal(true)}>
              {todayRecord ? "再写写今天" : "告诉心芽"}<span aria-hidden="true">{todayRecord ? "↗" : "♡"}</span>
            </button>
          </section>

          <section className="streak-card">
            <div className="streak-number"><span aria-hidden="true">♨</span><b>{streak}</b><small>天</small></div>
            <div><h3>{streak > 0 ? "我们一起走了这些天" : "今天开始，也正正好"}</h3><p>{streak > 0 ? "不追求满勤，只记得你一次次回来。" : "中间停一停，也不会失去什么。"}</p></div>
            <span className="streak-flower" aria-hidden="true">❀</span>
          </section>

          <button className="record-entry" type="button" onClick={() => setView("records")}>
            <span className="record-entry__icon">▦</span>
            <span><b>翻翻这本心情小册</b><small>那些普通的日子，也都好好留着</small></span>
            <i aria-hidden="true">→</i>
          </button>
        </div>
      </section>

      <footer>不用每天都来 <span>·</span> 想起这里的时候，心芽都在</footer>

      {showMoodModal && (
        <MoodModal existing={todayRecord} onClose={() => setShowMoodModal(false)} onSubmit={handleMoodSubmit} />
      )}
      {levelUp && (
        <div className="level-up" role="status">
          <div className="level-up__sparkles">✦ <span>✿</span> ✦</div>
          <b>你的心芽长大了一点！</b>
          <p>它把和你一起度过的日子，长成了新的模样</p>
        </div>
      )}
    </main>
  );
}
