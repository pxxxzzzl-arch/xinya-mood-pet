export type Mood = "happy" | "calm" | "normal" | "sad" | "tired";
export type PetStyle = "leaf" | "berry" | "moon";

export interface PetData {
  name: string;
  xp: number;
  createdAt: string;
  style: PetStyle;
}

export interface MoodRecord {
  date: string;
  mood: Mood;
  note: string;
  createdAt: string;
  updatedAt: string;
}

export interface AppData {
  pet: PetData;
  records: MoodRecord[];
}

export interface MoodMeta {
  id: Mood;
  emoji: string;
  label: string;
  color: string;
}

export interface PetStyleMeta {
  id: PetStyle;
  name: string;
  description: string;
}

export const PET_STYLES: PetStyleMeta[] = [
  { id: "leaf", name: "青芽", description: "清新的森林绿" },
  { id: "berry", name: "莓芽", description: "软乎乎的莓果粉" },
  { id: "moon", name: "月芽", description: "安静的月光蓝" },
];

export const MOODS: MoodMeta[] = [
  { id: "happy", emoji: "😄", label: "开心", color: "#f6cf58" },
  { id: "calm", emoji: "🙂", label: "平静", color: "#8ec9a0" },
  { id: "normal", emoji: "😐", label: "一般", color: "#aeb4b2" },
  { id: "sad", emoji: "😔", label: "难过", color: "#83aed8" },
  { id: "tired", emoji: "😫", label: "疲惫", color: "#aa91c5" },
];

export const MOOD_RESPONSES: Record<Mood, string[]> = {
  happy: [
    "你的开心像一束小阳光，我也跟着暖起来啦。",
    "今天有亮晶晶的好心情，真想和你一起收藏起来。",
    "看到你开心，我的叶子都忍不住摇起来了。",
  ],
  calm: [
    "平静的一天也很珍贵，我们就这样安静地待一会儿吧。",
    "心里有一片柔软的绿地，今天可以慢慢走。",
    "不急不忙的感觉真好，我会在这里陪着你。",
  ],
  normal: [
    "普通的一天也有被记住的意义，谢谢你来看看我。",
    "没有特别好或不好，也完全没关系，我们一起待着吧。",
    "今天就轻轻地过，不需要每一天都闪闪发光。",
  ],
  sad: [
    "难过可以先放在我这里一点点，你不必马上好起来。",
    "我会安静地陪着你，今天已经很不容易了。",
    "想哭也没关系，情绪像雨一样，总会慢慢走过去。",
  ],
  tired: [
    "辛苦啦，今天不用再多做什么，歇一歇也很好。",
    "累的时候就靠近我一点，我们一起慢慢充电。",
    "你已经走了很远，休息不是偷懒，是在照顾自己。",
  ],
};
