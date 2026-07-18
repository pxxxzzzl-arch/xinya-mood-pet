import { useState, type FormEvent } from "react";
import { PET_STYLES, type PetStyle } from "../types";

interface OnboardingProps {
  onComplete: (name: string, style: PetStyle) => void;
}

export function Onboarding({ onComplete }: OnboardingProps) {
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [isHatching, setIsHatching] = useState(false);
  const [petStyle, setPetStyle] = useState<PetStyle>("leaf");

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = name.trim();
    const length = Array.from(trimmed).length;
    if (length < 1 || length > 10) {
      setError("请输入 1～10 个字符的名字");
      return;
    }
    setError("");
    setIsHatching(true);
    const hatchDelay = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 420 : 1450;
    window.setTimeout(() => onComplete(trimmed, petStyle), hatchDelay);
  };

  return (
    <main className="onboarding">
      <div className="onboarding__decor onboarding__decor--left" aria-hidden="true">✿</div>
      <div className="onboarding__decor onboarding__decor--right" aria-hidden="true">✦</div>
      <section className={`welcome-card onboarding-style--${petStyle} ${isHatching ? "is-hatching" : ""}`}>
        <p className="eyebrow">一颗小小的心芽，正在等你</p>
        <div className="egg-scene" role="img" aria-label={isHatching ? "宠物蛋正在孵化" : "一颗等待孵化的宠物蛋"}>
          <span className="egg-glow" />
          <span className="egg-peek"><i /><b /></span>
          <span className="egg-shell"><i /><i /><i /><b className="egg-crack egg-crack--one" /><b className="egg-crack egg-crack--two" /></span>
          <span className="egg-shadow" />
          {isHatching && <span className="hatch-light">✦</span>}
        </div>
        <div className="welcome-copy">
          <h1>{isHatching ? "嘘，它听见你了…" : "它以后，要怎么称呼？"}</h1>
          <p>{isHatching ? "蛋壳里传来了轻轻的动静。" : "这个名字会陪它一起长大，也陪你度过每一种心情。"}</p>
        </div>
        <form onSubmit={handleSubmit} className="name-form" noValidate>
          <fieldset className="onboarding-style-picker" disabled={isHatching}>
            <legend>先选一位合眼缘的小伙伴</legend>
            <div role="radiogroup" aria-label="宠物外观">
              {PET_STYLES.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={petStyle === option.id}
                  className={`pet-style-option pet-style-option--${option.id} ${petStyle === option.id ? "is-selected" : ""}`}
                  onClick={() => setPetStyle(option.id)}
                >
                  <span className="style-preview" aria-hidden="true"><i /><b /><em /></span>
                  <strong>{option.name}</strong>
                  <small>{option.description}</small>
                </button>
              ))}
            </div>
          </fieldset>
          <label htmlFor="pet-name">宠物名字</label>
          <div className="input-wrap">
            <input
              id="pet-name"
              value={name}
              onChange={(event) => {
                setName(Array.from(event.target.value).slice(0, 10).join(""));
                if (error) setError("");
              }}
              placeholder="例如：芽芽"
              disabled={isHatching}
              autoFocus
              aria-describedby="name-hint name-error"
            />
            <span aria-hidden="true">{Array.from(name.trim()).length}/10</span>
          </div>
          <p id="name-hint" className="field-hint">不用特别完美，叫起来亲切就好</p>
          <p id="name-error" className="field-error" role="alert">{error}</p>
          <button className="primary-button" type="submit" disabled={isHatching}>
            {isHatching ? "正在孵化" : "开始陪伴"}
            <span aria-hidden="true">→</span>
          </button>
        </form>
      </section>
      <p className="privacy-note"><span aria-hidden="true">⌂</span> 你写下的心情，只留在这台设备里</p>
    </main>
  );
}
