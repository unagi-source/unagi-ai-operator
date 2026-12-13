"use client";

import React, { useState } from "react";
import Link from "next/link";

type PoseInfo = {
  key: "guide" | "think" | "happy" | "sad" | "eat" | "sleep" | "swim";
  label: string;
  sceneMemo: string;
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

const SOFT_ROUND_FONT_STYLE: React.CSSProperties = {
  fontFamily:
    '"Zen Maru Gothic", "Hiragino Maru Gothic ProN", "Rounded Mplus 1c", "BIZ UDPGothic", sans-serif',
};

export default function CharactersPage() {
  const [selectedChar, setSelectedChar] = useState<"unaju" | "unadon">(
    "unaju"
  );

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
              キャラクター紹介（枠）
            </h1>
          </div>

          <div className="flex justify-end">
            <span className="text-xs sm:text-sm font-extrabold text-[#8A4618] bg-[#FFE8CC] border-2 border-[#E7B57C] px-3 py-2 rounded-2xl whitespace-nowrap">
              差し替え用レイアウト
            </span>
          </div>
        </div>
      </header>

      {/* メイン */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-6 py-6 space-y-8">
        {/* キャラクター2人のプロフィール枠 */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* うなジュウ枠 */}
          <div
            onClick={() => setSelectedChar("unaju")}
            className={`cursor-pointer rounded-3xl p-6 border-[3px] transition shadow-xs ${
              selectedChar === "unaju"
                ? "bg-[#FFF8EB] border-[#E37A29]"
                : "bg-white border-[#E6CEAC] hover:border-[#D99B52]"
            }`}
          >
            <div className="flex items-center gap-4 mb-4">
              <div className="w-24 h-24 rounded-3xl bg-white border-[3px] border-[#EAB64D] flex items-center justify-center p-1.5 shrink-0 overflow-hidden">
                <img
                  src="/characters/unaju-guide.png"
                  alt="うなジュウ プロフィール画像枠"
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <span className="inline-block text-xs font-extrabold text-[#8A4618] bg-[#FFE8CC] border border-[#E7B57C] px-3 py-0.5 rounded-full mb-1">
                  前例モード担当（枠）
                </span>
                <h2 className="text-2xl font-extrabold text-[#4A3728]">
                  うなジュウ
                </h2>
                <p className="text-sm font-bold text-[#8B6B4F]">
                  ※ ここにキャッチコピーや役割の枠を用意しています
                </p>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-4 border-2 border-[#F0DCBC] text-sm font-bold text-[#5C412B] leading-relaxed">
              【プロフィール文言 差し替え枠】
              <br />
              ここに「うなジュウ」の性格・好きなこと・現場での立ち位置などをあとから書き込めます。
            </div>
          </div>

          {/* うなどん枠 */}
          <div
            onClick={() => setSelectedChar("unadon")}
            className={`cursor-pointer rounded-3xl p-6 border-[3px] transition shadow-xs ${
              selectedChar === "unadon"
                ? "bg-[#FFF8EB] border-[#E37A29]"
                : "bg-white border-[#E6CEAC] hover:border-[#D99B52]"
            }`}
          >
            <div className="flex items-center gap-4 mb-4">
              <div className="w-24 h-24 rounded-3xl bg-white border-[3px] border-[#EAB64D] flex items-center justify-center p-1.5 shrink-0 overflow-hidden">
                <img
                  src="/characters/unadon-guide.png"
                  alt="うなどん プロフィール画像枠"
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <span className="inline-block text-xs font-extrabold text-[#6E5A27] bg-[#F7F3E6] border border-[#C9B482] px-3 py-0.5 rounded-full mb-1">
                  学習モード担当（枠）
                </span>
                <h2 className="text-2xl font-extrabold text-[#4A3728]">
                  うなどん
                </h2>
                <p className="text-sm font-bold text-[#8B6B4F]">
                  ※ ここにキャッチコピーや役割の枠を用意しています
                </p>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-4 border-2 border-[#F0DCBC] text-sm font-bold text-[#5C412B] leading-relaxed">
              【プロフィール文言 差し替え枠】
              <br />
              ここに「うなどん」の性格・好きなこと・現場での立ち位置などをあとから書き込めます。
            </div>
          </div>
        </section>

        {/* 7ポーズ一覧ギャラリー枠 */}
        <section className="bg-[#FFF9EE] rounded-3xl p-6 border-2 border-[#EAD8BE] space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#4A3728]">
                7ポーズ一覧枠（{selectedChar === "unaju" ? "うなジュウ" : "うなどん"}）
              </h2>
              <p className="text-sm font-bold text-[#8B6B4F]">
                あとから紹介用の別画像やポーズ説明文に差し替えられる枠です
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
                    alt={`${selectedChar}-${pose.key}`}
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