import { LiquidationEvent } from '../hooks/useLiquidations';

interface Props {
  events: LiquidationEvent[];
}

export function LiquidationTable({ events }: Props) {
  return (
    <div className="overflow-x-auto rounded-lg bg-slate-900 shadow-md">
      <table className="min-w-full divide-y divide-slate-700">
        <thead className="bg-slate-800">
          <tr>
            <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wider text-slate-300">
              Time
            </th>
            <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wider text-slate-300">
              Symbol
            </th>
            <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wider text-slate-300">
              Side
            </th>
            <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wider text-slate-300">
              Quantity
            </th>
            <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wider text-slate-300">
              Price
            </th>
            <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wider text-slate-300">
              Notional (USDT)
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800">
          {events.map((event) => (
            <tr key={`${event.symbol}-${event.eventTime}-${event.side}`} className="text-sm">
              <td className="whitespace-nowrap px-4 py-2 text-slate-300">
                {new Date(event.eventTime).toLocaleTimeString()}
              </td>
              <td className="whitespace-nowrap px-4 py-2 font-semibold text-slate-200">{event.symbol}</td>
              <td
                className={`whitespace-nowrap px-4 py-2 font-semibold ${
                  event.side === 'buy' ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {event.side.toUpperCase()}
              </td>
              <td className="whitespace-nowrap px-4 py-2 text-slate-300">
                {event.quantity.toFixed(4)}
              </td>
              <td className="whitespace-nowrap px-4 py-2 text-slate-300">${event.price.toLocaleString()}</td>
              <td className="whitespace-nowrap px-4 py-2 text-slate-100">
                ${event.notional.toLocaleString(undefined, { maximumFractionDigits: 2 })}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
