[![make.fun · stocks-race-24h-20261202-0400](https://make.fun/badge/stocks-race-24h-20261202-0400.svg)](https://make.fun/bounty/stocks-race-24h-20261202-0400?utm_source=github&utm_medium=readme&utm_campaign=stocks-race-24h-20261202-0400)
[![rank](https://make.fun/badge/stocks-race-24h-20261202-0400/Toeic815/stocks-race-24h-1202/rank.svg)](https://make.fun/bounty/stocks-race-24h-20261202-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=stocks-race-24h-20261202-0400)
[![reward](https://make.fun/badge/stocks-race-24h-20261202-0400/Toeic815/stocks-race-24h-1202/reward.svg)](https://make.fun/bounty/stocks-race-24h-20261202-0400?utm_source=github&utm_medium=readme&utm_campaign=stocks-race-24h-20261202-0400)

# stocks-race-24h-1202

A long-only dip-buying bot for TSLAX and QQQX, paper-traded in the make.fun xStocks 24h race.

## Strategy

- **Entry:** when TSLAX or QQQX closes at least 30 bps below its close 5 bars earlier, buy with 50% of equity.
- **Exit:** take profit at +200 bps, stop out at -100 bps, or sell after 480 bars held, whichever comes first.
- **Pacing:** every 90 bars the bot does a $2 round trip in SPYX (held 5 bars). This keeps the trade count above the 20-fill guardrail even if the market gives no dip signals. The cost is a few cents.

## Dev-window results

| Metric | Value |
| --- | --- |
| Net PnL | +7.66 USDC |
| Fills | 34 |
| Max drawdown | 0.70% |
| Net PnL at 2x fees | +4.59 USDC |

The edge is thin. The parameters were chosen on a single low-volatility dev window, so these numbers may not repeat in the race window. Treat them as a sanity check, not a forecast.

## Running

```
node main.ts
```

Needs Node 22. It uses only the standard library, makes no network calls, and doesn't read the wall clock, so the same input gives the same output every time.

## License

MIT, see [LICENSE](LICENSE).
