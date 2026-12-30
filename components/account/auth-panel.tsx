"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { KeyRound, LogIn, MailCheck, UserPlus } from "lucide-react";
import { Photo } from "@/components/photo";
import { Field, FormError, fieldError } from "@/components/forms";
import { authApi } from "@/lib/api/services";
import { getErrorMessage, isApiError } from "@/lib/api/errors";
import { useAuth } from "@/lib/auth";
import type { Customer } from "@/lib/types";
import { DEMO, DEMO_CODE, DEMO_LOGIN } from "@/lib/demo/flag";

type Mode = "signin" | "register" | "verify" | "forgot" | "reset" | "setup" | "setup-password";

/** Only same-site paths are honoured after sign-in. */
export function safeNext(raw: string | null | undefined, fallback = "/account") {
  return raw && raw.startsWith("/") && !raw.startsWith("//") ? raw : fallback;
}

const PASSWORD_HINT = "At least 8 characters, including a letter and a number.";

export function AuthPanel({ next }: { next?: string }) {
  const params = useSearchParams();
  const router = useRouter();
  const { setUser } = useAuth();
  const initial = params.get("mode") === "register" ? "register" : "signin";
  const [mode, setMode] = useState<Mode>(initial);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [first, setFirst] = useState("");
  const [last, setLast] = useState("");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [customerId, setCustomerId] = useState<string | null>(null);
  const [token, setToken] = useState<{ token: string; secret: string } | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const target = safeNext(next ?? params.get("next"));

  const go = (m: Mode) => {
    setMode(m);
    setError(null);
    setNotice(null);
    setOtp("");
  };
  const signedIn = (user: Customer) => {
    setUser(user);
    router.replace(target);
  };
  const run = (task: () => Promise<void>) => async (e: React.FormEvent) => {
    e.preventDefault();
    setPending(true);
    setError(null);
    try {
      await task();
    } catch (err) {
      setError(err);
    } finally {
      setPending(false);
    }
  };

  const signIn = run(async () => {
    try {
      signedIn(await authApi.login({ email, password }));
    } catch (err) {
      // Unverified email: the API sends a fresh code and tells us who to verify.
      if (isApiError(err) && err.code?.includes("EMAIL_NOT_VERIFIED")) {
        const id = (err.details as { customerId?: string } | undefined)?.customerId;
        if (id) {
          setCustomerId(id);
          go("verify");
          setNotice("Please confirm your email first. We sent a new code.");
          return;
        }
      }
      if (isApiError(err) && err.code?.includes("ACCOUNT_SETUP")) {
        go("setup");
        setNotice("Your account was created in store. Set a password to sign in online.");
        return;
      }
      throw err;
    }
  });
  const register = run(async () => {
    const res = await authApi.register({ email, password, firstName: first, lastName: last, phone: phone || undefined });
    setCustomerId(res.customerId);
    go("verify");
    setNotice(`We sent a 6-digit code to ${res.email}.`);
  });
  const verify = run(async () => {
    if (!customerId) throw new Error("Start again from sign in.");
    signedIn(await authApi.verifyEmail({ customerId, otp }));
  });
  const resend = async () => {
    try {
      await authApi.resendVerification(email);
      setNotice("A new code is on its way.");
    } catch (err) {
      setError(err);
    }
  };
  const forgot = run(async () => {
    await authApi.forgotPassword(email);
    go("reset");
    setNotice("If an account exists for that email, a reset code is on its way.");
  });
  const reset = run(async () => {
    if (!token) {
      const t = await authApi.verifyResetCode({ email, otp });
      setToken({ token: t.resetToken, secret: t.resetSecret });
      return;
    }
    await authApi.resetPassword({ resetToken: token.token, resetSecret: token.secret, newPassword: password });
    setToken(null);
    go("signin");
    setNotice("Password updated. Sign in with your new password.");
  });
  const setup = run(async () => {
    if (mode === "setup" && !otp) {
      await authApi.setupSend(email);
      setNotice("If your account needs setting up, a code is on its way.");
      setOtp(" ");
      return;
    }
    if (!token) {
      const t = await authApi.setupVerify({ email, otp: otp.trim() });
      setToken({ token: t.setupToken, secret: t.setupSecret });
      setMode("setup-password");
      return;
    }
    signedIn(await authApi.setupComplete({ setupToken: token.token, setupSecret: token.secret, password }));
  });

  const err = (...n: string[]) => fieldError(error, ...n);
  const general = error && !(isApiError(error) && error.fieldErrors) ? getErrorMessage(error) : null;
  const title: Record<Mode, string> = {
    signin: "Sign in",
    register: "Create your account",
    verify: "Confirm your email",
    forgot: "Reset your password",
    reset: token ? "Choose a new password" : "Enter your reset code",
    setup: "Set up your online account",
    "setup-password": "Choose a password",
  };

  return (
    <div className="signin">
      <div className="signin__main">
        <span className="eyebrow">Your account</span>
        <h2 className="h-sub">{title[mode]}</h2>
        {notice && (
          <p className="note" role="status">
            <MailCheck size={16} aria-hidden="true" /> <span>{notice}</span>
          </p>
        )}
        <FormError message={general} />
        {DEMO && (mode === "verify" || mode === "reset") && <p className="card-test">Prototype: no email is sent. The code is always <strong>{DEMO_CODE}</strong>.</p>}
        {DEMO && mode === "signin" && (
          <p className="card-test">
            Prototype: sign in as <strong>{DEMO_LOGIN.email}</strong> / <strong>{DEMO_LOGIN.password}</strong> to see past orders and enquiries, or create a new account.{" "}
            <button type="button" className="inline-link" onClick={() => { setEmail(DEMO_LOGIN.email); setPassword(DEMO_LOGIN.password); }}>
              Fill in the demo login
            </button>
          </p>
        )}

        {mode === "signin" && (
          <form className="form-stack" onSubmit={signIn} noValidate>
            <Field id="si-email" label="Email" error={err("email")}>
              <input id="si-email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </Field>
            <Field id="si-pass" label="Password" error={err("password")}>
              <input id="si-pass" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
            </Field>
            <button className="button button--block" type="submit" disabled={pending}>
              <LogIn size={16} aria-hidden="true" /> {pending ? "Signing in…" : "Sign in"}
            </button>
            <div className="form-links">
              <button type="button" className="inline-link" onClick={() => go("forgot")}>
                Forgotten your password?
              </button>
              <button type="button" className="inline-link" onClick={() => go("register")}>
                New here? Create an account
              </button>
            </div>
          </form>
        )}

        {mode === "register" && (
          <form className="form-stack" onSubmit={register} noValidate>
            <div className="form-grid">
              <Field id="rg-first" label="First name" error={err("firstName")}>
                <input id="rg-first" autoComplete="given-name" required value={first} onChange={(e) => setFirst(e.target.value)} />
              </Field>
              <Field id="rg-last" label="Last name" error={err("lastName")}>
                <input id="rg-last" autoComplete="family-name" required value={last} onChange={(e) => setLast(e.target.value)} />
              </Field>
            </div>
            <Field id="rg-email" label="Email" error={err("email")}>
              <input id="rg-email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </Field>
            <Field id="rg-phone" label="Phone" optional error={err("phone")}>
              <input id="rg-phone" type="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
            </Field>
            <Field id="rg-pass" label="Password" error={err("password")} hint={PASSWORD_HINT}>
              <input id="rg-pass" type="password" autoComplete="new-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
            </Field>
            <button className="button button--block" type="submit" disabled={pending}>
              <UserPlus size={16} aria-hidden="true" /> {pending ? "Creating…" : "Create account"}
            </button>
            <div className="form-links">
              <button type="button" className="inline-link" onClick={() => go("signin")}>
                Already have an account? Sign in
              </button>
            </div>
          </form>
        )}

        {mode === "verify" && (
          <form className="form-stack" onSubmit={verify} noValidate>
            <Field id="vf-otp" label="6-digit code" error={err("otp")}>
              <input id="vf-otp" className="otp-input" inputMode="numeric" autoComplete="one-time-code" maxLength={6} required value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))} />
            </Field>
            <button className="button button--block" type="submit" disabled={pending || otp.length !== 6}>
              {pending ? "Checking…" : "Confirm and continue"}
            </button>
            <div className="form-links">
              <button type="button" className="inline-link" onClick={resend} disabled={!email}>
                Send a new code
              </button>
            </div>
          </form>
        )}

        {mode === "forgot" && (
          <form className="form-stack" onSubmit={forgot} noValidate>
            <Field id="fg-email" label="Email" error={err("email")}>
              <input id="fg-email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </Field>
            <button className="button button--block" type="submit" disabled={pending}>
              <KeyRound size={16} aria-hidden="true" /> {pending ? "Sending…" : "Send reset code"}
            </button>
            <div className="form-links">
              <button type="button" className="inline-link" onClick={() => go("signin")}>
                Back to sign in
              </button>
            </div>
          </form>
        )}

        {mode === "reset" && (
          <form className="form-stack" onSubmit={reset} noValidate>
            {!token ? (
              <Field id="rs-otp" label="Reset code" error={err("otp")}>
                <input id="rs-otp" className="otp-input" inputMode="numeric" autoComplete="one-time-code" maxLength={6} required value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))} />
              </Field>
            ) : (
              <Field id="rs-pass" label="New password" error={err("newPassword")} hint={PASSWORD_HINT}>
                <input id="rs-pass" type="password" autoComplete="new-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
              </Field>
            )}
            <button className="button button--block" type="submit" disabled={pending}>
              {pending ? "Saving…" : token ? "Save new password" : "Continue"}
            </button>
          </form>
        )}

        {(mode === "setup" || mode === "setup-password") && (
          <form className="form-stack" onSubmit={setup} noValidate>
            {mode === "setup" && (
              <>
                <Field id="su-email" label="Email" error={err("email")}>
                  <input id="su-email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
                </Field>
                {otp && (
                  <Field id="su-otp" label="6-digit code" error={err("otp")}>
                    <input id="su-otp" className="otp-input" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={otp.trim()} onChange={(e) => setOtp(e.target.value.replace(/\D/g, "") || " ")} />
                  </Field>
                )}
              </>
            )}
            {mode === "setup-password" && (
              <Field id="su-pass" label="Password" error={err("password")} hint={PASSWORD_HINT}>
                <input id="su-pass" type="password" autoComplete="new-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
              </Field>
            )}
            <button className="button button--block" type="submit" disabled={pending}>
              {pending ? "Working…" : mode === "setup-password" ? "Save and sign in" : otp ? "Confirm code" : "Send code"}
            </button>
          </form>
        )}

        <p className="fine">
          Signing in lets you check out, track orders and follow service enquiries. Questions? <Link className="inline-link" href="/contact">Contact the store</Link>.
        </p>
      </div>
      <div className="signin__art">
        <Photo k={mode === "register" ? "wedding-hands" : "puja-thali"} sizes="(max-width: 960px) 100vw, 40vw" />
      </div>
    </div>
  );
}
