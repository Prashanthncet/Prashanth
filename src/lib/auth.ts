/**
 * Admin authentication helpers.
 *
 * Credentials are never stored in plain text: only salted PBKDF2-SHA256 hashes live in the code.
 * NOTE: this is client-side protection for a static site. It stops casual access and
 * brute-force from the UI (lockout + delay), but anyone with the bundle can attempt offline
 * guessing — so use a strong password. Edits only affect the editor's own browser storage.
 */

const BUILT_IN = {
  iterations: 310000,
  salt: '355688160f9b0f4559dee473230d4854',
  emailHash: 'aa8770a97abf867fed691ed94035e816c598915d911eec66ef9741c20e8114f4',
  passwordHash: '993c78ea9abbab868d36a9d5fe034f19b7e6a8b8d6fb846bc9f3396139c30031',
};

const OVERRIDE_KEY = 'admin_pw_override_v1';
const ATTEMPT_KEY = 'admin_login_attempts_v1';
const SESSION_KEY = 'admin_session_v1';

export const MAX_ATTEMPTS = 5;
export const LOCK_MS = 5 * 60 * 1000;
export const SESSION_MS = 30 * 60 * 1000;
export const MIN_PASSWORD_LENGTH = 10;

interface Override {
  iterations: number;
  salt: string;
  passwordHash: string;
}

const enc = new TextEncoder();
const toHex = (buf: ArrayBuffer) => Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');
const fromHex = (hex: string) => new Uint8Array((hex.match(/../g) ?? []).map((h) => parseInt(h, 16)));

async function pbkdf2(secret: string, saltHex: string, iterations: number): Promise<string> {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: fromHex(saltHex), iterations }, key, 256);
  return toHex(bits);
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

const sleep = (ms: number) => new Promise((r) => window.setTimeout(r, ms));

function readOverride(): Override | null {
  try {
    const raw = localStorage.getItem(OVERRIDE_KEY);
    return raw ? (JSON.parse(raw) as Override) : null;
  } catch {
    return null;
  }
}

/* ---------- lockout ---------- */
interface Attempts { count: number; lockUntil: number }
function readAttempts(): Attempts {
  try {
    return { count: 0, lockUntil: 0, ...(JSON.parse(localStorage.getItem(ATTEMPT_KEY) ?? '{}') as Partial<Attempts>) };
  } catch {
    return { count: 0, lockUntil: 0 };
  }
}
const writeAttempts = (a: Attempts) => localStorage.setItem(ATTEMPT_KEY, JSON.stringify(a));

/** Milliseconds of lockout remaining (0 when not locked). */
export function lockRemaining(): number {
  const { lockUntil } = readAttempts();
  return Math.max(0, lockUntil - Date.now());
}

export type LoginResult = { ok: true } | { ok: false; error: string; lockedMs?: number };

export async function verifyLogin(email: string, password: string): Promise<LoginResult> {
  const locked = lockRemaining();
  if (locked > 0) return { ok: false, error: 'Too many failed attempts.', lockedMs: locked };

  // Always compute both hashes so timing doesn't reveal which field was wrong.
  const override = readOverride();
  const [emailHash, passwordHash] = await Promise.all([
    pbkdf2('em:' + email.trim().toLowerCase(), BUILT_IN.salt, BUILT_IN.iterations),
    override
      ? pbkdf2('pw:' + password, override.salt, override.iterations)
      : pbkdf2('pw:' + password, BUILT_IN.salt, BUILT_IN.iterations),
  ]);
  const expectedPw = override ? override.passwordHash : BUILT_IN.passwordHash;
  const ok = safeEqual(emailHash, BUILT_IN.emailHash) && safeEqual(passwordHash, expectedPw);

  if (ok) {
    writeAttempts({ count: 0, lockUntil: 0 });
    return { ok: true };
  }
  await sleep(700);
  const a = readAttempts();
  const count = a.count + 1;
  if (count >= MAX_ATTEMPTS) {
    writeAttempts({ count: 0, lockUntil: Date.now() + LOCK_MS });
    return { ok: false, error: 'Too many failed attempts.', lockedMs: LOCK_MS };
  }
  writeAttempts({ count, lockUntil: 0 });
  return { ok: false, error: `Invalid email or password. ${MAX_ATTEMPTS - count} attempt${MAX_ATTEMPTS - count === 1 ? '' : 's'} left.` };
}

/** Verify the current password and replace it with a new one (stored as a salted hash only). */
export async function changePassword(current: string, next: string): Promise<{ ok: boolean; error?: string }> {
  if (next.length < MIN_PASSWORD_LENGTH) return { ok: false, error: `Use at least ${MIN_PASSWORD_LENGTH} characters.` };
  const override = readOverride();
  const currentHash = override
    ? await pbkdf2('pw:' + current, override.salt, override.iterations)
    : await pbkdf2('pw:' + current, BUILT_IN.salt, BUILT_IN.iterations);
  if (!safeEqual(currentHash, override ? override.passwordHash : BUILT_IN.passwordHash)) {
    await sleep(700);
    return { ok: false, error: 'Current password is incorrect.' };
  }
  const salt = toHex(crypto.getRandomValues(new Uint8Array(16)).buffer);
  const iterations = BUILT_IN.iterations;
  const passwordHash = await pbkdf2('pw:' + next, salt, iterations);
  localStorage.setItem(OVERRIDE_KEY, JSON.stringify({ iterations, salt, passwordHash } satisfies Override));
  return { ok: true };
}

export function passwordStrength(pw: string): { score: 0 | 1 | 2 | 3 | 4; label: string } {
  let s = 0;
  if (pw.length >= MIN_PASSWORD_LENGTH) s++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) s++;
  if (/\d/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  const score = Math.min(4, s) as 0 | 1 | 2 | 3 | 4;
  return { score, label: ['Too weak', 'Weak', 'Fair', 'Good', 'Strong'][score] };
}

/* ---------- session (tab-scoped, idle timeout) ---------- */
export function startSession(): void {
  sessionStorage.setItem(SESSION_KEY, String(Date.now() + SESSION_MS));
}
export function touchSession(): void {
  if (hasSession()) sessionStorage.setItem(SESSION_KEY, String(Date.now() + SESSION_MS));
}
export function hasSession(): boolean {
  return Number(sessionStorage.getItem(SESSION_KEY) ?? 0) > Date.now();
}
export function endSession(): void {
  sessionStorage.removeItem(SESSION_KEY);
}
