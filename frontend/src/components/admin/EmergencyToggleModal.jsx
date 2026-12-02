"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Power, X } from "lucide-react";
import { adminRequest } from "@/services/adminApi";
import { revalidateStorefrontPaths } from "@/app/admin/actions";

export default function EmergencyToggleModal({
  isOpen,
  isSiteOnline,
  initialMessage = "",
  onClose,
  onSuccess,
}) {
  const router = useRouter();
  const nextStatus = !isSiteOnline;

  const [maintenanceMessage, setMaintenanceMessage] = useState(initialMessage);
  const [requiresPassword, setRequiresPassword] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  async function handleConfirm(event) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const res = await adminRequest("/api/admin/settings/site-status", {
        method: "PATCH",
        body: JSON.stringify({
          isSiteOnline: nextStatus,
          ...(maintenanceMessage.trim()
            ? { maintenanceMessage: maintenanceMessage.trim() }
            : {}),
          ...(requiresPassword && currentPassword
            ? { currentPassword }
            : {}),
        }),
      });

      await revalidateStorefrontPaths();
      onSuccess?.(res.data);
      setRequiresPassword(false);
      setCurrentPassword("");
      onClose();
      router.refresh();
    } catch (err) {
      if (err.code === "RECENT_AUTH_REQUIRED") {
        setRequiresPassword(true);
        setError("Please confirm your admin password to change website status.");
      } else {
        setError(err.message || "Failed to update website status.");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="emergency-toggle-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
    >
      <div className="w-full max-w-md border border-gray-200 bg-white p-6">
        <div className="flex items-center justify-between border-b border-gray-200 pb-3">
          <div className="flex items-center gap-2">
            <Power className="h-4 w-4 text-gray-900" aria-hidden="true" />
            <h3
              id="emergency-toggle-title"
              className="font-sans text-base font-semibold text-gray-900"
            >
              {nextStatus ? "Turn Website ON" : "Turn Website OFF"}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close confirmation dialog"
            className="flex h-8 w-8 items-center justify-center text-gray-600 hover:bg-gray-100"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleConfirm} className="mt-4 space-y-4">
          <p className="text-sm text-gray-700">
            {nextStatus
              ? "Restoring the website to Online will make all public pages and APIs accessible again."
              : "Turning the website Offline will immediately display a 503 maintenance page to public visitors and block public APIs. The admin panel remains accessible."}
          </p>

          {!nextStatus ? (
            <div>
              <label
                htmlFor="modal-maintenance-msg"
                className="block text-xs font-medium text-gray-700"
              >
                Maintenance Message (optional)
              </label>
              <textarea
                id="modal-maintenance-msg"
                rows={2}
                value={maintenanceMessage}
                onChange={(e) => setMaintenanceMessage(e.target.value)}
                placeholder="Our storefront is currently undergoing scheduled maintenance. Please check back shortly."
                className="mt-1 w-full border border-gray-300 p-2.5 text-sm text-gray-900 focus:border-gray-900 focus:outline-none"
              />
            </div>
          ) : null}

          {requiresPassword ? (
            <div>
              <label
                htmlFor="emergency-confirm-password"
                className="block text-xs font-medium text-gray-700"
              >
                Confirm Admin Password *
              </label>
              <input
                id="emergency-confirm-password"
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter your password"
                className="mt-1 h-9 w-full border border-gray-300 px-3 text-sm text-gray-900 focus:border-gray-900 focus:outline-none"
              />
            </div>
          ) : null}

          {error ? (
            <div
              role="alert"
              className="border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
            >
              {error}
            </div>
          ) : null}

          <div className="flex justify-end gap-2.5 border-t border-gray-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="h-9 border border-gray-300 bg-white px-4 text-xs font-medium text-gray-800 hover:border-gray-900"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className={`h-9 px-4 text-xs font-medium text-white disabled:opacity-50 ${
                nextStatus
                  ? "bg-green-700 hover:bg-green-800"
                  : "bg-red-600 hover:bg-red-700"
              }`}
            >
              {isSubmitting
                ? "Updating..."
                : nextStatus
                ? "Confirm Turn ON"
                : "Confirm Turn OFF"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
