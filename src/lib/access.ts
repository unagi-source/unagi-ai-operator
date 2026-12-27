// 利用を許可するメールのドメイン。Firestoreのルールと必ず揃えること。
export const ALLOWED_EMAIL_DOMAIN = "kankouso.com";

export function isAllowedAccount(
  email: string | null | undefined,
  emailVerified: boolean
): boolean {
  return emailVerified && Boolean(email?.endsWith(`@${ALLOWED_EMAIL_DOMAIN}`));
}
