import { useEffect, useState } from 'react';
import { Pencil, PlusCircle, Trash2 } from 'lucide-react';
import { eventsApi } from '../api/client';

const EMPTY_FORM = {
  eventCode: '',
  name: '',
  venue: '',
  category: 'concert',
  dateTime: '',
  ticketPrice: '50',
  seatsAvailable: '100',
};

function toLocalDateTimeInput(isoString) {
  if (!isoString) return '';
  const d = new Date(isoString);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export default function AdminEventsPage() {
  const [events, setEvents] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [seatInputs, setSeatInputs] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  async function loadAllEvents() {
    setLoading(true);
    setError('');
    try {
      const data = await eventsApi.list(true);
      setEvents(data.events);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAllEvents();
  }, []);

  function updateForm(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function startEdit(event) {
    setEditingId(event._id);
    setForm({
      eventCode: event.eventCode,
      name: event.name,
      venue: event.venue,
      category: event.category,
      dateTime: toLocalDateTimeInput(event.dateTime),
      ticketPrice: String(event.ticketPrice),
      seatsAvailable: String(event.seatsAvailable),
    });
    setError('');
    setStatusMessage('');
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(EMPTY_FORM);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setStatusMessage('');
    setSaving(true);

    const payload = {
      eventCode: form.eventCode.trim(),
      name: form.name.trim(),
      venue: form.venue.trim(),
      category: form.category,
      dateTime: new Date(form.dateTime).toISOString(),
      ticketPrice: Number(form.ticketPrice),
      seatsAvailable: Number(form.seatsAvailable),
    };

    try {
      if (editingId) {
        const data = await eventsApi.update(editingId, payload);
        setEvents((prev) => prev.map((ev) => (ev._id === editingId ? data.event : ev)));
        setStatusMessage(`Updated event ${data.event.eventCode}.`);
        setEditingId(null);
      } else {
        const data = await eventsApi.create(payload);
        setEvents((prev) => [...prev, data.event]);
        setStatusMessage(`Created event ${data.event.eventCode}.`);
      }
      setForm(EMPTY_FORM);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(event) {
    setError('');
    setStatusMessage('');
    try {
      await eventsApi.remove(event._id);
      setEvents((prev) => prev.filter((ev) => ev._id !== event._id));
      setStatusMessage(`Deleted event ${event.eventCode}.`);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleAddSeats(event) {
    setError('');
    setStatusMessage('');
    const amount = Number(seatInputs[event._id] ?? 25);
    try {
      const data = await eventsApi.addSeats(event._id, amount);
      setEvents((prev) => prev.map((ev) => (ev._id === event._id ? data.event : ev)));
      setStatusMessage(`Added ${amount} seats to ${event.eventCode}.`);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Admin Event Studio</h1>
        <p className="text-sm text-slate-500 mt-1">
          Create new events, edit details, allocate extra seats, or remove listings
        </p>
      </div>

      {statusMessage && (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"
        >
          {statusMessage}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {error}
        </div>
      )}

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
          <PlusCircle className="w-5 h-5 text-indigo-600" aria-hidden="true" />
          {editingId ? 'Update Event' : 'Add New Event'}
        </h2>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label htmlFor="admin-code" className="block text-xs font-semibold text-slate-600 mb-1">
              Event code *
            </label>
            <input
              id="admin-code"
              type="text"
              required
              value={form.eventCode}
              onChange={(e) => updateForm('eventCode', e.target.value)}
              placeholder="EVT-701"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>

          <div>
            <label htmlFor="admin-name" className="block text-xs font-semibold text-slate-600 mb-1">
              Event name *
            </label>
            <input
              id="admin-name"
              type="text"
              required
              value={form.name}
              onChange={(e) => updateForm('name', e.target.value)}
              placeholder="Summer Rock Festival"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>

          <div>
            <label htmlFor="admin-venue" className="block text-xs font-semibold text-slate-600 mb-1">
              Venue *
            </label>
            <input
              id="admin-venue"
              type="text"
              required
              value={form.venue}
              onChange={(e) => updateForm('venue', e.target.value)}
              placeholder="Central Stadium"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>

          <div>
            <label htmlFor="admin-category" className="block text-xs font-semibold text-slate-600 mb-1">
              Category *
            </label>
            <select
              id="admin-category"
              value={form.category}
              onChange={(e) => updateForm('category', e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
            >
              <option value="concert">Concert</option>
              <option value="conference">Conference</option>
              <option value="sports">Sports</option>
              <option value="theatre">Theatre</option>
            </select>
          </div>

          <div>
            <label htmlFor="admin-datetime" className="block text-xs font-semibold text-slate-600 mb-1">
              Date &amp; Time *
            </label>
            <input
              id="admin-datetime"
              type="datetime-local"
              required
              value={form.dateTime}
              onChange={(e) => updateForm('dateTime', e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="admin-price" className="block text-xs font-semibold text-slate-600 mb-1">
                Ticket price ($) *
              </label>
              <input
                id="admin-price"
                type="number"
                min="0"
                step="0.01"
                required
                value={form.ticketPrice}
                onChange={(e) => updateForm('ticketPrice', e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>

            <div>
              <label htmlFor="admin-seats" className="block text-xs font-semibold text-slate-600 mb-1">
                Initial seats *
              </label>
              <input
                id="admin-seats"
                type="number"
                min="0"
                step="1"
                required
                value={form.seatsAvailable}
                onChange={(e) => updateForm('seatsAvailable', e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>
          </div>

          <div className="sm:col-span-2 lg:col-span-3 flex items-center justify-end gap-2.5 pt-2">
            {editingId && (
              <button
                type="button"
                onClick={cancelEdit}
                className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel Edit
              </button>
            )}
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 cursor-pointer"
            >
              {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Event'}
            </button>
          </div>
        </form>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="text-lg font-bold text-slate-900">Manage Events ({events.length})</h2>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Loading events...</div>
        ) : events.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">No events created yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">Code</th>
                  <th className="px-4 py-3">Event</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Seats</th>
                  <th className="px-4 py-3">Add Seats</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {events.map((event) => (
                  <tr key={event._id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-700">
                      {event.eventCode}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900">{event.name}</div>
                      <div className="text-xs text-slate-500">{event.venue}</div>
                    </td>
                    <td className="px-4 py-3 capitalize text-slate-700">{event.category}</td>
                    <td className="px-4 py-3 font-medium text-slate-900">
                      ${Number(event.ticketPrice).toFixed(2)}
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      {event.seatsAvailable}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <input
                          type="number"
                          min="1"
                          step="1"
                          aria-label={`Add seats for ${event.eventCode}`}
                          value={seatInputs[event._id] ?? 25}
                          onChange={(e) =>
                            setSeatInputs((prev) => ({ ...prev, [event._id]: e.target.value }))
                          }
                          className="w-20 rounded-lg border border-slate-300 px-2 py-1 text-xs text-slate-900"
                        />
                        <button
                          type="button"
                          onClick={() => handleAddSeats(event)}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                        >
                          + Seats
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => startEdit(event)}
                          aria-label={`Edit ${event.eventCode}`}
                          className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(event)}
                          aria-label={`Delete ${event.eventCode}`}
                          className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
