import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { AiBusyError, generateReply } from "@/lib/generate-reply";
import { checkAccess } from "@/lib/verify-id-token";

type CasePayload = {
  major?: string;
  minor?: string;
  question: string;
  answer: string;
};

export async function POST(req: Request) {
  try {
    const access = await checkAccess(req);
    if (access === "unauthenticated") {
      return NextResponse.json(
        { error: "ログインが必要です。もう一度ログインしてください。" },
        { status: 401 }
      );
    }
    if (access === "forbidden") {
      return NextResponse.json(
        { error: "このアカウントでは利用できません。" },
        { status: 403 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY が .env.local に設定されていません。" },
        { status: 500 }
      );
    }

    const body = await req.json();
    const question = typeof body.question === "string" ? body.question.trim() : "";
    const major = typeof body.major === "string" ? body.major : "";
    const minor = typeof body.minor === "string" ? body.minor : "";
    const cases: CasePayload[] = Array.isArray(body.cases) ? body.cases : [];

    if (!question) {
      return NextResponse.json(
        { error: "質問内容が空です。" },
        { status: 400 }
      );
    }

    const relatedCasesText =
      cases.length > 0
        ? cases
            .map(
              (c, idx) =>
                `【前例${idx + 1}】（${c.major || ""} / ${c.minor || ""}）\n質問: ${c.question}\n対応: ${c.answer}`
            )
            .join("\n\n")
        : "（まだ登録されている前例はありません）";

    const systemInstruction = [
      "あなたはうなぎ料理店の現場をサポートする頼れる「AI主任」です。",
      "忙しい営業中や仕込み中にスマホやタブレットで見るスタッフに向けて、簡潔かつ温かく、実践的な対応を教えてください。",
      "登録済みの前例・ルールがある場合はそれを最優先で踏まえ、矛盾しないように案内してください。",
      "前例にないケースや、焼き方・価格・在庫・クレームなど最終判断が必要な場合は、確認すべきポイントや店長・焼き手・責任者へ確認すべき点を分かりやすく示してください。",
      "存在しない店のルールや数値を勝手に断定しないでください。",
    ].join("\n");

    const prompt = [
      `現在の場面: ${major || "未選択"} ＞ ${minor || "未選択"}`,
      "",
      "▼ 登録済みの前例・対応マニュアル",
      relatedCasesText,
      "",
      "▼ スタッフからの相談",
      question,
    ].join("\n");

    const ai = new GoogleGenAI({ apiKey });
    const reply =
      (await generateReply(ai, prompt, systemInstruction)) ||
      "うまく回答を作成できませんでした。もう一度聞き方を変えて試してみてください。";

    return NextResponse.json({ reply });
  } catch (err) {
    console.error("Gemini API 呼び出しエラー:", err);
    if (err instanceof AiBusyError) {
      return NextResponse.json(
        {
          error:
            "AIが混み合っています。1分ほど待ってからもう一度お試しください。お急ぎの場合は店長や責任者に確認してください。",
        },
        { status: 503 }
      );
    }
    const detail =
      err instanceof Error
        ? err.message
        : typeof err === "string"
        ? err
        : JSON.stringify(err);

    return NextResponse.json(
      {
        error: `AI主任への相談中にエラーが発生しました: ${detail}`,
      },
      { status: 500 }
    );
  }
}
