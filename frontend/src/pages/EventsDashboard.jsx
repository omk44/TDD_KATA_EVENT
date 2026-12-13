import { useEffect, useState } from 'react';
import { CalendarDays } from 'lucide-react';
import { bookingsApi, eventsApi } from '../api/client';
import EventCard from '../components/EventCard';
import EventFilters from '../components/EventFilters';
import BookingModal from '../components/BookingModal';

export default function EventsDashboard() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [selectedEvent, setSelectedEvent] = useState(null);

  async function loadUpcomingEvents() {
    setLoading(true);
    setError('');
    try {
      const data = await eventsApi.list();
      setEvents(data.events);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadUpcomingEvents();
  }, []);

  async function handleSearch(filters) {
    setLoading(true);
    setError('');
    try {
      const data = await eventsApi.search(filters);
      setEvents(data.events);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleConfirmBooking(eventId, tickets) {
    const data = await bookingsApi.book(eventId, tickets);
    setEvents((prev) =>
      prev.map((evt) =>
        evt._id === eventId
          ? { ...evt, seatsAvailable: evt.seatsAvailable - tickets }
          : evt
      )
    );
    setStatusMessage(
      `Booking confirmed for ${tickets} ticket${tickets > 1 ? 's' : ''}! Total paid: $${Number(
        data.booking.totalPrice
      ).toFixed(2)}.`
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Upcoming Events</h1>
          <p className="text-sm text-slate-500 mt-1">
            Discover live concerts, conferences, sports matches, and theatre shows
          </p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full bg-indigo-50 border border-indigo-100 px-3.5 py-1.5 text-sm font-medium text-indigo-700 self-start">
          <CalendarDays className="w-4 h-4" aria-hidden="true" />
          <span>{events.length} upcoming events</span>
        </div>
      </div>

      <EventFilters onSearch={handleSearch} onReset={loadUpcomingEvents} />

      {statusMessage && (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 flex items-center justify-between"
        >
          <span>{statusMessage}</span>
          <button
            type="button"
            onClick={() => setStatusMessage('')}
            className="text-emerald-700 hover:underline text-xs font-semibold cursor-pointer"
          >
            Dismiss
          </button>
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

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-64 rounded-2xl border border-slate-200 bg-white p-5 animate-pulse"
            >
              <div className="h-4 w-24 bg-slate-200 rounded mb-4" />
              <div className="h-6 w-3/4 bg-slate-200 rounded mb-4" />
              <div className="space-y-2">
                <div className="h-4 w-1/2 bg-slate-100 rounded" />
                <div className="h-4 w-2/3 bg-slate-100 rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : events.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-base font-semibold text-slate-800">No matching upcoming events found</p>
          <p className="text-sm text-slate-500 mt-1">
            Try adjusting your search filters or check back later for new listings.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {events.map((event) => (
            <EventCard key={event._id} event={event} onBook={setSelectedEvent} />
          ))}
        </div>
      )}

      <BookingModal
        event={selectedEvent}
        onConfirm={handleConfirmBooking}
        onClose={() => setSelectedEvent(null)}
      />
    </div>
  );
}
