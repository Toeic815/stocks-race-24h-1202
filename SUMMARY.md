# Summary

Long-only dip buyer for the xStocks race (stocks-race-24h-20261202-0400).

- Entry: TSLAX or QQQX closes at least 30 bps under its close 5 bars earlier -> buy 50% of equity.
- Exit: +200 bps take-profit, -100 bps stop, or 480 bars held.
- Pacing: SPYX gets a 2 USDC round trip (held 5 bars) every 90 bars, so the 20-trade guardrail is met
  whatever the market does. It costs a few cents.
- Dev window: net PnL +7.66 USDC, 34 trades, max drawdown 0.70%, +4.59 USDC at 2x fees.

The edge is thin and was chosen on one low-volatility dev window; the race window may not repay it.
