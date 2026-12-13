import { useEffect, useRef, useState } from 'react';
import { Ticket, X } from 'lucide-react';

export default function BookingModal({ event, onConfirm, onClose }) {
  const dialogRef = useRef(null);
  const pressedOutsideRef = useRef(false);

  const [tickets, setTickets] = useState(1);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (event) {
      setTickets(1);
      setError('');
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [event]);

  if (!event) {
    return <dialog ref={dialogRef} className="hidden" />;
  }

  const parsedTickets = Number(tickets);
  const total =
    Number.isFinite(parsedTickets) && parsedTickets > 0
      ? parsedTickets * event.ticketPrice
      : 0;

  function isOutsideDialog(e) {
    const dialog = dialogRef.current;
    if (!dialog) return false;
    const rect = dialog.getBoundingClientRect();
    return (
      e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom
    );
  }

  function handlePointerDown(e) {
    pressedOutsideRef.current = isOutsideDialog(e);
  }

  function handlePointerUp(e) {
    if (
      !('closedBy' in HTMLDialogElement.prototype) &&
      pressedOutsideRef.current &&
      isOutsideDialog(e)
    ) {
      dialogRef.current?.close();
    }
  }

  function handleDialogClose() {
    if (dialogRef.current) {
      dialogRef.current.returnValue = '';
    }
    onClose();
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    const count = Number(tickets);
    if (!Number.isInteger(count) || count < 1 || count > event.seatsAvailable) {
      setError(`Please enter a whole number between 1 and ${event.seatsAvailable}.`);
      return;
    }

    setSubmitting(true);
    try {
      await onConfirm(event._id, count);
      dialogRef.current?.close();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="booking-dialog-title"
      onClose={handleDialogClose}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
    >
      <div className="flex items-start justify-between gap-4 mb-4">
        <div>
          <h1 id="booking-dialog-title" className="text-xl font-bold text-slate-900">
            Book Tickets
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">{event.name}</p>
        </div>
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label="Close booking dialog"
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-sm space-y-1">
          <div className="flex justify-between text-slate-600">
            <span>Venue</span>
            <span className="font-medium text-slate-900">{event.venue}</span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>Ticket price</span>
            <span className="font-medium text-slate-900">${Number(event.ticketPrice).toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>Seats available</span>
            <span className="font-medium text-slate-900">{event.seatsAvailable}</span>
          </div>
        </div>

        <div>
          <label htmlFor="booking-tickets" className="block text-sm font-medium text-slate-700 mb-1.5">
            Number of tickets
          </label>
          <input
            id="booking-tickets"
            name="tickets"
            type="number"
            min={1}
            max={event.seatsAvailable}
            step={1}
            required
            autoFocus
            value={tickets}
            onChange={(e) => setTickets(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-slate-900"
          />
        </div>

        <div className="flex items-center justify-between rounded-xl bg-indigo-50 border border-indigo-100 px-4 py-3">
          <span className="text-sm font-medium text-indigo-900">Total Price</span>
          <span className="text-xl font-bold text-indigo-700">${total.toFixed(2)}</span>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 cursor-pointer"
          >
            <Ticket className="w-4 h-4" aria-hidden="true" />
            {submitting ? 'Booking...' : 'Confirm Booking'}
          </button>
        </div>
      </form>
    </dialog>
  );
}
