import { Calendar, MapPin, Ticket, Users } from 'lucide-react';

const CATEGORY_STYLES = {
  concert: 'bg-purple-100 text-purple-800 border-purple-200',
  conference: 'bg-sky-100 text-sky-800 border-sky-200',
  sports: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  theatre: 'bg-amber-100 text-amber-800 border-amber-200',
};

export default function EventCard({ event, onBook }) {
  const isPast = new Date(event.dateTime) <= new Date();
  const isSoldOut = event.seatsAvailable <= 0;
  const isDisabled = isPast || isSoldOut;

  const formattedDate = new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(event.dateTime));

  const badgeClass =
    CATEGORY_STYLES[event.category] || 'bg-slate-100 text-slate-700 border-slate-200';

  let buttonLabel = 'Book Tickets';
  if (isPast) {
    buttonLabel = 'Event Started';
  } else if (isSoldOut) {
    buttonLabel = 'Sold Out';
  }

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md transition-shadow">
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${badgeClass}`}
          >
            {event.category}
          </span>
          <span className="font-mono text-xs font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
            {event.eventCode}
          </span>
        </div>

        <h3 className="text-lg font-bold text-slate-900 leading-snug mb-3">{event.name}</h3>

        <dl className="space-y-2 text-sm text-slate-600">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
            <dd>{formattedDate}</dd>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
            <dd>{event.venue}</dd>
          </div>
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
            <dd
              className={
                isSoldOut
                  ? 'font-semibold text-rose-600'
                  : event.seatsAvailable <= 10
                  ? 'font-semibold text-amber-600'
                  : 'text-slate-700'
              }
            >
              {isSoldOut ? '0 seats left' : `${event.seatsAvailable} seats left`}
            </dd>
          </div>
        </dl>
      </div>

      <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
        <div>
          <span className="text-xs text-slate-500 block">Price per ticket</span>
          <span className="text-xl font-bold text-slate-900">${Number(event.ticketPrice).toFixed(2)}</span>
        </div>

        <button
          type="button"
          disabled={isDisabled}
          onClick={() => onBook(event)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-500 disabled:cursor-not-allowed transition cursor-pointer"
        >
          <Ticket className="w-4 h-4" aria-hidden="true" />
          {buttonLabel}
        </button>
      </div>
    </article>
  );
}
