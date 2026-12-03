"use client";

import { useState } from "react";
import { Ban, Plus, Trash2 } from "lucide-react";
import { adminRequest } from "@/services/adminApi";

const PAGE_SIZE = 6;

export default function AdminBlockedNumbersManager({ initialItems = [] }) {
  const [items, setItems] = useState(initialItems);
  const [page, setPage] = useState(1);
  const [phone, setPhone] = useState("");
  const [reason, setReason] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const totalPages = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const paginatedItems = items.slice(startIndex, startIndex + PAGE_SIZE);

  async function refreshList() {
    const res = await adminRequest("/api/admin/blocked-numbers");
    setItems(res.data || []);
  }

  async function handleAdd(event) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setIsAdding(true);

    try {
      await adminRequest("/api/admin/blocked-numbers", {
        method: "POST",
        body: JSON.stringify({ phone, reason }),
      });
      setPhone("");
      setReason("");
      setPage(1);
      await refreshList();
      setSuccess("Number added to block list.");
    } catch (err) {
      setError(err.message || "Failed to block number");
    } finally {
      setIsAdding(false);
    }
  }

  async function handleRemove(item) {
    setBusyId(item.id);
    setError("");
    setSuccess("");

    try {
      await adminRequest(`/api/admin/blocked-numbers/${item.id}`, {
        method: "DELETE",
      });
      await refreshList();
      setSuccess("Number removed from block list.");
    } catch (err) {
      setError(err.message || "Failed to remove number");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-sans text-lg font-semibold text-gray-900">
            Blocked Numbers
          </h2>
          <p className="mt-0.5 text-xs text-gray-500">
            Phone numbers added here are prevented from sending cart enquiries or
            WhatsApp messages from the storefront.
          </p>
        </div>
      </div>

      {error ? (
        <div
          role="alert"
          className="border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
        >
          {error}
        </div>
      ) : null}

      {success ? (
        <div className="border border-green-200 bg-green-50 px-3 py-2 text-xs text-green-800">
          {success}
        </div>
      ) : null}

      {/* Add Blocked Number Form */}
      <form
        onSubmit={handleAdd}
        className="grid grid-cols-1 gap-3 border border-gray-200 bg-white p-4 sm:grid-cols-12 sm:items-end"
      >
        <div className="sm:col-span-4">
          <label
            htmlFor="block-phone"
            className="block text-xs font-medium text-gray-800"
          >
            Phone / WhatsApp Number *
          </label>
          <input
            id="block-phone"
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="e.g. +91 98765 43210"
            className="mt-1 h-10 w-full border border-gray-300 px-3 text-sm text-gray-900 focus:border-gray-900 focus:outline-none"
          />
        </div>

        <div className="sm:col-span-5">
          <label
            htmlFor="block-reason"
            className="block text-xs font-medium text-gray-800"
          >
            Reason (Optional)
          </label>
          <input
            id="block-reason"
            type="text"
            maxLength={300}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="e.g. Spam enquiries"
            className="mt-1 h-10 w-full border border-gray-300 px-3 text-sm text-gray-900 focus:border-gray-900 focus:outline-none"
          />
        </div>

        <div className="sm:col-span-3">
          <button
            type="submit"
            disabled={isAdding}
            className="inline-flex h-10 w-full items-center justify-center gap-1.5 bg-gray-900 px-4 text-xs font-medium text-white hover:bg-gray-800 disabled:opacity-50"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>{isAdding ? "Blocking..." : "Block Number"}</span>
          </button>
        </div>
      </form>

      {/* Blocked Numbers Table */}
      <div className="overflow-x-auto border border-gray-200 bg-white">
        <table className="w-full divide-y divide-gray-200 text-left text-sm">
          <thead className="bg-gray-50 text-xs font-semibold uppercase tracking-wide text-gray-600">
            <tr>
              <th className="px-4 py-3">Number</th>
              <th className="px-4 py-3">Reason</th>
              <th className="px-4 py-3">Blocked On</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {paginatedItems.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-10 text-center text-gray-500">
                  <div className="flex flex-col items-center gap-2">
                    <Ban className="h-5 w-5 text-gray-400" aria-hidden="true" />
                    <span>No numbers are currently blocked.</span>
                  </div>
                </td>
              </tr>
            ) : (
              paginatedItems.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50/70">
                  <td className="px-4 py-3 font-mono text-xs font-medium text-gray-900">
                    {item.rawPhone || item.phone}
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-600">
                    {item.reason || "—"}
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-500 whitespace-nowrap">
                    {item.createdAt
                      ? new Date(item.createdAt).toLocaleDateString("en-IN")
                      : "—"}
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => handleRemove(item)}
                      className="inline-flex h-8 items-center gap-1 border border-red-200 bg-white px-2.5 text-xs font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Unblock</span>
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 ? (
        <div className="flex flex-wrap items-center justify-between gap-3 border border-gray-200 bg-white px-4 py-3 text-xs text-gray-600">
          <span>
            Showing {startIndex + 1}–
            {Math.min(startIndex + PAGE_SIZE, items.length)} of {items.length}{" "}
            blocked numbers
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="border border-gray-300 bg-white px-3 py-1.5 font-medium text-gray-800 hover:border-gray-900 disabled:opacity-40"
            >
              Previous
            </button>
            <span className="font-medium text-gray-800">
              Page {currentPage} of {totalPages}
            </span>
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="border border-gray-300 bg-white px-3 py-1.5 font-medium text-gray-800 hover:border-gray-900 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
