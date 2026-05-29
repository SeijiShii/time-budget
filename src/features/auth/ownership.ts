/**
 * 所有者チェック(SEC-001)。Clerk 非依存の純ロジック。
 * 設計: docs/_shared/auth/001__shared_auth_SPEC.md
 * 実 Clerk セッション → userId 抽出は requireUserId(Vercel handler 側、実 SDK)で行い、
 * 本ヘルパは「取得済み userId と resource の userId 照合」を担う(テスト可能な核)。
 */

export class NotFoundError extends Error {
  constructor(msg = 'not_found') {
    super(msg);
    this.name = 'NotFoundError';
  }
}

/**
 * resource が currentUserId の所有でなければ NotFoundError(存在を漏らさない、SEC-001)。
 * resource が null/undefined(存在しない)でも NotFoundError。
 */
export function requireOwner<T extends { userId: string }>(
  resource: T | null | undefined,
  currentUserId: string,
): T {
  if (!resource || resource.userId !== currentUserId) {
    throw new NotFoundError();
  }
  return resource;
}

/** 認証必須操作(支援等)で匿名ゲストを弾く。匿名ゲスト userId は接頭辞 `guest_`。 */
export function isGuest(userId: string): boolean {
  return userId.startsWith('guest_');
}

export class AuthRequiredError extends Error {
  constructor(msg = 'auth_required') {
    super(msg);
    this.name = 'AuthRequiredError';
  }
}

/** 支援(課金)等、本人特定が要る操作でゲストなら例外。 */
export function requireSignedIn(userId: string): string {
  if (isGuest(userId)) throw new AuthRequiredError();
  return userId;
}
