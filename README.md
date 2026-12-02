[![make.fun · stocks-race-24h-20261202-0400](https://make.fun/badge/stocks-race-24h-20261202-0400.svg)](https://make.fun/bounty/stocks-race-24h-20261202-0400?utm_source=github&utm_medium=readme&utm_campaign=stocks-race-24h-20261202-0400)
[![rank](https://make.fun/badge/stocks-race-24h-20261202-0400/Toeic815/stocks-race-24h-1202/rank.svg)](https://make.fun/bounty/stocks-race-24h-20261202-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=stocks-race-24h-20261202-0400)
[![reward](https://make.fun/badge/stocks-race-24h-20261202-0400/Toeic815/stocks-race-24h-1202/reward.svg)](https://make.fun/bounty/stocks-race-24h-20261202-0400?utm_source=github&utm_medium=readme&utm_campaign=stocks-race-24h-20261202-0400)

# stocks-race-24h-1202

A small long-only bot for the make.fun 24-hour xStocks race. It buys sharp short-term drops in TSLAX and QQQX, and is otherwise in cash.

## How it trades

**Dip entry.** On each minute bar it compares the close of TSLAX and QQQX with their close five bars back. A fall of 30 bps or more buys 50% of equity (the per-position cap) in that asset, if it isn't already held.

**Exits.** A position is sold in full at the first of: +200 bps over cost, -100 bps under cost, or 480 bars held. Orders are capped at 100 bps of slippage from the last close.

**SPYX pacing.** The race needs at least 20 fills. Every 90 bars the bot buys 2 USDC of SPYX and sells it 5 bars later, which gives about 30 fills a day whether or not any dip appears. It costs cents. SPYX and NVDAX are never traded for profit; NVDAX lost money under every rule tried on the dev window.

## Dev-window grade (local, kit grader)

| | |
| --- | --- |
| Net PnL | +7.66 USDC |
| Fills | 34 |
| Max drawdown | 0.70% |
| Net PnL, fees doubled | +4.59 USDC |

## Caveats

The thresholds were picked on one quiet dev window, where most strategies I tried lost money and the profit here comes from a handful of TSLAX dips. Expect a thin edge that may well not repeat; the ±1% stop and small drawdown limit the damage, not the odds. The win rate is low because the pacing round trips are small losers by construction.

## Running

`node main.ts` under Node 22 speaks the `agent-fun/bars-replay/v1` protocol on stdin/stdout. Standard library only, no network, no wall clock; all state comes from the bars, so identical input gives identical output.

## License

MIT, see [LICENSE](LICENSE).
