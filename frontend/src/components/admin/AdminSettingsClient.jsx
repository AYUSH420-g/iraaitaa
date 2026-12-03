"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { Power } from "lucide-react";

const EmergencyToggleModal = dynamic(
  () => import("@/components/admin/EmergencyToggleModal"),
  { ssr: false }
);

export default function AdminSettingsClient({ initialSettings }) {
  const [modalOpen, setModalOpen] = useState(false);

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

      <EmergencyToggleModal
        isOpen={modalOpen}
        isSiteOnline={isOnline}
        initialMessage={settings.maintenanceMessage || ""}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
}
