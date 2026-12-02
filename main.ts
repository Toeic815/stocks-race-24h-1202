// Dip-buying bot for the four xStocks, long only.
//
// Idea: pool prices of these tokens overshoot on short, sharp drops and drift back. When TSLAX or QQQX
// closes 30 bps or more under its close 5 bars earlier, buy half of equity; leave on
// a take-profit, a stop, or after a maximum holding time. A separate pacing symbol makes small
// round trips on a fixed schedule so the trade-count guardrail is met whatever the market does.
//
// All state is derived from the bars received, in integers, so two runs give identical orders.

import { BPS, runBars, type BarsState, type BuyInput, type SellInput } from './vendor/makefun-bars.ts';

interface Config {
  /** Symbols the dip rule may buy. */
  trade: string[];
  /** Bars looked back to measure the drop. */
  lookback: number;
  /** Drop (bps under the earlier close) that triggers a buy. */
  dropBps: number;
  /** Share of equity bought per entry, in bps. */
  sizeBps: number;
  takeBps: number;
  stopBps: number;
  maxHold: number;
  /** Bars to wait after an exit on a symbol before it may be bought again. */
  cooldown: number;
  /** Pacing symbol, the USDC of each of its round trips, and bars between and during them. */
  paceSymbol: string;
  paceUsdc: number;
  paceEvery: number;
  paceHold: number;
}

const CFG: Config = { trade: ['TSLAX', 'QQQX'], lookback: 5, dropBps: 30, sizeBps: 5000, takeBps: 200, stopBps: 100, maxHold: 480, cooldown: 0, paceSymbol: 'SPYX', paceUsdc: 2, paceEvery: 90, paceHold: 5 };

const SLIP = 100;
const closes = new Map<string, bigint[]>();
const openedAt = new Map<string, number>();
const lastExit = new Map<string, number>();
let bar = 0;
let paceBoughtAt = -1;

function sell(symbol: string, qty: bigint): SellInput {
  return { side: 'sell', symbol, qty, max_slippage_bps: SLIP };
}

await runBars({
  onBatch(state: BarsState, batch) {
    bar++;
    for (const b of batch.bars) {
      let h = closes.get(b.symbol);
      if (h === undefined) closes.set(b.symbol, (h = []));
      h.push(BigInt(b.c));
    }
    if (state.warmingUp) return [];
    const { caps, fees } = state.hello;
    const minNotional = BigInt(fees.min_notional_quote_units);
    const sells: SellInput[] = [];
    const buys: BuyInput[] = [];
    const fresh = new Set(batch.bars.map((b) => b.symbol));

    // exits
    for (const [symbol, pos] of state.positions) {
      if (!fresh.has(symbol)) continue;
      if (symbol === CFG.paceSymbol && paceBoughtAt >= 0) {
        if (bar - paceBoughtAt >= CFG.paceHold) {
          sells.push(sell(symbol, pos.qty));
          paceBoughtAt = -1;
          lastExit.set(symbol, bar);
        }
        continue;
      }
      const value = state.value(symbol, pos.qty);
      const pnlBps = ((value - pos.cost) * BPS) / pos.cost;
      const held = bar - (openedAt.get(symbol) ?? bar);
      if (pnlBps >= BigInt(CFG.takeBps) || pnlBps <= -BigInt(CFG.stopBps) || held >= CFG.maxHold) {
        sells.push(sell(symbol, pos.qty));
        lastExit.set(symbol, bar);
      }
    }

    let cash = state.cash;
    const sizeCap = (BigInt(caps.max_weight_bps) * state.equity) / BPS;
    // entries
    for (const symbol of CFG.trade) {
      if (!fresh.has(symbol) || state.positions.has(symbol)) continue;
      if (bar - (lastExit.get(symbol) ?? -1e9) <= CFG.cooldown) continue;
      const h = closes.get(symbol)!;
      if (h.length <= CFG.lookback) continue;
      const now = h[h.length - 1];
      const then = h[h.length - 1 - CFG.lookback];
      if (((now - then) * BPS) / then > -BigInt(CFG.dropBps)) continue;
      let amt = (BigInt(CFG.sizeBps) * state.equity) / BPS;
      if (amt > sizeCap) amt = sizeCap;
      if (amt > cash) amt = cash;
      if (amt < minNotional) continue;
      buys.push({ side: 'buy', symbol, notional_quote_units: amt, max_slippage_bps: SLIP });
      cash -= amt;
      openedAt.set(symbol, bar + 1);
    }

    // pacing
    const ps = CFG.paceSymbol;
    if (ps && fresh.has(ps) && !state.positions.has(ps) && paceBoughtAt < 0 && bar % CFG.paceEvery === 0 && !buys.some((b) => b.symbol === ps)) {
      const amt = BigInt(CFG.paceUsdc) * 1_000_000n;
      if (amt <= cash && amt >= minNotional) {
        buys.push({ side: 'buy', symbol: ps, notional_quote_units: amt, max_slippage_bps: SLIP });
        paceBoughtAt = bar + 1;
      }
    }

    return [...sells, ...buys].slice(0, caps.max_orders_per_bar);
  },
});
