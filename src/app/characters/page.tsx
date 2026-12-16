"use client";

import React, { useState } from "react";
import Link from "next/link";

type PoseInfo = {
  key: "guide" | "think" | "happy" | "sad" | "eat" | "sleep" | "swim";
  label: string;
  sceneMemo: string;
};

type CharacterProfile = {
  id: "unaju" | "unadon";
  name: string;
  roleBadge: string;
  badgeStyle: string;
  avatarSrc: string;
  avatarAlt: string;
  catchphrase: string;
  summary: string;
  favoritePlace: string;
};

const POSES: PoseInfo[] = [
  {
    key: "guide",
    label: "案内する（guide）",
    sceneMemo: "基本の案内・通常時のポーズ枠",
  },
  {
    key: "think",
    label: "考える（think）",
    sceneMemo: "前例かAI相談かを選ぶ場面などのポーズ枠",
  },
  {
    key: "happy",
    label: "喜ぶ（happy）",
    sceneMemo: "学習完了・保存できたときなどのポーズ枠",
  },
  {
    key: "sad",
    label: "悲しい・困る（sad）",
    sceneMemo: "トラブル・エラー時などのポーズ枠",
  },
  {
    key: "eat",
    label: "食べる（eat）",
    sceneMemo: "接客の場面などのポーズ枠",
  },
  {
    key: "sleep",
    label: "寝る（sleep）",
    sceneMemo: "手が空いた時などのポーズ枠",
  },
  {
    key: "swim",
    label: "泳ぐ（swim）",
    sceneMemo: "読み込み中・AI相談中などのポーズ枠",
  },
];

const CHARACTERS: Record<"unaju" | "unadon", CharacterProfile> = {
  unaju: {
    id: "unaju",
    name: "うなジュウ",
    roleBadge: "前例モード担当",
    badgeStyle: "text-[#8A4618] bg-[#FFE8CC] border-[#E7B57C]",
    avatarSrc: "/characters/unaju-guide.png",
    avatarAlt: "うなジュウ プロフィール画像",
    catchphrase: "ぼくがみんなをサポートするよ！",
    summary:
      "とにかく「自由（マイペース）」。風の向くまま、気の向くままにふわふわ移動。嫌なことは扇子をパタパタあおいで吹き飛ばしちゃう。どこにでもスルッと入り込むよ！うなどんが「美味しいどん！」と夢中で食べていると、うなジュウが横からスルッと一口もらっていくよ。",
    favoritePlace:
      "美味しい匂いのする店舗の裏手や、お弁当を食べている人の足元（おねだり待ち）。",
  },
  unadon: {
    id: "unadon",
    name: "うなどん",
    roleBadge: "学習モード担当",
    badgeStyle: "text-[#6E5A27] bg-[#F7F3E6] border-[#C9B482]",
    avatarSrc: "/characters/unadon-guide.png",
    avatarAlt: "うなどん プロフィール画像",
    catchphrase: "おらと一緒に学習するどん〜",
    summary:
      "どっしり構えていて、実はちょっとお世話焼き。だけど食べ物のことになると我を忘れる食いしん坊。重みがあるので基本歩くのがゆっくり。お腹が空くと動けなくなることも…。うなジュウが疲れると、うなどんの頭や背中にくるっと巻きついてタクシー代わりにするよ。うなどんは「重いどん！」といいつつ運んであげる。",
    favoritePlace: "日当たりのいい屋根の上や、風通しのいい軒先。",
  },
};

const SOFT_ROUND_FONT_STYLE: React.CSSProperties = {
  fontFamily:
    '"Zen Maru Gothic", "Hiragino Maru Gothic ProN", "Rounded Mplus 1c", "BIZ UDPGothic", sans-serif',
};

