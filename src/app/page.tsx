"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { db } from "@/lib/firebase";
import {
  collection,
  getDocs,
  addDoc,
  query,
  orderBy,
} from "firebase/firestore";

type CaseItem = {
  id: string;
  major: string;
  minor: string;
  subChoice?: string;
  question: string;
  answer: string;
  createdAt?: number;
};

type MinorItem = {
  name: string;
  description?: string;
  subChoices?: string[];
};

type MajorConfig = {
  noMinor?: boolean;
  minors: MinorItem[];
};

const STAIN_SUB_CHOICES = [
  "1 ドリンクなど冷たいもの",
  "2 汁など熱いもの",
  "3 タレなど汚れが頑固なもの",
];

const INITIAL_CATEGORIES: Record<string, MajorConfig> = {
  接客: {
    minors: [
      {
        name: "食事イレギュラー",
        description:
          "ご飯の量・白焼き変更・提供タイミングなど食事内容のイレギュラー対応はこちら",
      },
      {
        name: "テイクイレギュラー",
        description:
          "テイクアウトの注文変更・受け渡し・袋や保冷剤などのイレギュラー対応はこちら",
      },
      {
        name: "ドリンクイレギュラー",
        description:
          "ドリンクの氷なし・変更・提供遅れなどのイレギュラー対応はこちら",
      },
      {
        name: "特別対応（常連様）",
        description: "常連様ごとの特別なご案内やご要望への対応はこちら",
      },
      {
        name: "アレルギー対応",
        description: "食物アレルギーの確認・調理や提供時の注意点はこちら",
      },
      {
        name: "直接席予約に来て受付終了（予約時間外）だった時",
        description:
          "ご来店時に席予約の受付終了・予約時間外だった場合の案内はこちら",
      },
      {
        name: "営業終了後の来店",
        description: "閉店後やラストオーダー後にご来店されたお客様への対応はこちら",
      },
      {
        name: "お忘れ物対応全般",
        description:
          "店内でのお忘れ物・落とし物の保管やご連絡・返却対応はこちら",
      },
      {
        name: "マニュアル",
        description: "基本的な接客フローや言葉遣い・案内マニュアルはこちら",
      },
    ],
  },
  レジ: {
    minors: [
      {
        name: "レジ機器トラブル",
        description:
          "レジ本体の不具合・印字不良・通信エラーなどの対応はこちら",
      },
      {
        name: "伝票の打ち間違い",
        description: "注文や会計の伝票入力ミス・訂正処理の対応はこちら",
      },
      {
        name: "食事券・割引カード",
        description:
          "各種食事券・クーポン・割引カードの利用条件や処理方法はこちら",
      },
      {
        name: "製薬会社イレギュラー",
        description: "製薬会社関連の請求・領収書・特殊対応はこちら",
      },
      {
        name: "レジ会計トラブル",
        description:
          "お釣りの過不足・決済エラー・再会計などのトラブル対応はこちら",
      },
      {
        name: "事前決済トラブル",
        description:
          "事前決済済み予約やオンライン決済に関する確認・トラブル対応はこちら",
      },
      {
        name: "マニュアル",
        description: "レジ締め・精算・基本操作マニュアルはこちら",
      },
    ],
  },
  電話: {
    minors: [
      {
        name: "予約特別対応（企業）",
        description:
          "法人・企業様からの予約や請求・人数変更などの特別対応はこちら",
      },
      {
        name: "コース",
        description:
          "コース予約の内容確認・人数変更・キャンセルなどの電話対応はこちら",
      },
      {
        name: "旅行会社",
        description:
          "旅行会社からの団体予約・条件変更・確認連絡の対応はこちら",
      },
      {
        name: "真空受注",
        description:
          "真空パック商品のご注文・発送日・日持ちなどの電話対応はこちら",
      },
      {
        name: "配達",
        description: "配達のご注文・エリア・時間指定などの電話対応はこちら",
      },
      {
        name: "時間外の来店",
        description:
          "営業時間外・受付時間外のご来店やお問い合わせに関する案内はこちら",
      },
      {
        name: "マニュアル",
        description:
          "電話応対の基本フレーズや折り返しルールなどのマニュアルはこちら",
      },
    ],
  },
  "クレーム・要望・トラブル": {
    minors: [
      {
        name: "提供に30分以上かかる",
        description:
          "お料理の提供に30分以上かかる際のお詫び・ご案内対応はこちら",
      },
      {
        name: "異物混入があった",
        description:
          "料理や飲み物への異物混入が疑われる・発生した時の初動対応はこちら",
      },
      {
        name: "骨刺さり",
        description:
          "うなぎの小骨が刺さった・気になったとのお申し出への対応はこちら",
      },
      {
        name: "衣服を汚してしまった",
        description:
          "お客様の衣服を汚してしまった時の対応はこちら（汚れの種類を選択）",
        subChoices: STAIN_SUB_CHOICES,
      },
      {
        name: "提供した料理についてご意見があった",
        description:
          "味・温度・量・見た目など、提供した料理へのご意見・ご指摘への対応はこちら",
      },
      {
        name: "靴の履き間違い",
        description:
          "下駄箱や入口での靴の取り違い・履き間違いが発生した時の対応はこちら",
      },
      {
        name: "急病人のの発生（スタッフ、お客様）",
        description:
          "お客様またはスタッフの体調不良・急病人発生時の救急・救護対応はこちら",
      },
    ],
  },
  発注関係: {
    minors: [
      {
        name: "届かない",
        description:
          "注文したのに納期を過ぎても届かない、もしくは使用日が迫っているなどでお困りならこちら",
      },
      {
        name: "注文し忘れた",
        description: "注文忘れで在庫が足りなくなってしまいそうな時はこちら",
      },
      {
        name: "不良品が届いた（破損など）",
        description:
          "検品したら割れて届いた、もしくはアマゾンで不良品が届いたなどでお困りならこちら",
      },
      {
        name: "間違えた",
        description:
          "大きさが思ったより小さかったや、数量を多く頼み過ぎてしまったなどでお困りならこちら",
      },
      {
        name: "どのくらい頼めばいいか迷った時",
      },
    ],
  },
  機器トラブル: {
    minors: [
      {
        name: "テック全般",
        description: "レジ・ハンディのトラブルはこちら",
      },
      {
        name: "エアウェイト",
        description:
          "エアウェイトの電話呼び出しが使用できなくなったなどの対応はこちら",
      },
      {
        name: "電話機",
        description:
          "電話がならない、取れないなどの電話機に対するトラブルはこちら",
      },
      {
        name: "エアコン",
        description: "夏場冷房が効かないなど、空調系統のトラブルはこちら",
      },
      {
        name: "ウォッシャー",
        description: "動かない、お湯が出ないなど、洗い場系のトラブルはこちら",
      },
      {
        name: "その他トラブル、不具合対応前例",
      },
    ],
  },
  キッチン関係: {
    noMinor: true,
    minors: [],
  },
  手が空いた時: {
    minors: [
      {
        name: "営業中",
        description:
          "営業中、お客様がいる中で手が空いてしまった時",
      },
      {
        name: "準備中",
        description:
          "朝の準備が早く終わったなど、お客様がいない状態で手が空いてしまった時",
      },
      {
        name: "営業終了後お帰り待ち",
        description:
          "コースお帰り待ちなど、お客様のお帰りを待っている間手が空いてしまった時はこちら",
      },
    ],
  },
};

