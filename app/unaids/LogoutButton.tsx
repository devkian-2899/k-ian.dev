"use client";

import { useState } from "react";

const SAVED_PASSWORD = "unaids-login-password";

export function UnaidsLogout() {
  const [pending, setPending] = useState(false);

  async function logout() {
    if (pending) return;
    setPending(true);
    window.localStorage.removeItem(SAVED_PASSWORD);
    try {
      await fetch("/unaids/auth/logout", { method: "POST" });
    } catch {
      // The saved password is already gone, so the next visit still asks for login.
    }
    window.location.assign("/unaids/login");
  }

  return (
    <div className="unaids-logout-bar">
      <img className="unaids-logout-mark" src="/images/Icon.png" alt="Dev.Kian" />
      <img className="unaids-logout-word" src="/images/unaidshorizontal.png" alt="UNAIDS" />
      <button type="button" className="unaids-logout" onClick={logout} disabled={pending}>
        Logout
      </button>
    </div>
  );
}
