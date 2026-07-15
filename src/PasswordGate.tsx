import { useEffect, useState, type FormEvent, type ReactNode } from "react";

const SESSION_KEY = "ai-cluster-bom-gate:passed";
const ATTEMPT_KEY = "ai-cluster-bom-gate:fail-count";
const LOCKOUT_KEY = "ai-cluster-bom-gate:locked-until";

const PASSWORD_HASH = "c9a614ee95ff94361657353006b9df890015bc07e6fc427f5c764bba8a3039f9";
const MAX_ATTEMPTS = 5;
const LOCKOUT_MS = 30_000;

function readSessionFlag(): boolean {
  try {
    return sessionStorage.getItem(SESSION_KEY) === "1";
  } catch {
    return false;
  }
}

function writeSessionFlag() {
  try {
    sessionStorage.setItem(SESSION_KEY, "1");
  } catch {
    // sessionStorage 可能不可用(隐私模式),降级为每次刷新都要输入
  }
}

function readNumber(key: string): number {
  try {
    const raw = sessionStorage.getItem(key);
    return raw ? Number(raw) || 0 : 0;
  } catch {
    return 0;
  }
}

function writeNumber(key: string, value: number) {
  try {
    sessionStorage.setItem(key, String(value));
  } catch {
    // ignore
  }
}

async function sha256Hex(text: string): Promise<string> {
  const data = new TextEncoder().encode(text);
  const buf = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(buf))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

type Props = { children: ReactNode };

export function PasswordGate({ children }: Props) {
  const [unlocked, setUnlocked] = useState<boolean>(() => readSessionFlag());
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [cooldown, setCooldown] = useState<number>(() => {
    const until = readNumber(LOCKOUT_KEY);
    if (!until) return 0;
    const left = until - Date.now();
    return left > 0 ? left : 0;
  });

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const id = window.setInterval(() => {
      const until = readNumber(LOCKOUT_KEY);
      const left = until - Date.now();
      if (left <= 0) {
        writeNumber(LOCKOUT_KEY, 0);
        writeNumber(ATTEMPT_KEY, 0);
        setCooldown(0);
        setError(null);
      } else {
        setCooldown(left);
      }
    }, 500);
    return () => window.clearInterval(id);
  }, [cooldown]);

  if (unlocked) {
    return <>{children}</>;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    if (cooldown > 0) {
      setError(`请稍候 ${Math.ceil(cooldown / 1000)} 秒后再试`);
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const hash = await sha256Hex(value);
      if (hash === PASSWORD_HASH) {
        writeSessionFlag();
        writeNumber(ATTEMPT_KEY, 0);
        writeNumber(LOCKOUT_KEY, 0);
        setUnlocked(true);
        return;
      }
      const next = readNumber(ATTEMPT_KEY) + 1;
      writeNumber(ATTEMPT_KEY, next);
      if (next >= MAX_ATTEMPTS) {
        const until = Date.now() + LOCKOUT_MS;
        writeNumber(LOCKOUT_KEY, until);
        setCooldown(LOCKOUT_MS);
        setError(`连续错误次数过多,锁定 ${LOCKOUT_MS / 1000} 秒`);
      } else {
        setError(`密码错误,还可尝试 ${MAX_ATTEMPTS - next} 次`);
      }
      setValue("");
    } finally {
      setSubmitting(false);
    }
  }

  const locked = cooldown > 0;
  const submitLabel = locked
    ? `请稍候 ${Math.ceil(cooldown / 1000)}s`
    : submitting
      ? "验证中..."
      : "进入";

  return (
    <div className="password-gate" role="dialog" aria-modal="true" aria-labelledby="password-gate-title">
      <form className="password-card" onSubmit={handleSubmit} noValidate>
        <p className="eyebrow password-eyebrow">内部使用 · Internal Use</p>
        <h1 id="password-gate-title">智算配置工具</h1>
        <p className="password-hint">本页面仅供项目组成员访问,请输入访问密码。</p>
        <label className="password-label" htmlFor="password-gate-input">
          访问密码
        </label>
        <input
          id="password-gate-input"
          className="password-input"
          type="password"
          autoFocus
          autoComplete="current-password"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          disabled={submitting || locked}
          aria-invalid={error != null}
          aria-describedby={error ? "password-gate-error" : undefined}
        />
        {error && (
          <p id="password-gate-error" className="password-error" role="alert">
            {error}
          </p>
        )}
        <button
          className="password-submit"
          type="submit"
          disabled={submitting || locked || value.length === 0}
        >
          {submitLabel}
        </button>
        <p className="password-footer">忘记密码请联系项目所有者。</p>
      </form>
    </div>
  );
}
