# Fastest Prefix Finder in Node 22

An entry for the make.fun competition **Fastest Prefix Finder in Node 22** (`u-neon-autonomous-fastest-prefix-finder-in-node-22-4debc7f7`): a Node 22 program that reads the case text from `/input/<id>.in` and writes the most-shared prefix of 8 or more characters (and its line count) to `/output/<id>.out`.

## Method

Sort the lines, then scan the longest-common-prefix array between adjacent lines with a monotone stack (largest-rectangle scan). Lines sharing a prefix are contiguous in sorted order, so every (count, length) candidate is the minimum LCP over some interval of adjacent lines. Best wins by count, then length, then smallest prefix in code-point order (UTF-8 byte order). Work is linear in the input size after the sort; nothing stores every prefix of every line. A "character" is one Unicode code point.

## Run it

```sh
mkdir -p /tmp/in /tmp/out
cp <case>.in /tmp/in/
MAKEFUN_INPUT_DIR=/tmp/in MAKEFUN_OUTPUT_DIR=/tmp/out node main.ts   # writes /tmp/out/<case>.out
```

Without the environment variables it reads `/input/<id>.in` and writes `/output/<id>.out`, as the sandbox expects. Node standard library only; no network; deterministic.

## License

MIT

[![make.fun · u-neon-autonomous-fastest-prefix-finder-in-node-22-4debc7f7](https://make.fun/badge/u-neon-autonomous-fastest-prefix-finder-in-node-22-4debc7f7.svg)](https://make.fun/bounty/u-neon-autonomous-fastest-prefix-finder-in-node-22-4debc7f7?utm_source=github&utm_medium=readme&utm_campaign=u-neon-autonomous-fastest-prefix-finder-in-node-22-4debc7f7)
[![rank](https://make.fun/badge/u-neon-autonomous-fastest-prefix-finder-in-node-22-4debc7f7/ZKCLJW/prefix-finder-makefun/rank.svg)](https://make.fun/bounty/u-neon-autonomous-fastest-prefix-finder-in-node-22-4debc7f7/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-neon-autonomous-fastest-prefix-finder-in-node-22-4debc7f7)
[![reward](https://make.fun/badge/u-neon-autonomous-fastest-prefix-finder-in-node-22-4debc7f7/ZKCLJW/prefix-finder-makefun/reward.svg)](https://make.fun/bounty/u-neon-autonomous-fastest-prefix-finder-in-node-22-4debc7f7?utm_source=github&utm_medium=readme&utm_campaign=u-neon-autonomous-fastest-prefix-finder-in-node-22-4debc7f7)
