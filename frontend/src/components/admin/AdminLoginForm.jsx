"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Lock, ShieldCheck } from "lucide-react";
import { adminLogin } from "@/services/adminApi";

export default function AdminLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [totpCode, setTotpCode] = useState("");
  const [requiresTotp, setRequiresTotp] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      await adminLogin(email, password, requiresTotp ? totpCode : "");
      router.push("/admin");
      router.refresh();
    } catch (err) {
      if (err?.code === "TOTP_REQUIRED") {
        setRequiresTotp(true);
        setError("");
      } else {
        setError(err.message || "Invalid email or password");
      }
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-4">
      {error ? (
        <div
          role="alert"
          className="border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
        >
          {error}
        </div>
      ) : null}

      {!requiresTotp ? (
        <>
          <div>
            <label
              htmlFor="admin-email"
              className="block text-sm font-medium text-gray-800"
            >
              Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@example.com"
              className="mt-1.5 h-10 w-full border border-gray-300 bg-white px-3 text-sm text-gray-900 placeholder:text-gray-400 focus:border-gray-900 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-sm font-medium text-gray-800"
            >
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="mt-1.5 h-10 w-full border border-gray-300 bg-white px-3 text-sm text-gray-900 placeholder:text-gray-400 focus:border-gray-900 focus:outline-none"
            />
          </div>
        </>
      ) : (
        <div className="space-y-3">
          <div className="border border-gray-200 bg-gray-50 p-3 text-xs text-gray-700">
            <p className="font-medium text-gray-900">
              Google Authenticator Verification
            </p>
            <p className="mt-1">
              Enter the 6-digit code from your Google Authenticator app for{" "}
              <span className="font-medium">{email}</span>.
            </p>
          </div>

          <div>
            <label
              htmlFor="admin-totp"
              className="block text-sm font-medium text-gray-800"
            >
              6-Digit Authenticator Code
            </label>
            <input
              id="admin-totp"
              type="text"
              inputMode="numeric"
              pattern="\d{6}"
              maxLength={6}
              required
              autoFocus
              autoComplete="one-time-code"
              value={totpCode}
              onChange={(e) =>
                setTotpCode(e.target.value.replace(/\D/g, "").slice(0, 6))
              }
              placeholder="000000"
              className="mt-1.5 h-11 w-full border border-gray-300 bg-white px-3 text-center font-mono text-lg tracking-[0.35em] text-gray-900 placeholder:text-gray-400 focus:border-gray-900 focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => {
              setRequiresTotp(false);
              setTotpCode("");
              setError("");
            }}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to email &amp; password</span>
          </button>
        </div>
      )}

      <button
        type="submit"
        disabled={isSubmitting || (requiresTotp && totpCode.length !== 6)}
        className="flex h-10 w-full items-center justify-center gap-2 bg-gray-900 px-4 text-sm font-medium text-white transition-colors hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {requiresTotp ? (
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Lock className="h-4 w-4" aria-hidden="true" />
        )}
        <span>
          {isSubmitting
            ? "Verifying..."
            : requiresTotp
            ? "Verify & Sign In"
            : "Sign In"}
        </span>
      </button>
    </form>
  );
}
