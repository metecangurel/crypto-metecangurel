import { useLiquidations } from './hooks/useLiquidations';
import { LiquidationTable } from './components/LiquidationTable';

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000';

function App() {
  const { events } = useLiquidations(API_URL);

  return (
    <div className="min-h-screen bg-slate-950 p-6 text-slate-100">
      <header className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Crypto Analytics Ops Console</h1>
          <p className="text-slate-400">
            Real-time Binance futures liquidation feed streamed from the Node.js backend.
          </p>
        </div>
        <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-sm font-semibold text-emerald-300">
          Live
        </span>
      </header>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Latest Liquidations</h2>
        <LiquidationTable events={events} />
      </section>
    </div>
  );
}

export default App;
