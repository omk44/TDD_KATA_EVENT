import { useEffect, useState } from 'react';
import { Calendar, CheckCircle2, MapPin, Ticket, XCircle } from 'lucide-react';
import { bookingsApi } from '../api/client';

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancellingId, setCancellingId] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  useEffect(() => {
    bookingsApi
      .myBookings()
      .then((data) => setBookings(data.bookings))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  async function handleCancel(bookingId) {
    setError('');
    setStatusMessage('');
    setCancellingId(bookingId);
    try {
      const data = await bookingsApi.cancel(bookingId);
      setBookings((prev) =>
        prev.map((item) => (item._id === bookingId ? data.booking : item))
      );
      setStatusMessage('Booking cancelled and seats returned to event availability.');
    } catch (err) {
      setError(err.message);
    } finally {
      setCancellingId('');
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">My Bookings</h1>
        <p className="text-sm text-slate-500 mt-1">
          View your ticket history or cancel confirmed upcoming bookings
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

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="h-28 rounded-2xl border border-slate-200 bg-white p-5 animate-pulse"
            />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-base font-semibold text-slate-800">No bookings yet</p>
          <p className="text-sm text-slate-500 mt-1">
            Explore upcoming events on the dashboard to reserve your seats.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => {
            const eventExists = Boolean(booking.event);
            const eventStarted =
              !eventExists || new Date(booking.event.dateTime) <= new Date();
            const canCancel = booking.status === 'confirmed' && !eventStarted;

            const bookedAtLabel = new Intl.DateTimeFormat('en-US', {
              dateStyle: 'medium',
              timeStyle: 'short',
            }).format(new Date(booking.bookedAt));

            const eventDateLabel = eventExists
              ? new Intl.DateTimeFormat('en-US', {
                  dateStyle: 'medium',
                  timeStyle: 'short',
                }).format(new Date(booking.event.dateTime))
              : 'Event removed';

            return (
              <article
                key={booking._id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="text-lg font-bold text-slate-900">
                      {booking.event?.name || 'Event unavailable'}
                    </h2>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                        booking.status === 'confirmed'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {booking.status === 'confirmed' ? (
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      {booking.status}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-600">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="w-4 h-4 text-slate-400" aria-hidden="true" />
                      {eventDateLabel}
                    </span>
                    {booking.event?.venue && (
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="w-4 h-4 text-slate-400" aria-hidden="true" />
                        {booking.event.venue}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1.5">
                      <Ticket className="w-4 h-4 text-slate-400" aria-hidden="true" />
                      {booking.tickets} ticket{booking.tickets > 1 ? 's' : ''}
                    </span>
                  </div>

                  <p className="text-xs text-slate-400">Booked on {bookedAtLabel}</p>
                </div>

                <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3 pt-3 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                  <div className="sm:text-right">
                    <span className="text-xs text-slate-500 block">Total Paid</span>
                    <span className="text-lg font-bold text-slate-900">
                      ${Number(booking.totalPrice).toFixed(2)}
                    </span>
                  </div>

                  {canCancel && (
                    <button
                      type="button"
                      disabled={cancellingId === booking._id}
                      onClick={() => handleCancel(booking._id)}
                      className="rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-60 cursor-pointer"
                    >
                      {cancellingId === booking._id ? 'Cancelling...' : 'Cancel Booking'}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
