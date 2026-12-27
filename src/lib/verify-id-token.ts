import { createRemoteJWKSet, errors, jwtVerify } from "jose";
import { isAllowedAccount } from "@/lib/access";

// Firebase AuthenticationのIDトークンを検証するためのGoogleの公開鍵
const FIREBASE_JWKS = createRemoteJWKSet(
  new URL(
    "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"
  )
);

export type AccessResult = "ok" | "unauthenticated" | "forbidden";

// 公開鍵の取得失敗など、トークン以外の問題は例外として呼び出し元に伝える
export async function checkAccess(req: Request): Promise<AccessResult> {
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  if (!projectId) {
    throw new Error("NEXT_PUBLIC_FIREBASE_PROJECT_ID が設定されていません。");
  }

  const token = req.headers.get("authorization")?.match(/^Bearer (.+)$/)?.[1];
  if (!token) return "unauthenticated";

  try {
    const { payload } = await jwtVerify(token, FIREBASE_JWKS, {
      algorithms: ["RS256"],
      issuer: `https://securetoken.google.com/${projectId}`,
      audience: projectId,
      requiredClaims: ["sub", "exp"],
    });
    const email = typeof payload.email === "string" ? payload.email : null;
    return isAllowedAccount(email, payload.email_verified === true)
      ? "ok"
      : "forbidden";
  } catch (err) {
    if (
      err instanceof errors.JWTInvalid ||
      err instanceof errors.JWSInvalid ||
      err instanceof errors.JWTExpired ||
      err instanceof errors.JWTClaimValidationFailed ||
      err instanceof errors.JWSSignatureVerificationFailed ||
      err instanceof errors.JOSEAlgNotAllowed ||
      err instanceof errors.JWKSNoMatchingKey
    ) {
      return "unauthenticated";
    }
    throw err;
  }
}
