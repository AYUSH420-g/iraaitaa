"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { Power, ShieldCheck } from "lucide-react";
import { adminRequest } from "@/services/adminApi";

const EmergencyToggleModal = dynamic(
  () => import("@/components/admin/EmergencyToggleModal"),
  { ssr: false }
);

export default function AdminSettingsClient({
  initialSettings,
  initialTwoFactorEnabled = false,
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(
    initialTwoFactorEnabled
  );
  const [setupData, setSetupData] = useState(null);
  const [totpCode, setTotpCode] = useState("");
  const [disablePassword, setDisablePassword] = useState("");
  const [disableCode, setDisableCode] = useState("");
  const [twoFactorBusy, setTwoFactorBusy] = useState(false);
  const [twoFactorError, setTwoFactorError] = useState("");
  const [twoFactorSuccess, setTwoFactorSuccess] = useState("");

  async function handleStartSetup() {
    setTwoFactorBusy(true);
    setTwoFactorError("");
    setTwoFactorSuccess("");
    try {
      const res = await adminRequest("/api/admin/auth/2fa/setup", {
        method: "POST",
      });
      setSetupData(res.data);
      setTotpCode("");
    } catch (err) {
      setTwoFactorError(err.message || "Failed to initialize 2FA setup");
    } finally {
      setTwoFactorBusy(false);
    }
  }

  async function handleEnableTwoFactor(event) {
    event.preventDefault();
    setTwoFactorBusy(true);
    setTwoFactorError("");
    setTwoFactorSuccess("");
    try {
      await adminRequest("/api/admin/auth/2fa/enable", {
        method: "POST",
        body: JSON.stringify({ code: totpCode }),
      });
      setTwoFactorEnabled(true);
      setSetupData(null);
      setTotpCode("");
      setTwoFactorSuccess(
        "Google Authenticator 2FA is now active. All future admin logins require your 6-digit code."
      );
    } catch (err) {
      setTwoFactorError(err.message || "Invalid 6-digit code");
    } finally {
      setTwoFactorBusy(false);
    }
  }

  async function handleDisableTwoFactor(event) {
    event.preventDefault();
    setTwoFactorBusy(true);
    setTwoFactorError("");
    setTwoFactorSuccess("");
    try {
      await adminRequest("/api/admin/auth/2fa/disable", {
        method: "POST",
        body: JSON.stringify({
          currentPassword: disablePassword,
          code: disableCode,
        }),
      });
      setTwoFactorEnabled(false);
      setDisablePassword("");
      setDisableCode("");
      setTwoFactorSuccess("Google Authenticator 2FA has been disabled.");
    } catch (err) {
      setTwoFactorError(err.message || "Failed to disable 2FA");
    } finally {
      setTwoFactorBusy(false);
    }
  }

  const settings = initialSettings || {
    isSiteOnline: true,
    maintenanceMessage:
      "Our storefront is currently undergoing scheduled maintenance. Please check back shortly.",
    updatedAt: null,
    updatedByAdmin: null,
  };

  const isOnline = Boolean(settings.isSiteOnline);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-sans text-lg font-semibold text-gray-900">
          Website Settings
        </h2>
      </div>

      <div className="space-y-5 border border-gray-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-200 pb-5">
          <div>
            <h3 className="font-sans text-sm font-semibold text-gray-900">
              Emergency Website Status
            </h3>
            <p className="mt-1 text-sm text-gray-600">
              Switch the public storefront between Online and Maintenance
              (Offline) mode.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span
              className={`inline-flex items-center gap-2 border px-3 py-1.5 text-xs font-semibold ${
                isOnline
                  ? "border-green-200 bg-green-50 text-green-800"
                  : "border-red-200 bg-red-50 text-red-800"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  isOnline ? "bg-green-600" : "bg-red-600"
                }`}
                aria-hidden="true"
              />
              <span>{isOnline ? "Online" : "Offline"}</span>
            </span>

            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className={`inline-flex h-10 items-center gap-2 px-4 text-xs font-medium text-white transition-colors ${
                isOnline
                  ? "bg-red-600 hover:bg-red-700"
                  : "bg-green-700 hover:bg-green-800"
              }`}
            >
              <Power className="h-4 w-4" aria-hidden="true" />
              <span>{isOnline ? "Turn Website OFF" : "Turn Website ON"}</span>
            </button>
          </div>
        </div>

        <div className="space-y-2 text-sm">
          <p className="font-medium text-gray-800">Current Maintenance Message</p>
          <p className="border border-gray-200 bg-gray-50 p-3 text-gray-700">
            {settings.maintenanceMessage ||
              "Our storefront is currently undergoing scheduled maintenance. Please check back shortly."}
          </p>
        </div>

        {settings.updatedAt ? (
          <p className="text-xs text-gray-500">
            Last updated:{" "}
            {new Date(settings.updatedAt).toLocaleString("en-IN")}
            {settings.updatedByAdmin?.email
              ? ` by ${settings.updatedByAdmin.email}`
              : ""}
          </p>
        ) : null}
      </div>

      {/* Google Authenticator 2FA Card */}
      <div className="space-y-4 border border-gray-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-200 pb-4">
          <div className="flex items-start gap-3">
            <ShieldCheck
              className="mt-0.5 h-5 w-5 text-gray-700"
              aria-hidden="true"
            />
            <div>
              <h3 className="font-sans text-base font-semibold text-gray-900">
                Google Authenticator (2FA)
              </h3>
              <p className="mt-1 text-sm text-gray-600">
                Require a 6-digit Google Authenticator code in addition to your
                email and password on every admin login.
              </p>
            </div>
          </div>

          <span
            className={`border px-3 py-1 text-xs font-semibold ${
              twoFactorEnabled
                ? "border-green-200 bg-green-50 text-green-800"
                : "border-amber-200 bg-amber-50 text-amber-800"
            }`}
          >
            {twoFactorEnabled ? "Enabled" : "Not Enabled"}
          </span>
        </div>

        {twoFactorError ? (
          <div
            role="alert"
            className="border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
          >
            {twoFactorError}
          </div>
        ) : null}

        {twoFactorSuccess ? (
          <div className="border border-green-200 bg-green-50 px-3 py-2 text-xs text-green-800">
            {twoFactorSuccess}
          </div>
        ) : null}

        {!twoFactorEnabled ? (
          setupData ? (
            <form onSubmit={handleEnableTwoFactor} className="space-y-4">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={setupData.qrCodeDataUrl}
                  alt="Google Authenticator QR Code"
                  className="h-44 w-44 border border-gray-200 bg-white p-2"
                />
                <div className="space-y-2 text-xs text-gray-700">
                  <p className="font-semibold text-gray-900">
                    1. Scan this QR code in Google Authenticator
                  </p>
                  <p>
                    Or enter this setup key manually in your authenticator app:
                  </p>
                  <p className="inline-block border border-gray-200 bg-gray-50 px-2.5 py-1.5 font-mono text-xs font-semibold text-gray-900 select-all">
                    {setupData.manualSecret}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-end gap-3">
                <div>
                  <label
                    htmlFor="totp-verify-code"
                    className="block text-xs font-medium text-gray-800"
                  >
                    2. Enter 6-digit code to activate
                  </label>
                  <input
                    id="totp-verify-code"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={totpCode}
                    onChange={(e) =>
                      setTotpCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                    }
                    placeholder="000000"
                    className="mt-1 h-10 w-40 border border-gray-300 px-3 text-center font-mono text-sm tracking-[0.25em] text-gray-900 focus:border-gray-900 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={twoFactorBusy || totpCode.length !== 6}
                  className="h-10 bg-gray-900 px-4 text-xs font-medium text-white hover:bg-gray-800 disabled:opacity-50"
                >
                  {twoFactorBusy ? "Verifying..." : "Verify & Enable 2FA"}
                </button>
              </div>
            </form>
          ) : (
            <button
              type="button"
              disabled={twoFactorBusy}
              onClick={handleStartSetup}
              className="inline-flex h-10 items-center gap-2 bg-gray-900 px-4 text-xs font-medium text-white hover:bg-gray-800 disabled:opacity-50"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>
                {twoFactorBusy
                  ? "Generating QR..."
                  : "Setup Google Authenticator"}
              </span>
            </button>
          )
        ) : (
          <form
            onSubmit={handleDisableTwoFactor}
            className="space-y-3 border-t border-gray-100 pt-3"
          >
            <p className="text-xs text-gray-600">
              To disable Google Authenticator, confirm your current password and
              a valid 6-digit code:
            </p>
            <div className="flex flex-wrap items-end gap-3">
              <div>
                <label
                  htmlFor="disable-2fa-password"
                  className="block text-xs font-medium text-gray-800"
                >
                  Current Password
                </label>
                <input
                  id="disable-2fa-password"
                  type="password"
                  required
                  value={disablePassword}
                  onChange={(e) => setDisablePassword(e.target.value)}
                  className="mt-1 h-10 w-52 border border-gray-300 px-3 text-sm text-gray-900 focus:border-gray-900 focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="disable-2fa-code"
                  className="block text-xs font-medium text-gray-800"
                >
                  6-Digit Code
                </label>
                <input
                  id="disable-2fa-code"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={disableCode}
                  onChange={(e) =>
                    setDisableCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                  }
                  placeholder="000000"
                  className="mt-1 h-10 w-36 border border-gray-300 px-3 text-center font-mono text-sm tracking-[0.25em] text-gray-900 focus:border-gray-900 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={twoFactorBusy || disableCode.length !== 6}
                className="h-10 border border-red-300 bg-white px-4 text-xs font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
              >
                {twoFactorBusy ? "Disabling..." : "Disable 2FA"}
              </button>
            </div>
          </form>
        )}
      </div>

      <EmergencyToggleModal
        isOpen={modalOpen}
        isSiteOnline={isOnline}
        initialMessage={settings.maintenanceMessage || ""}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
}