const MAJOR_KEYS = Object.keys(INITIAL_CATEGORIES);

function getMinorNames(major: string): string[] {
  return INITIAL_CATEGORIES[major]?.minors.map((m) => m.name) ?? [];
}

function findMinorItem(
  major: string | null,
  minor: string | null
): MinorItem | undefined {
  if (!major || !minor) return undefined;
  return INITIAL_CATEGORIES[major]?.minors.find((m) => m.name === minor);
}

const SOFT_ROUND_FONT_STYLE: React.CSSProperties = {
  fontFamily:
    '"Zen Maru Gothic", "Hiragino Maru Gothic ProN", "Rounded Mplus 1c", "BIZ UDPGothic", sans-serif',
};

export default function Home() {
  // モード管理: "answer" (前例／答えるモード) | "learn" (学習モード)
  const [mode, setMode] = useState<"answer" | "learn">("answer");

  // ナビゲーション階層
  const [selectedMajor, setSelectedMajor] = useState<string | null>(null);
  const [selectedMinor, setSelectedMinor] = useState<string | null>(null);
  const [selectedSubChoice, setSelectedSubChoice] = useState<string | null>(
    null
  );
  const [selectedBranch, setSelectedBranch] = useState<
    "cases" | "consult" | null
  >(null);

  // 説明文表示用（ホバーまたはタップで下部吹き出しに表示）
  const [hoveredMinor, setHoveredMinor] = useState<string | null>(null);
  const [tappedDescriptionMinor, setTappedDescriptionMinor] = useState<
    string | null
  >(null);

  // データベース状態
  const [cases, setCases] = useState<CaseItem[]>([]);
  const [isLoadingCases, setIsLoadingCases] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [dbError, setDbError] = useState<string | null>(null);

  // 相談チャット用
  const [inputQuestion, setInputQuestion] = useState("");
  const [isAskingAI, setIsAskingAI] = useState<boolean>(false);
  const [chatHistory, setChatHistory] = useState<{ q: string; a: string }[]>([]);

  // 学習モードフォーム用
  const [learnMajor, setLearnMajor] = useState<string>("接客");
  const [learnMinor, setLearnMinor] = useState<string>("食事イレギュラー");
  const [learnSubChoice, setLearnSubChoice] = useState<string>("");
  const [learnQuestion, setLearnQuestion] = useState("");
  const [learnAnswer, setLearnAnswer] = useState("");
  const [savedMessage, setSavedMessage] = useState(false);

  // Firestoreから前例データを取得（空の場合は0件のまま開始）
  const fetchCases = async () => {
    setIsLoadingCases(true);
    setDbError(null);
    try {
      const casesRef = collection(db, "cases");
      const q = query(casesRef, orderBy("createdAt", "desc"));
      const snapshot = await getDocs(q);

      if (snapshot.empty) {
        setCases([]);
      } else {
        const loaded: CaseItem[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          return {
            id: docSnap.id,
            major: data.major || "",
            minor: data.minor || "",
            subChoice: data.subChoice || "",
            question: data.question || "",
            answer: data.answer || "",
            createdAt: data.createdAt || 0,
          };
        });
        setCases(loaded);
      }
    } catch (err) {
      console.error("Firestore読み込みエラー:", err);
      setDbError(
        "データベースへの接続に失敗しました。.env.local の設定や Firestore のルールを確認してください。"
      );
    } finally {
      setIsLoadingCases(false);
    }
  };

  useEffect(() => {
    fetchCases();
  }, []);

  // トップに戻るリセット処理
  const resetToTop = () => {
    setSelectedMajor(null);
    setSelectedMinor(null);
    setSelectedSubChoice(null);
    setSelectedBranch(null);
    setHoveredMinor(null);
    setTappedDescriptionMinor(null);
    setChatHistory([]);
    setInputQuestion("");
  };

  // 大枠選択時の遷移（中枠なしなら直接目的分岐へ）
  const handleSelectMajor = (major: string) => {
    setSelectedMajor(major);
    setSelectedSubChoice(null);
    setTappedDescriptionMinor(null);
    setHoveredMinor(null);
    if (INITIAL_CATEGORIES[major]?.noMinor) {
      setSelectedMinor(major);
      setSelectedBranch(null);
    } else {
      setSelectedMinor(null);
      setSelectedBranch(null);
    }
  };

  // 中枠選択時の遷移
  const handleSelectMinor = (minorItem: MinorItem) => {
    setSelectedMinor(minorItem.name);
    setTappedDescriptionMinor(null);
    setSelectedSubChoice(null);
    setSelectedBranch(null);
  };

  const activeMinorItem = findMinorItem(selectedMajor, selectedMinor);
  const needsSubChoice = Boolean(
    activeMinorItem?.subChoices && activeMinorItem.subChoices.length > 0
  );
  const canShowBranch =
    Boolean(selectedMajor && selectedMinor) &&
    (!needsSubChoice || Boolean(selectedSubChoice));

  // 選択中の大枠・中枠・（あれば）サブ選択に一致する前例を抽出
  const filteredCases = cases.filter((c) => {
    if (c.major !== selectedMajor) return false;
    if (INITIAL_CATEGORIES[selectedMajor || ""]?.noMinor) {
      return c.minor === selectedMajor || !c.minor;
    }
    if (c.minor !== selectedMinor) return false;
    if (selectedSubChoice && c.subChoice) {
      return c.subChoice === selectedSubChoice;
    }
    return true;
  });

  // Gemini API を使ったAI主任への相談
  const handleAskAI = async () => {
    if (!inputQuestion.trim() || isAskingAI) return;

    const currentQuestion = inputQuestion.trim();
    setInputQuestion("");
    setIsAskingAI(true);
    setDbError(null);

    try {
      const targetCases = filteredCases.length > 0 ? filteredCases : cases;

      const res = await fetch("/api/consult", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: currentQuestion,
          major: selectedMajor,
          minor: INITIAL_CATEGORIES[selectedMajor || ""]?.noMinor
            ? ""
            : selectedMinor,
          subChoice: selectedSubChoice || "",
          cases: targetCases,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "回答の取得に失敗しました");
      }

      setChatHistory((prev) => [
        ...prev,
        { q: currentQuestion, a: data.reply },
      ]);
    } catch (err) {
      console.error("AI相談エラー:", err);
      const message =
        err instanceof Error
          ? err.message
          : "AI主任への相談中にエラーが発生しました。";
      setChatHistory((prev) => [
        ...prev,
        {
          q: currentQuestion,
          a: `（エラー）${message}`,
        },
      ]);
    } finally {
      setIsAskingAI(false);
    }
  };

  // ワンタップで学習モードへ引き継ぐ
  const handleTransferToLearn = (questionText: string) => {
    const targetMajor = selectedMajor || "接客";
    const minors = getMinorNames(targetMajor);
    const targetMinor = INITIAL_CATEGORIES[targetMajor]?.noMinor
      ? ""
      : selectedMinor || minors[0] || "";
    const targetMinorObj = findMinorItem(targetMajor, targetMinor);

    setLearnMajor(targetMajor);
    setLearnMinor(targetMinor);
    setLearnSubChoice(
      targetMinorObj?.subChoices
        ? selectedSubChoice || targetMinorObj.subChoices[0]
        : ""
    );
    setLearnQuestion(questionText);
    setLearnAnswer("");
    setMode("learn");
  };

  // 学習データのFirestore保存
  const handleSaveLearn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!learnQuestion.trim() || !learnAnswer.trim() || isSaving) return;

    setIsSaving(true);
    setDbError(null);

    const timer = setTimeout(() => {
      setIsSaving(false);
      setDbError(
        "保存の応答がタイムアウトしました。Firestoreの「データ」タブに保存されているか確認してください。"
      );
    }, 10000);

    try {
      const now = Date.now();
      const isNoMinorMajor = Boolean(INITIAL_CATEGORIES[learnMajor]?.noMinor);
      const newCaseData: Omit<CaseItem, "id"> = {
        major: learnMajor,
        minor: isNoMinorMajor ? learnMajor : learnMinor,
        ...(learnSubChoice ? { subChoice: learnSubChoice } : {}),
        question: learnQuestion.trim(),
        answer: learnAnswer.trim(),
        createdAt: now,
      };

      const docRef = await addDoc(collection(db, "cases"), newCaseData);
      const savedItem: CaseItem = { id: docRef.id, ...newCaseData };

      setCases((prev) => [savedItem, ...prev]);
      setLearnQuestion("");
      setLearnAnswer("");
      setSavedMessage(true);
      setTimeout(() => setSavedMessage(false), 3000);
    } catch (err) {
      console.error("Firestore保存エラー:", err);
      setDbError(
        "保存中にエラーが発生しました。通信状況やFirestoreの設定を確認してください。"
      );
    } finally {
      clearTimeout(timer);
      setIsSaving(false);
    }
  };

  const learnMinorObj = findMinorItem(learnMajor, learnMinor);
  const isLearnNoMinor = Boolean(INITIAL_CATEGORIES[learnMajor]?.noMinor);

  // 現在の状態に応じたキャラクター表情と吹き出し文言
  const mainCharacterBadgeLabel =
    mode === "answer" ? "前例ーうなジュウ" : "学習ーうなどん";
  const mainCharacterKey = mode === "answer" ? "unaju" : "unadon";

  const isSelectingBranch =
    mode === "answer" && canShowBranch && !selectedBranch;
  const isServicingMajor =
    (mode === "answer" && selectedMajor === "接客") ||
    (mode === "learn" && learnMajor === "接客");
  const isIdleMajor =
    (mode === "answer" && selectedMajor === "手が空いた時") ||
    (mode === "learn" && learnMajor === "手が空いた時");
  const isClaimMajor =
    (mode === "answer" && selectedMajor === "クレーム・要望・トラブル") ||
    (mode === "learn" && learnMajor === "クレーム・要望・トラブル");
  const isEquipmentTroubleMajor =
    (mode === "answer" && selectedMajor === "機器トラブル") ||
    (mode === "learn" && learnMajor === "機器トラブル");

  // 機器トラブル（「困る」）は現状 sad ポーズで表示（専用画像ができたら差し替え可能）
  const isTroubleOrSad = isClaimMajor || isEquipmentTroubleMajor;

  const currentExpressionLabel = dbError
    ? "悲しむ"
    : savedMessage
    ? "喜ぶ"
    : isLoadingCases || isAskingAI || isSaving || selectedBranch === "consult"
    ? "泳ぐ"
    : isSelectingBranch
    ? "考える"
    : isIdleMajor
    ? "寝る"
    : isEquipmentTroubleMajor
    ? "困る"
    : isClaimMajor
    ? "悲しい"
    : isServicingMajor
    ? "食べる"
    : "案内する";

  const characterPoseKey = dbError
    ? "sad"
    : savedMessage
    ? "happy"
    : isLoadingCases || isAskingAI || isSaving || selectedBranch === "consult"
    ? "swim"
    : isSelectingBranch
    ? "think"
    : isIdleMajor
    ? "sleep"
    : isTroubleOrSad
    ? "sad"
    : isServicingMajor
    ? "eat"
    : "guide";

  const characterImageSrc = `/characters/${mainCharacterKey}-${characterPoseKey}.png`;

  const hoveredOrTappedMinorObj = findMinorItem(
    selectedMajor,
    tappedDescriptionMinor || hoveredMinor
  );

  const bubbleMessage = dbError
    ? "ちょっと通信や設定でつまずいちゃったみたい。落ち着いて確認しようね。"
    : mode === "learn"
    ? savedMessage
      ? "ばっちり覚えられたよ！現場でもすぐ確認できるからね。"
      : "新しい対応ルールを覚えさせる画面だよ。現場で迷わないように残しておこう！"
    : selectedBranch === "cases"
    ? isLoadingCases
      ? "過去に同じようなケースがあったか確認します..."
      : filteredCases.length > 0
      ? "似たケースの前例が見つかったよ！対応の手順を確認してみてね。"
      : "まだ登録されていないみたい。必要ならAIに相談してみよう！"
    : selectedBranch === "consult"
    ? isAskingAI
      ? "状況を整理して最適な対応を考えているよ..."
      : "今起きている状況を教えてね。一緒に落ち着いて対応を考えよう！"
    : hoveredOrTappedMinorObj?.description
    ? hoveredOrTappedMinorObj.description
    : selectedMinor && !INITIAL_CATEGORIES[selectedMajor || ""]?.noMinor
    ? `「${selectedMinor}」を選んだね。状況に合った進め方を選んでみてね。`
    : selectedMajor
    ? `「${selectedMajor}」の場面だね。一番近い項目を選んでみよう！`
    : "どんなことにおこまりですか？困ったときは落ち着いて場面を選んでね。";

  const headerTitle =
    mode === "learn"
      ? "学習モード"
      : selectedMinor && !INITIAL_CATEGORIES[selectedMajor || ""]?.noMinor
      ? selectedMinor
      : selectedMajor
      ? selectedMajor
      : "現場サポート AI主任";

  return (
    <div
      style={SOFT_ROUND_FONT_STYLE}
      className="min-h-screen bg-[#FFFDF9] text-[#4A3728] flex flex-col justify-between"
    >
      {/* 上部3枠固定バー（左：ホームに戻る／中央：題名／右：キャラ紹介＆モード切り替え） */}
      <header className="bg-[#FFF9EE]/95 border-b-2 border-[#EAD8BE] px-4 py-3 sticky top-0 z-20 shadow-xs">
        <div className="max-w-5xl mx-auto grid grid-cols-3 items-center gap-2">
          {/* 左枠：ホームに戻る */}
          <div className="flex justify-start">
            <button
              type="button"
              onClick={() => {
                setMode("answer");
                resetToTop();
              }}
              className="text-base font-extrabold text-[#6E4B2A] bg-[#F7E8D0] hover:bg-[#EFE0C4] border-2 border-[#DEC49E] px-4 py-2.5 rounded-2xl transition truncate"
            >
              ホームに戻る
            </button>
          </div>

          {/* 中央枠：題名 */}
          <div className="text-center px-1">
            <h1 className="font-extrabold text-lg sm:text-2xl text-[#4A3728] truncate">
              {headerTitle}
            </h1>
          </div>

          {/* 右枠：キャラ紹介＆モード切り替え */}
          <div className="flex justify-end items-center gap-2">
            <Link
              href="/characters"
              className="text-sm sm:text-base font-extrabold text-[#6E4B2A] bg-[#FFF3DC] hover:bg-[#FFE8C2] border-2 border-[#E2BA82] px-3 sm:px-4 py-2.5 rounded-2xl transition whitespace-nowrap"
            >
              キャラ紹介
            </Link>
            <button
              type="button"
              onClick={() =>
                setMode((prev) => (prev === "answer" ? "learn" : "answer"))
              }
              className="text-sm sm:text-base font-extrabold text-[#8A4618] bg-[#FFE8CC] hover:bg-[#FFDCAD] border-2 border-[#E7B57C] px-3 sm:px-4 py-2.5 rounded-2xl transition truncate"
            >
              {mode === "answer" ? "学習モードへ" : "前例モードへ"}
            </button>
          </div>
        </div>
      </header>

      {/* 中央メインエリア */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-6 pt-5 pb-44">
        {dbError && (
          <div className="mb-6 bg-[#FFF0EC] border-2 border-[#F3B7A8] text-[#9E3B28] px-4 py-3 rounded-2xl text-base font-bold">
            {dbError}
          </div>
        )}

        {mode === "answer" ? (
          <>
            {/* パンくずリスト（現在の階層表示） */}
            {selectedMajor && (
              <div className="flex flex-wrap items-center gap-2 text-base font-bold text-[#8B6B4F] mb-6 bg-[#FFF9EE] px-4 py-2.5 rounded-2xl border-2 border-[#EAD8BE]">
                <button
                  onClick={resetToTop}
                  className="hover:text-[#C4621D] font-bold"
                >
                  トップ
                </button>
                <span>›</span>
                <button
                  onClick={() => {
                    if (INITIAL_CATEGORIES[selectedMajor]?.noMinor) {
                      setSelectedBranch(null);
                    } else {
                      setSelectedMinor(null);
                      setSelectedSubChoice(null);
                      setSelectedBranch(null);
                    }
                  }}
                  className="font-extrabold text-[#5C412B] hover:text-[#C4621D]"
                >
                  {selectedMajor}
                </button>
                {selectedMinor && !INITIAL_CATEGORIES[selectedMajor]?.noMinor && (
                  <>
                    <span>›</span>
                    <button
                      onClick={() => {
                        setSelectedSubChoice(null);
                        setSelectedBranch(null);
                      }}
                      className="font-extrabold text-[#5C412B] hover:text-[#C4621D]"
                    >
                      {selectedMinor}
                    </button>
                  </>
                )}
                {selectedSubChoice && (
                  <>
                    <span>›</span>
                    <button
                      onClick={() => setSelectedBranch(null)}
                      className="font-extrabold text-[#5C412B] hover:text-[#C4621D]"
                    >
                      {selectedSubChoice}
                    </button>
                  </>
                )}
              </div>
            )}

            {/* STEP 1: 大枠選択 */}
            {!selectedMajor && (
              <div>
                <h2 className="text-2xl font-extrabold mb-4 text-[#5C412B]">
                  どの場面で困っていますか？
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {MAJOR_KEYS.map((major) => (
                    <button
                      key={major}
                      onClick={() => handleSelectMajor(major)}
                      className="bg-[#FFFDF9] hover:bg-[#FFF3E0] active:scale-[0.99] border-2 border-[#E6CEAC] hover:border-[#D99B52] rounded-3xl p-6 text-left shadow-xs transition flex items-center justify-between group"
                    >
                      <div>
                        <span className="text-xl font-extrabold text-[#4A3728] group-hover:text-[#A84D14] block">
                          {major}
                        </span>
                        {INITIAL_CATEGORIES[major]?.noMinor && (
                          <span className="text-sm font-bold text-[#9B7D61] mt-1 block">
                            選択後すぐに前例・AI相談へ進みます
                          </span>
                        )}
                      </div>
                      <span className="text-[#C59B6D] group-hover:text-[#C4621D] text-2xl font-extrabold">
                        →
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* STEP 2: 中枠選択 */}
            {selectedMajor &&
              !INITIAL_CATEGORIES[selectedMajor]?.noMinor &&
              !selectedMinor && (
                <div>
                  <h2 className="text-2xl font-extrabold mb-2 text-[#5C412B]">
                    「{selectedMajor}」のどれに近いですか？
                  </h2>
                  <p className="text-sm font-bold text-[#8B6B4F] mb-4">
                    ※ 「説明」をタップすると下の吹き出しに詳細が表示されます
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {INITIAL_CATEGORIES[selectedMajor].minors.map(
                      (minorItem) => {
                        return (
                          <div
                            key={minorItem.name}
                            onMouseEnter={() => {
                              if (minorItem.description) {
                                setHoveredMinor(minorItem.name);
                              }
                            }}
                            onMouseLeave={() => {
                              if (hoveredMinor === minorItem.name) {
                                setHoveredMinor(null);
                              }
                            }}
                            className="bg-[#FFFDF9] hover:bg-[#FFF3E0] border-2 border-[#E6CEAC] hover:border-[#D99B52] rounded-3xl p-5 shadow-xs transition flex flex-col justify-between gap-3"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <button
                                onClick={() => handleSelectMinor(minorItem)}
                                className="text-left flex-1 group"
                              >
                                <span className="text-lg font-extrabold text-[#4A3728] group-hover:text-[#A84D14] block leading-snug">
                                  {minorItem.name}
                                </span>
                              </button>

                              {minorItem.description && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setTappedDescriptionMinor((prev) =>
                                      prev === minorItem.name
                                        ? null
                                        : minorItem.name
                                    );
                                  }}
                                  className="text-sm font-extrabold text-[#9A4E16] bg-[#FFEAD0] hover:bg-[#FFD9AC] border border-[#E6B882] px-3 py-1 rounded-full shrink-0 transition"
                                >
                                  説明
                                </button>
                              )}
                            </div>

                            <button
                              onClick={() => handleSelectMinor(minorItem)}
                              className="flex items-center justify-between text-sm font-extrabold text-[#8B6B4F] hover:text-[#A84D14] pt-1"
                            >
                              <span>
                                {minorItem.subChoices
                                  ? "汚れの種類を選ぶ"
                                  : "この項目で進む"}
                              </span>
                              <span className="text-lg">→</span>
                            </button>
                          </div>
                        );
                      }
                    )}
                  </div>
                </div>
              )}

            {/* STEP 2.5: 3択サブ選択（「衣服を汚してしまった」など） */}
            {selectedMajor &&
              selectedMinor &&
              needsSubChoice &&
              !selectedSubChoice && (
                <div>
                  <h2 className="text-2xl font-extrabold mb-2 text-[#5C412B]">
                    「{selectedMinor}」— 汚れの種類を選んでください
                  </h2>
                  <p className="text-base font-bold text-[#8B6B4F] mb-4">
                    状況に合った対応を確認するために選択してください。
                  </p>
                  <div className="grid grid-cols-1 gap-3">
                    {activeMinorItem?.subChoices?.map((choice) => (
                      <button
                        key={choice}
                        onClick={() => setSelectedSubChoice(choice)}
                        className="bg-[#FFFDF9] hover:bg-[#FFF3E0] active:scale-[0.99] border-2 border-[#E6CEAC] hover:border-[#D99B52] rounded-3xl p-5 text-left shadow-xs transition flex items-center justify-between group"
                      >
                        <span className="text-lg font-extrabold text-[#4A3728] group-hover:text-[#A84D14]">
                          {choice}
                        </span>
                        <span className="text-[#C59B6D] group-hover:text-[#C4621D] text-2xl font-extrabold">
                          →
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

            {/* STEP 3: 目的分岐 */}
            {canShowBranch && !selectedBranch && (
              <div>
                <h2 className="text-2xl font-extrabold mb-4 text-[#5C412B]">
                  どうしたいですか？
                </h2>
                <div className="grid grid-cols-1 gap-4">
                  <button
                    onClick={() => setSelectedBranch("cases")}
                    className="bg-[#FFFDF9] hover:bg-[#FFF3E0] border-2 border-[#E2AC6B] hover:border-[#C87A28] rounded-3xl p-6 text-left shadow-xs transition"
                  >
                    <div className="text-xl font-extrabold text-[#A84D14] mb-1">
                      ① 前例を見る
                    </div>
                    <p className="text-base font-bold text-[#6E5239]">
                      {isLoadingCases
                        ? "データを読み込み中..."
                        : `過去に同じようなケースがあったか確認します（登録件数：${filteredCases.length}件）`}
                    </p>
                  </button>

                  <button
                    onClick={() => setSelectedBranch("consult")}
                    className="bg-[#FFFDF9] hover:bg-[#F7F3E6] border-2 border-[#C9B482] hover:border-[#9E8247] rounded-3xl p-6 text-left shadow-xs transition"
                  >
                    <div className="text-xl font-extrabold text-[#6E5A27] mb-1">
                      ② 具体的な状況を伝えて対応を聞く
                    </div>
                    <p className="text-base font-bold text-[#6E5239]">
                      今起きていることを入力して、AI主任にアドバイスをもらいます
                    </p>
                  </button>
                </div>
              </div>
            )}

            {/* STEP 4-A: 前例一覧 */}
            {selectedBranch === "cases" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-xl font-extrabold text-[#5C412B]">
                    登録されている前例・対応方法
                  </h2>
                  <button
                    onClick={() => setSelectedBranch("consult")}
                    className="text-base text-[#9A4E16] font-extrabold hover:underline shrink-0"
                  >
                    見つからないのでAIに聞く →
                  </button>
                </div>

                {isLoadingCases ? (
                  <div className="bg-[#FFFDF9] rounded-3xl p-8 text-center border-2 border-[#EAD8BE] text-base font-bold text-[#8B6B4F]">
                    データベースから前例を読み込んでいます...
                  </div>
                ) : filteredCases.length === 0 ? (
                  <div className="bg-[#FFFDF9] rounded-3xl p-8 text-center border-2 border-[#EAD8BE]">
                    <p className="text-base font-bold text-[#7A5C43] mb-4">
                      この項目の前例はまだ登録されていません。
                    </p>
                    <button
                      onClick={() => setSelectedBranch("consult")}
                      className="bg-[#E07A28] hover:bg-[#C86619] text-white text-base font-extrabold px-6 py-3 rounded-2xl border-2 border-[#B35710] transition"
                    >
                      AIに相談してみる
                    </button>
                  </div>
                ) : (
                  filteredCases.map((item) => (
                    <div
                      key={item.id}
                      className="bg-[#FFFDF9] rounded-3xl p-6 border-2 border-[#E6CEAC] shadow-xs space-y-3"
                    >
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="inline-block bg-[#F7E8D0] text-[#7A5229] border border-[#DFC299] text-sm font-extrabold px-3 py-1 rounded-full">
                          ケース
                        </span>
                        {item.subChoice && (
                          <span className="inline-block bg-[#FFEAD0] text-[#9A4E16] border border-[#E6B882] text-sm font-extrabold px-3 py-1 rounded-full">
                            {item.subChoice}
                          </span>
                        )}
                      </div>
                      <p className="font-extrabold text-[#4A3728] text-lg">
                        Q. {item.question}
                      </p>
                      <div className="bg-[#FFF7E8] rounded-2xl p-4 text-[#543D29] text-base font-bold whitespace-pre-line leading-relaxed border-2 border-[#F0DCBC]">
                        {item.answer}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* STEP 4-B: AI相談画面 */}
            {selectedBranch === "consult" && (
              <div className="space-y-6">
                <div className="bg-[#FFFDF9] rounded-3xl p-5 border-2 border-[#E6CEAC] shadow-xs">
                  <p className="text-base font-bold text-[#6E5239] mb-3">
                    どんな状況か教えてください（例：「うな重竹を全て白焼にして欲しいと言われた」）
                  </p>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={inputQuestion}
                      onChange={(e) => setInputQuestion(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleAskAI()}
                      placeholder="ここに状況を入力..."
                      disabled={isAskingAI}
                      className="flex-1 border-2 border-[#DEC39B] bg-white rounded-2xl px-4 py-3 text-lg font-bold text-[#4A3728] focus:outline-none focus:border-[#D47A2A] disabled:bg-[#F5EDE0]"
                    />
                    <button
                      onClick={handleAskAI}
                      disabled={isAskingAI}
                      className="bg-[#E07A28] hover:bg-[#C86619] disabled:bg-[#DFC9AB] text-white text-base font-extrabold px-6 py-3 rounded-2xl border-2 border-[#B35710] disabled:border-[#CCB493] transition shrink-0"
                    >
                      {isAskingAI ? "考え中..." : "聞く"}
                    </button>
                  </div>
                </div>

                <div className="space-y-4">
                  {chatHistory.map((chat, idx) => (
                    <div key={idx} className="space-y-3">
                      <div className="flex justify-end">
                        <div className="bg-[#D97724] text-white text-base font-bold rounded-3xl rounded-tr-md border-2 border-[#B55B12] px-5 py-3 max-w-[80%] shadow-xs">
                          {chat.q}
                        </div>
                      </div>
                      <div className="flex flex-col items-start gap-2">
                        <div className="bg-[#FFFDF9] border-2 border-[#E6CEAC] text-[#4A3728] text-base font-bold rounded-3xl rounded-tl-md px-5 py-4 max-w-[85%] shadow-xs whitespace-pre-line leading-relaxed">
                          {chat.a}
                        </div>
                        <button
                          onClick={() => handleTransferToLearn(chat.q)}
                          className="text-sm font-extrabold text-[#8A4618] hover:text-[#B85814] bg-[#FFF5E4] hover:bg-[#FFEAD0] border-2 border-[#E4C295] px-4 py-1.5 rounded-full transition"
                        >
                          ＋ この質問の正しい対応をAIに覚えさせる
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        ) : (
          /* 学習モード画面 */
          <div className="bg-[#FFFDF9] rounded-3xl p-6 border-2 border-[#E6CEAC] shadow-xs">
            <h2 className="text-2xl font-extrabold text-[#4A3728] mb-2">
              新しい対応・ルールを覚えさせる
            </h2>
            <p className="text-base font-bold text-[#8B6B4F] mb-6">
              ここで登録した内容は、すぐに現場のスタッフが見られるようになります。
            </p>

            {savedMessage && (
              <div className="mb-6 bg-[#FFF4DC] border-2 border-[#E3B46D] text-[#7D4E13] text-base px-4 py-3 rounded-2xl font-extrabold">
                登録しました！「前例モード」からすぐに確認できます。
              </div>
            )}

            <form onSubmit={handleSaveLearn} className="space-y-5">
              <div
                className={`grid grid-cols-1 ${
                  isLearnNoMinor ? "" : "sm:grid-cols-2"
                } gap-4`}
              >
                <div>
                  <label className="block text-base font-extrabold text-[#5C412B] mb-1">
                    ① 大枠を選ぶ
                  </label>
                  <select
                    value={learnMajor}
                    onChange={(e) => {
                      const newMajor = e.target.value;
                      setLearnMajor(newMajor);
                      if (INITIAL_CATEGORIES[newMajor]?.noMinor) {
                        setLearnMinor("");
                        setLearnSubChoice("");
                      } else {
                        const firstMinor =
                          INITIAL_CATEGORIES[newMajor]?.minors[0];
                        setLearnMinor(firstMinor?.name || "");
                        setLearnSubChoice(firstMinor?.subChoices?.[0] || "");
                      }
                    }}
                    className="w-full border-2 border-[#DEC39B] rounded-2xl px-4 py-3 bg-white text-base font-bold text-[#4A3728]"
                  >
                    {MAJOR_KEYS.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>

                {!isLearnNoMinor && (
                  <div>
                    <label className="block text-base font-extrabold text-[#5C412B] mb-1">
                      ② 中枠を選ぶ
                    </label>
                    <select
                      value={learnMinor}
                      onChange={(e) => {
                        const newMinorName = e.target.value;
                        setLearnMinor(newMinorName);
                        const found = findMinorItem(learnMajor, newMinorName);
                        setLearnSubChoice(found?.subChoices?.[0] || "");
                      }}
                      className="w-full border-2 border-[#DEC39B] rounded-2xl px-4 py-3 bg-white text-base font-bold text-[#4A3728]"
                    >
                      {INITIAL_CATEGORIES[learnMajor]?.minors.map((min) => (
                        <option key={min.name} value={min.name}>
                          {min.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {learnMinorObj?.subChoices &&
                learnMinorObj.subChoices.length > 0 && (
                  <div>
                    <label className="block text-base font-extrabold text-[#5C412B] mb-1">
                      汚れの種類を選ぶ
                    </label>
                    <select
                      value={learnSubChoice}
                      onChange={(e) => setLearnSubChoice(e.target.value)}
                      className="w-full border-2 border-[#DEC39B] rounded-2xl px-4 py-3 bg-white text-base font-bold text-[#4A3728]"
                    >
                      {learnMinorObj.subChoices.map((choice) => (
                        <option key={choice} value={choice}>
                          {choice}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

              <div>
                <label className="block text-base font-extrabold text-[#5C412B] mb-1">
                  ③ どんな質問・ケースが来た時？
                </label>
                <input
                  type="text"
                  required
                  value={learnQuestion}
                  onChange={(e) => setLearnQuestion(e.target.value)}
                  placeholder="例：うな重竹を全て白焼にして欲しいと言われた"
                  className="w-full border-2 border-[#DEC39B] rounded-2xl px-4 py-3 bg-white text-base font-bold text-[#4A3728]"
                />
              </div>

              <div>
                <label className="block text-base font-extrabold text-[#5C412B] mb-1">
                  ④ どう対応すればいい？（主任のアドバイス）
                </label>
                <textarea
                  required
                  rows={4}
                  value={learnAnswer}
                  onChange={(e) => setLearnAnswer(e.target.value)}
                  placeholder="例：焼き手が対応できるならそのままの値段で受けて大丈夫です。お客様には..."
                  className="w-full border-2 border-[#DEC39B] rounded-2xl px-4 py-3 bg-white text-base font-bold text-[#4A3728]"
                />
              </div>

              <button
                type="submit"
                disabled={isSaving}
                className="w-full bg-[#E07A28] hover:bg-[#C86619] disabled:bg-[#DFC9AB] text-white font-extrabold py-4 rounded-2xl border-2 border-[#B35710] disabled:border-[#CCB493] shadow-xs transition text-lg"
              >
                {isSaving
                  ? "データベースに保存中..."
                  : "この内容をAIに覚えさせる"}
              </button>
            </form>
          </div>
        )}
      </main>

      {/* 下部固定エリア：左にキャラクター＆下に主役名、右に大きめの吹き出し */}
      <footer className="bg-[#FFF9EE]/95 backdrop-blur border-t-2 border-[#EAD8BE] px-5 py-4 sticky bottom-0 z-20 shadow-[0_-4px_16px_rgba(138,88,36,0.08)]">
        <div className="max-w-5xl mx-auto flex items-center gap-3">
          {/* キャラクターエリア（枠のすぐ下に主役名を表示） */}
          <div className="flex flex-col items-center gap-1.5 shrink-0">
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-white border-[3px] border-[#EAB64D] flex items-center justify-center p-1.5 shadow-xs overflow-hidden">
              <img
                src={characterImageSrc}
                alt={`${mainCharacterBadgeLabel}（${currentExpressionLabel}）`}
                className="w-full h-full object-contain"
              />
            </div>

            <div className="text-sm sm:text-base font-extrabold text-[#4A3728] text-center leading-tight whitespace-nowrap">
              {mainCharacterBadgeLabel}
            </div>
          </div>

          {/* 右側：左向きの三角しっぽがついた大きめ吹き出し */}
          <div className="relative flex-1 flex items-center pl-3">
            {/* 外枠の三角 */}
            <div
              aria-hidden="true"
              className="w-0 h-0 border-t-[13px] border-t-transparent border-b-[13px] border-b-transparent border-r-[15px] border-r-[#E37A29] shrink-0 -mr-[2px] z-10"
            />
            {/* 内側の白三角 */}
            <div
              aria-hidden="true"
              className="w-0 h-0 border-t-[10px] border-t-transparent border-b-[10px] border-b-transparent border-r-[12px] border-r-white shrink-0 -mr-[12px] z-20"
            />

            <div className="flex-1 bg-white border-[3px] border-[#E37A29] rounded-3xl px-5 py-4 min-h-[96px] sm:min-h-[108px] flex items-center shadow-xs">
              <p className="text-lg sm:text-xl font-extrabold text-[#4A3728] leading-relaxed">
                {bubbleMessage}
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}