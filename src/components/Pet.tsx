import type { CSSProperties, PointerEvent as ReactPointerEvent } from "react";
import { getPetStage } from "../lib/date";
import type { Mood, PetStyle } from "../types";

interface PetProps {
  level: number;
  name: string;
  mood?: Mood;
  appearance?: PetStyle;
  celebrating?: boolean;
  reacting?: boolean;
}

const MOOD_LABELS: Record<Mood, string> = {
  happy: "开心地笑着",
  calm: "安静地陪着你",
  normal: "自在地待着",
  sad: "有一点难过",
  tired: "困困地眯着眼",
};

const HOVER_MESSAGES: Record<Mood, string> = {
  happy: "摸摸我的叶子！",
  calm: "嘿，我在呢",
  normal: "靠近一点吧",
  sad: "陪你待一会儿",
  tired: "一起歇一歇",
};

const STYLE_LABELS: Record<PetStyle, string> = {
  leaf: "青芽外观",
  berry: "莓芽外观",
  moon: "月芽外观",
};

export function Pet({ level, name, mood = "calm", appearance = "leaf", celebrating = false, reacting = false }: PetProps) {
  const stage = getPetStage(level);
  const style = { "--pet-scale": stage === "baby" ? 0.86 : stage === "grown" ? 1 : 1.1 } as CSSProperties;
  const stageLabel = stage === "baby" ? "幼年" : stage === "grown" ? "成长" : "最终";

  const resetPointerPose = (element: HTMLDivElement) => {
    delete element.dataset.direction;
    element.style.removeProperty("--eye-x");
    element.style.removeProperty("--eye-y");
    element.style.removeProperty("--face-x");
    element.style.removeProperty("--face-y");
    element.style.removeProperty("--body-tilt");
    element.style.removeProperty("--sprout-look");
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "touch") return;
    const element = event.currentTarget;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      resetPointerPose(element);
      element.dataset.direction = "center";
      return;
    }

    const bounds = element.getBoundingClientRect();
    const x = Math.max(-1, Math.min(1, (event.clientX - bounds.left - bounds.width / 2) / (bounds.width / 2)));
    const y = Math.max(-1, Math.min(1, (event.clientY - bounds.top - bounds.height / 2) / (bounds.height / 2)));
    const distance = Math.hypot(x, y);
    let direction = "center";
    if (distance > 0.28) {
      if (Math.abs(x) > Math.abs(y) * 1.05) direction = x < 0 ? "left" : "right";
      else direction = y < 0 ? "up" : "down";
    }

    element.dataset.direction = direction;
    element.style.setProperty("--eye-x", `${(x * 3.8).toFixed(2)}px`);
    element.style.setProperty("--eye-y", `${(y * 2.6).toFixed(2)}px`);
    element.style.setProperty("--face-x", `${(x * 1.8).toFixed(2)}px`);
    element.style.setProperty("--face-y", `${(y * 1.2).toFixed(2)}px`);
    element.style.setProperty("--body-tilt", `${(x * 2.2).toFixed(2)}deg`);
    element.style.setProperty("--sprout-look", `${(x * 4).toFixed(2)}deg`);
  };

  return (
    <div
      className={`pet-scene pet-scene--${stage} pet-style--${appearance} pet-mood--${mood} ${celebrating ? "is-celebrating" : ""} ${reacting ? "is-reacting" : ""}`}
      style={style}
      role="img"
      tabIndex={0}
      onPointerEnter={handlePointerMove}
      onPointerMove={handlePointerMove}
      onPointerLeave={(event) => resetPointerPose(event.currentTarget)}
      aria-label={`${name}，${STYLE_LABELS[appearance]}，${stageLabel}形态，${MOOD_LABELS[mood]}。移动鼠标或聚焦它，可以收到一声招呼。`}
    >
      <div className="pet-aura" aria-hidden="true" />
      <div className="pet-hover-note" aria-hidden="true"><span>♡</span>{HOVER_MESSAGES[mood]}</div>
      <div className="pet-spark pet-spark--one" aria-hidden="true">✦</div>
      <div className="pet-spark pet-spark--two" aria-hidden="true">·</div>
      <div className="pet-spark pet-spark--three" aria-hidden="true">✦</div>
      <div className="pet-shadow" />
      <div className="pet-character">
        <span className="pet-tail"><i /></span>
        <div className="pet-sprout" aria-hidden="true">
          <span className="pet-stem" />
          <span className="pet-leaf pet-leaf--left" />
          <span className="pet-leaf pet-leaf--right" />
          {stage === "final" && (
            <span className="pet-flower">
              <i /><i /><i /><i /><b />
            </span>
          )}
        </div>
        <div className="pet-body">
          <span className="pet-ear pet-ear--left" />
          <span className="pet-ear pet-ear--right" />
          <span className="pet-arm pet-arm--left" />
          <span className="pet-arm pet-arm--right" />
          <div className="pet-face">
            <span className="pet-brow pet-brow--left" />
            <span className="pet-brow pet-brow--right" />
            <span className="pet-eye pet-eye--left" />
            <span className="pet-eye pet-eye--right" />
            <span className="pet-cheek pet-cheek--left" />
            <span className="pet-cheek pet-cheek--right" />
            <span className="pet-mouth" />
            <span className="pet-tear" />
            <span className="pet-sleep" aria-hidden="true">z</span>
          </div>
          <span className="pet-belly"><i /></span>
          {stage === "baby" && <span className="pet-seed-shell"><i /><i /></span>}
          <span className="pet-foot pet-foot--left" />
          <span className="pet-foot pet-foot--right" />
        </div>
      </div>
    </div>
  );
}
