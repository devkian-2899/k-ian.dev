"use client";

import { useEffect, useState, type FormEvent } from "react";

const SAVED_PASSWORD = "unaids-login-password";

function nextPage(manual: boolean): string {
  if (manual) return "/unaids/calendar";
  const from = new URLSearchParams(window.location.search).get("from");
  if (!from || !from.startsWith("/unaids/") || from.startsWith("/unaids/login") || from.includes("//") || from.includes("\\")) {
    return "/unaids/calendar";
  }
  return from;
}

async function submitPassword(password: string): Promise<boolean> {
  const response = await fetch("/unaids/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password }),
  });
  return response.ok;
}

export function LoginForm() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [phase, setPhase] = useState<"check" | "form" | "auto">("check");

  useEffect(() => {
    const saved = window.localStorage.getItem(SAVED_PASSWORD);
    if (!saved) {
      setPhase("form");
      return;
    }
    setPhase("auto");
    let active = true;
    submitPassword(saved)
      .then((ok) => {
        if (!active) return;
        if (!ok) {
          window.localStorage.removeItem(SAVED_PASSWORD);
          setPhase("form");
          setError("Incorrect password.");
          return;
        }
        window.location.assign(nextPage(false));
      })
      .catch(() => {
        if (!active) return;
        setPhase("form");
        setError("Could not sign in. Try again.");
      });
    return () => {
      active = false;
    };
  }, []);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    if (!password) {
      setError("Enter the password.");
      return;
    }
    setPending(true);
    setError("");
    try {
      const ok = await submitPassword(password);
      if (!ok) {
        setError("Incorrect password.");
        setPending(false);
        return;
      }
      window.localStorage.setItem(SAVED_PASSWORD, password);
      window.location.assign("/unaids/calendar");
    } catch {
      setError("Could not sign in. Try again.");
      setPending(false);
    }
  }

  return (
    <main className="unaids-tracker unaids-tracker--login">
      <div className="unaids-login">
        <div className="unaids-login-logos">
          <img src="/images/Unaids.png" alt="UNAIDS" />
          <img src="/images/Icon.png" alt="Dev.Kian" />
        </div>
        <form className="unaids-login-card" onSubmit={onSubmit}>
          <h1 className="unaids-login-title">UNAIDS Web Project</h1>
          {phase !== "form" ? (
            phase === "auto" ? <p className="unaids-login-status">Signing in...</p> : null
          ) : (
            <>
              <input
                className="unaids-login-field"
                type="password"
                name="password"
                autoComplete="current-password"
                placeholder="Password"
                aria-label="Password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                disabled={pending}
                autoFocus
              />
              {error ? <p className="unaids-login-error">{error}</p> : null}
              <button className="unaids-login-submit" type="submit" disabled={pending}>
                {pending ? "Signing in..." : "Login"}
              </button>
            </>
          )}
        </form>
      </div>
    </main>
  );
}