export default function CharactersPage() {
  const [selectedChar, setSelectedChar] = useState<"unaju" | "unadon">(
    "unaju"
  );

  const unaju = CHARACTERS.unaju;
  const unadon = CHARACTERS.unadon;
  const activeCharacter = CHARACTERS[selectedChar];

  return (
    <div
      style={SOFT_ROUND_FONT_STYLE}
      className="min-h-screen bg-[#FFFDF9] text-[#4A3728] flex flex-col"
    >
      {/* ヘッダー */}
      <header className="bg-[#FFF9EE]/95 border-b-2 border-[#EAD8BE] px-4 py-3 sticky top-0 z-20 shadow-xs">
        <div className="max-w-5xl mx-auto grid grid-cols-3 items-center gap-2">
          <div className="flex justify-start">
            <Link
              href="/"
              className="text-base font-extrabold text-[#6E4B2A] bg-[#F7E8D0] hover:bg-[#EFE0C4] border-2 border-[#DEC49E] px-4 py-2.5 rounded-2xl transition truncate"
            >
              ← 現場画面へ戻る
            </Link>
          </div>

          <div className="text-center px-1">
            <h1 className="font-extrabold text-lg sm:text-2xl text-[#4A3728] truncate">
              キャラクター紹介
            </h1>
          </div>

          <div className="flex justify-end">
            <span className="text-xs sm:text-sm font-extrabold text-[#8A4618] bg-[#FFE8CC] border-2 border-[#E7B57C] px-3 py-2 rounded-2xl whitespace-nowrap">
              2人のなかま紹介
            </span>
          </div>
        </div>
      </header>

      {/* メイン */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-6 py-6 space-y-8">
        {/* キャラクター2人のプロフィール枠 */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {[unaju, unadon].map((char) => {
            const isSelected = selectedChar === char.id;
            return (
              <div
                key={char.id}
                onClick={() => setSelectedChar(char.id)}
                className={`cursor-pointer rounded-3xl p-6 border-[3px] transition shadow-xs flex flex-col justify-between gap-4 ${
                  isSelected
                    ? "bg-[#FFF8EB] border-[#E37A29]"
                    : "bg-white border-[#E6CEAC] hover:border-[#D99B52]"
                }`}
              >
                <div className="flex items-center gap-4">
                  <div className="w-24 h-24 rounded-3xl bg-white border-[3px] border-[#EAB64D] flex items-center justify-center p-1.5 shrink-0 overflow-hidden">
                    <img
                      src={char.avatarSrc}
                      alt={char.avatarAlt}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="min-w-0">
                    <span
                      className={`inline-block text-xs font-extrabold border px-3 py-0.5 rounded-full mb-1 ${char.badgeStyle}`}
                    >
                      {char.roleBadge}
                    </span>
                    <h2 className="text-2xl font-extrabold text-[#4A3728]">
                      {char.name}
                    </h2>
                    <p className="text-sm font-extrabold text-[#B55414] mt-0.5 leading-snug">
                      「{char.catchphrase}」
                    </p>
                  </div>
                </div>

                <div className="bg-white rounded-2xl p-4 border-2 border-[#F0DCBC] text-sm font-bold text-[#5C412B] leading-relaxed space-y-3">
                  <p>{char.summary}</p>
                  <div className="pt-2 border-t border-dashed border-[#EBD6B7] text-xs sm:text-sm text-[#6E4B2A]">
                    <span className="font-extrabold text-[#8A4618]">
                      お気に入りの場所：
                    </span>
                    {char.favoritePlace}
                  </div>
                </div>
              </div>
            );
          })}
        </section>

        {/* ポーズ一覧ギャラリー */}
        <section className="bg-[#FFF9EE] rounded-3xl p-6 border-2 border-[#EAD8BE] space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#4A3728]">
                ポーズ一覧（{activeCharacter.name}）
              </h2>
              <p className="text-sm font-bold text-[#8B6B4F]">
                「{activeCharacter.catchphrase}」— 表情や動きのバリエーション枠
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedChar("unaju")}
                className={`text-sm font-extrabold px-4 py-2 rounded-2xl border-2 transition ${
                  selectedChar === "unaju"
                    ? "bg-[#E07A28] text-white border-[#B35710]"
                    : "bg-white text-[#5C412B] border-[#DEC39B] hover:bg-[#FFF3E0]"
                }`}
              >
                うなジュウを表示
              </button>
              <button
                type="button"
                onClick={() => setSelectedChar("unadon")}
                className={`text-sm font-extrabold px-4 py-2 rounded-2xl border-2 transition ${
                  selectedChar === "unadon"
                    ? "bg-[#E07A28] text-white border-[#B35710]"
                    : "bg-white text-[#5C412B] border-[#DEC39B] hover:bg-[#FFF3E0]"
                }`}
              >
                うなどんを表示
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {POSES.map((pose) => (
              <div
                key={pose.key}
                className="bg-white rounded-3xl p-5 border-2 border-[#E6CEAC] flex flex-col items-center text-center gap-3 shadow-xs"
              >
                <div className="w-28 h-28 rounded-3xl bg-white border-[3px] border-[#EAB64D] flex items-center justify-center p-2 overflow-hidden">
                  <img
                    src={`/characters/${selectedChar}-${pose.key}.png`}
                    alt={`${activeCharacter.name} - ${pose.label}`}
                    className="w-full h-full object-contain"
                  />
                </div>
                <div>
                  <div className="text-base font-extrabold text-[#4A3728]">
                    {pose.label}
                  </div>
                  <div className="text-xs font-bold text-[#8B6B4F] mt-1">
                    {pose.sceneMemo}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}