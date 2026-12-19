"use client";

import { useState } from "react";
import { Calendar, Clock, MapPin, Pencil, Plus, Trash2, X } from "lucide-react";
import { adminRequest } from "@/services/adminApi";
import { revalidateStorefrontPaths } from "@/app/admin/actions";
import AdminPastEventsPanel, {
  MAX_PAST_EVENT_LOCATIONS,
} from "@/components/admin/AdminPastEventsPanel";

const EMPTY_EVENT_FORM = {
  id: null,
  name: "",
  location: "",
  eventDate: "",
  eventTime: "",
  description: "",
  isActive: true,
};

function getTodayDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatReadableDate(dateStr) {
  if (!dateStr) return "—";
  const parsed = new Date(`${dateStr}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(parsed);
}

export default function AdminEventsManager({
  initialEvents = [],
  initialPastEvents = [],
}) {
  const [activeTab, setActiveTab] = useState("upcoming");
  const [events, setEvents] = useState(initialEvents);
  const [pastEvents, setPastEvents] = useState(initialPastEvents);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_EVENT_FORM);
  const [isSaving, setIsSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");
  const [modalError, setModalError] = useState("");

  const todayStr = getTodayDateString();

  async function refreshList() {
    const res = await adminRequest("/api/admin/events");
    setEvents(res.data || []);
  }

  function openCreateModal() {
    setForm({
      ...EMPTY_EVENT_FORM,
      eventDate: todayStr,
    });
    setModalError("");
    setModalOpen(true);
  }

  function openEditModal(eventItem) {
    setForm({
      id: eventItem.id,
      name: eventItem.name || "",
      location: eventItem.location || "",
      eventDate: eventItem.eventDate || "",
      eventTime: eventItem.eventTime || "",
      description: eventItem.description || "",
      isActive: Boolean(eventItem.isActive),
    });
    setModalError("");
    setModalOpen(true);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setModalError("");

    if (!form.name.trim() || !form.location.trim() || !form.eventDate || !form.eventTime.trim()) {
      setModalError("Event name, location, date, and time are required.");
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        location: form.location.trim(),
        eventDate: form.eventDate,
        eventTime: form.eventTime.trim(),
        description: form.description.trim() || null,
        isActive: Boolean(form.isActive),
      };

      const isEdit = Boolean(form.id);
      await adminRequest(
        isEdit ? `/api/admin/events/${form.id}` : "/api/admin/events",
        {
          method: isEdit ? "PATCH" : "POST",
          body: JSON.stringify(payload),
        }
      );

      setModalOpen(false);
      await refreshList();
      await revalidateStorefrontPaths();
    } catch (err) {
      if (err.details?.length) {
        setModalError(
          err.details.map((d) => `${d.field}: ${d.message}`).join(" | ")
        );
      } else {
        setModalError(err.message || "Failed to save event.");
      }
    } finally {
      setIsSaving(false);
    }
  }

  async function handleToggleActive(eventItem) {
    setBusyId(eventItem.id);
    setError("");
    try {
      await adminRequest(`/api/admin/events/${eventItem.id}`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: !eventItem.isActive }),
      });
      await refreshList();
      await revalidateStorefrontPaths();
    } catch (err) {
      setError(err.message || "Failed to update event status.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setBusyId(deleteTarget.id);
    setError("");
    try {
      await adminRequest(`/api/admin/events/${deleteTarget.id}`, {
        method: "DELETE",
      });
      setDeleteTarget(null);
      await refreshList();
      await revalidateStorefrontPaths();
    } catch (err) {
      setError(err.message || "Failed to delete event.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-gray-200 pb-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-sans text-lg font-semibold text-gray-900">
              Events Management
            </h2>
            <p className="text-xs text-gray-500">
              Select whether to manage Upcoming Events or Past Events photo
              galleries.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Event management type"
            className="inline-flex border border-gray-300 bg-white p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "upcoming"}
              onClick={() => setActiveTab("upcoming")}
              className={`px-3.5 py-1.5 text-xs font-medium transition-colors ${
                activeTab === "upcoming"
                  ? "bg-gray-900 text-white"
                  : "text-gray-700 hover:text-gray-900"
              }`}
            >
              Upcoming Events ({events.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "past"}
              onClick={() => setActiveTab("past")}
              className={`px-3.5 py-1.5 text-xs font-medium transition-colors ${
                activeTab === "past"
                  ? "bg-gray-900 text-white"
                  : "text-gray-700 hover:text-gray-900"
              }`}
            >
              Past Events ({pastEvents.length}/{MAX_PAST_EVENT_LOCATIONS})
            </button>
          </div>
        </div>
      </div>

      {activeTab === "past" ? (
        <AdminPastEventsPanel
          pastEvents={pastEvents}
          onPastEventsChange={setPastEvents}
        />
      ) : (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-sans text-base font-semibold text-gray-900">
                Upcoming Events
              </h3>
              <p className="text-xs text-gray-500">
                Manage upcoming jewellery exhibitions, pop-ups, and trunk shows
                displayed on the Upcoming Events page.
              </p>
            </div>

            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex h-9 items-center gap-1.5 bg-gray-900 px-4 text-xs font-medium text-white hover:bg-gray-800"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add Event</span>
            </button>
          </div>

      {error ? (
        <div
          role="alert"
          className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      ) : null}

      <div className="overflow-x-auto border border-gray-200 bg-white">
        <table className="w-full divide-y divide-gray-200 text-left text-sm">
          <thead className="bg-gray-50 text-xs font-semibold uppercase tracking-wide text-gray-600">
            <tr>
              <th className="px-3 py-3">Event Name</th>
              <th className="px-3 py-3">Date &amp; Time</th>
              <th className="px-3 py-3">Location</th>
              <th className="px-3 py-3">Status</th>
              <th className="px-3 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {events.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-3 py-10 text-center text-gray-500">
                  No events created yet. Click &ldquo;Add Event&rdquo; to
                  publish an upcoming event.
                </td>
              </tr>
            ) : (
              events.map((eventItem) => {
                const isUpcoming = eventItem.eventDate >= todayStr;
                const isBusy = busyId === eventItem.id;

                return (
                  <tr key={eventItem.id} className="hover:bg-gray-50/70">
                    <td className="max-w-[240px] px-3 py-3">
                      <p className="font-medium text-gray-900">
                        {eventItem.name}
                      </p>
                      {eventItem.description ? (
                        <p className="mt-0.5 line-clamp-1 text-xs text-gray-500">
                          {eventItem.description}
                        </p>
                      ) : null}
                    </td>

                    <td className="px-3 py-3 whitespace-nowrap text-gray-700">
                      <div className="flex items-center gap-1.5 text-xs font-medium text-gray-900">
                        <Calendar className="h-3.5 w-3.5 text-gray-500" aria-hidden="true" />
                        <span>{formatReadableDate(eventItem.eventDate)}</span>
                      </div>
                      <div className="mt-1 flex items-center gap-1.5 text-xs text-gray-600">
                        <Clock className="h-3.5 w-3.5 text-gray-400" aria-hidden="true" />
                        <span>{eventItem.eventTime}</span>
                      </div>
                    </td>

                    <td className="max-w-[240px] px-3 py-3 text-gray-700">
                      <div className="flex items-start gap-1.5 text-xs">
                        <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gray-500" aria-hidden="true" />
                        <span>{eventItem.location}</span>
                      </div>
                    </td>

                    <td className="px-3 py-3 whitespace-nowrap">
                      <div className="flex flex-wrap gap-1.5">
                        <span
                          className={`inline-block border px-2 py-0.5 text-xs font-medium ${
                            eventItem.isActive
                              ? "border-green-200 bg-green-50 text-green-800"
                              : "border-gray-200 bg-gray-100 text-gray-700"
                          }`}
                        >
                          {eventItem.isActive ? "Active" : "Inactive"}
                        </span>
                        <span
                          className={`inline-block border px-2 py-0.5 text-xs font-medium ${
                            isUpcoming
                              ? "border-amber-200 bg-amber-50 text-amber-800"
                              : "border-gray-200 bg-gray-100 text-gray-600"
                          }`}
                        >
                          {isUpcoming ? "Upcoming" : "Past"}
                        </span>
                      </div>
                    </td>

                    <td className="px-3 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => openEditModal(eventItem)}
                          className="inline-flex h-8 items-center gap-1 border border-gray-300 bg-white px-2.5 text-xs font-medium text-gray-800 hover:border-gray-900 disabled:opacity-50"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Edit</span>
                        </button>

                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleToggleActive(eventItem)}
                          className="inline-flex h-8 items-center border border-gray-300 bg-white px-2.5 text-xs font-medium text-gray-800 hover:border-gray-900 disabled:opacity-50"
                        >
                          {eventItem.isActive ? "Hide" : "Show"}
                        </button>

                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => setDeleteTarget(eventItem)}
                          aria-label={`Delete ${eventItem.name}`}
                          className="inline-flex h-8 items-center border border-red-200 bg-white px-2 text-xs text-red-700 hover:border-red-600 hover:bg-red-50 disabled:opacity-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Create / Edit Event Modal */}
      {modalOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="event-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
        >
          <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto border border-gray-200 bg-white p-6">
            <div className="flex items-center justify-between border-b border-gray-200 pb-3">
              <h3
                id="event-modal-title"
                className="font-sans text-base font-semibold text-gray-900"
              >
                {form.id ? "Edit Event" : "Add Event"}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="flex h-8 w-8 items-center justify-center text-gray-500 hover:text-gray-900"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {modalError ? (
              <div
                role="alert"
                className="mt-4 border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
              >
                {modalError}
              </div>
            ) : null}

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="event-name"
                  className="block text-xs font-medium text-gray-700"
                >
                  Event Name *
                </label>
                <input
                  id="event-name"
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, name: e.target.value }))
                  }
                  placeholder="e.g. Festive Bridal Jewellery Showcase"
                  className="mt-1 h-10 w-full border border-gray-300 px-3 text-sm text-gray-900 focus:border-gray-900 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="event-location"
                  className="block text-xs font-medium text-gray-700"
                >
                  Location *
                </label>
                <input
                  id="event-location"
                  type="text"
                  required
                  value={form.location}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, location: e.target.value }))
                  }
                  placeholder="e.g. Taj Skyline, Sindhu Bhavan Road, Ahmedabad"
                  className="mt-1 h-10 w-full border border-gray-300 px-3 text-sm text-gray-900 focus:border-gray-900 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="event-date"
                    className="block text-xs font-medium text-gray-700"
                  >
                    Event Date *
                  </label>
                  <input
                    id="event-date"
                    type="date"
                    required
                    value={form.eventDate}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, eventDate: e.target.value }))
                    }
                    className="mt-1 h-10 w-full border border-gray-300 px-3 text-sm text-gray-900 focus:border-gray-900 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="event-time"
                    className="block text-xs font-medium text-gray-700"
                  >
                    Event Time *
                  </label>
                  <input
                    id="event-time"
                    type="text"
                    required
                    value={form.eventTime}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, eventTime: e.target.value }))
                    }
                    placeholder="e.g. 11:00 AM – 7:00 PM"
                    className="mt-1 h-10 w-full border border-gray-300 px-3 text-sm text-gray-900 focus:border-gray-900 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="event-description"
                  className="block text-xs font-medium text-gray-700"
                >
                  Description (optional)
                </label>
                <textarea
                  id="event-description"
                  rows={3}
                  maxLength={2000}
                  value={form.description}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, description: e.target.value }))
                  }
                  placeholder="Highlights, featured collections, or appointment notes..."
                  className="mt-1 w-full border border-gray-300 p-3 text-sm text-gray-900 focus:border-gray-900 focus:outline-none"
                />
              </div>

              <label className="inline-flex items-center gap-2 text-sm text-gray-800">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, isActive: e.target.checked }))
                  }
                  className="h-4 w-4 accent-gray-900"
                />
                <span>Visible on Customer Events Page</span>
              </label>

              <div className="flex justify-end gap-2.5 border-t border-gray-200 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="h-9 border border-gray-300 bg-white px-4 text-xs font-medium text-gray-800 hover:border-gray-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="h-9 bg-gray-900 px-4 text-xs font-medium text-white hover:bg-gray-800 disabled:opacity-50"
                >
                  {isSaving
                    ? "Saving..."
                    : form.id
                    ? "Update Event"
                    : "Save Event"}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {/* Delete Confirmation Dialog */}
      {deleteTarget ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-event-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
        >
          <div className="w-full max-w-md border border-gray-200 bg-white p-6">
            <h3
              id="delete-event-title"
              className="font-sans text-base font-semibold text-gray-900"
            >
              Delete Event
            </h3>
            <p className="mt-2 text-sm text-gray-600">
              Are you sure you want to delete{" "}
              <strong className="text-gray-900">{deleteTarget.name}</strong>? It
              will be removed from the customer Events page.
            </p>
            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={busyId === deleteTarget.id}
                className="h-9 border border-gray-300 bg-white px-4 text-xs font-medium text-gray-800 hover:border-gray-900"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={busyId === deleteTarget.id}
                className="h-9 bg-red-600 px-4 text-xs font-medium text-white hover:bg-red-700 disabled:opacity-50"
              >
                {busyId === deleteTarget.id ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
        </div>
      )}
    </div>
  );
}
