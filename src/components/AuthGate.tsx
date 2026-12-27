"use client";

import React, { useEffect, useState } from "react";
import { FirebaseError } from "firebase/app";
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from "firebase/auth";
import { getFirebaseAuth } from "@/lib/firebase";
import { ALLOWED_EMAIL_DOMAIN, isAllowedAccount } from "@/lib/access";

function describeSignInError(err: unknown): string | null {
  const code = err instanceof FirebaseError ? err.code : "";
  switch (code) {
    case "auth/popup-closed-by-user":
    case "auth/cancelled-popup-request":
      return null;
    case "auth/popup-blocked":
      return "ログイン画面がブロックされました。ブラウザのポップアップを許可して、もう一度お試しください。";
    case "auth/operation-not-allowed":
    case "auth/configuration-not-found":
      return "FirebaseでGoogleログインが有効になっていません。管理者に連絡してください。";
    case "auth/unauthorized-domain":
      return "このサイトのドメインがFirebaseで承認されていません。管理者に連絡してください。";
    case "auth/network-request-failed":
      return "通信に失敗しました。電波状況を確認して、もう一度お試しください。";
    default:
      return "ログインに失敗しました。もう一度お試しください。";
  }
}

export default function AuthGate({ children }: { children: React.ReactNode }) {
  // undefined: 確認中 / null: 未ログイン
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => onAuthStateChanged(getFirebaseAuth(), setUser), []);

  const handleSignIn = async () => {
    setIsSigningIn(true);
    setError(null);
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({
        hd: ALLOWED_EMAIL_DOMAIN,
        prompt: "select_account",
      });
      await signInWithPopup(getFirebaseAuth(), provider);
    } catch (err) {
      console.error("ログインエラー:", err);
      setError(describeSignInError(err));
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    setError(null);
    try {
      await signOut(getFirebaseAuth());
    } catch (err) {
      console.error("ログアウトエラー:", err);
      setError("ログアウトに失敗しました。もう一度お試しください。");
    }
  };

  if (user && isAllowedAccount(user.email, user.emailVerified)) {
    return (
      <>
        <div className="bg-[#FFFDF9] text-[#8B6B4F] text-xs font-bold px-4 py-1.5">
          <div className="max-w-5xl mx-auto flex items-center justify-end gap-3">
            {error && <span className="text-[#9E3B28]">{error}</span>}
            <span className="truncate">{user.email}</span>
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="underline hover:text-[#C4621D] whitespace-nowrap"
            >
              ログアウト
            </button>
          </div>
        </div>
        {children}
      </>
    );
  }

  return (
    <main className="min-h-screen bg-[#FFFDF9] text-[#4A3728] flex items-center justify-center px-6">
      <div className="w-full max-w-md bg-[#FFF9EE] border-2 border-[#EAD8BE] rounded-3xl p-8 text-center space-y-5">
        <h1 className="text-2xl font-extrabold">現場サポート AI主任</h1>
        {user === undefined ? (
          <p className="text-base font-bold">ログイン状態を確認中...</p>
        ) : user ? (
          <>
            <p className="text-base font-bold break-words">
              {user.email} では利用できません。@{ALLOWED_EMAIL_DOMAIN}{" "}
              のアカウントでログインしてください。
            </p>
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="w-full bg-[#F7E8D0] hover:bg-[#EFE0C4] border-2 border-[#DEC49E] text-[#6E4B2A] font-extrabold px-4 py-3 rounded-2xl transition"
            >
              別のアカウントを使う
            </button>
          </>
        ) : (
          <>
            <p className="text-base font-bold">
              @{ALLOWED_EMAIL_DOMAIN} のGoogleアカウントでログインしてください。
            </p>
            <button
              type="button"
              disabled={isSigningIn}
              onClick={() => void handleSignIn()}
              className="w-full bg-[#FFE8CC] hover:bg-[#FFDCAD] disabled:opacity-60 border-2 border-[#E7B57C] text-[#8A4618] font-extrabold px-4 py-3 rounded-2xl transition"
            >
              {isSigningIn ? "ログイン中..." : "Googleでログイン"}
            </button>
          </>
        )}
        {error && (
          <p role="alert" className="text-sm font-bold text-[#9E3B28]">
            {error}
          </p>
        )}
      </div>
    </main>
  );
}
