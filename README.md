[![make.fun · u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)
[![rank](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/fengzhengshi-max/wordfreq-d14pm/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)
[![reward](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/fengzhengshi-max/wordfreq-d14pm/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)

# Fastest Top-10 Word Frequency Sprint in Node

Entry for the make.fun $2 bounty: given ASCII text of lowercase words
(a-z) separated by whitespace, output the 10 most frequent words as
`<word> <count>`, sorted by count descending, then word lexicographically
ascending. Fewer than 10 distinct words outputs all of them.

## How it runs

`node main.ts` (Node 22, standard library only). In grading it reads the
only file in `/input/<id>.in` and writes `/output/<id>.out`. Locally,
with no `/input`, it falls back to stdin/stdout:

```sh
printf 'beta alpha beta gamma alpha beta\ndelta alpha\n' | node main.ts
# alpha 3
# beta 3
# delta 1
# gamma 1
```

## Approach

- Single pass over the raw bytes; a word is a maximal run of `a`-`z`, so
  spaces, tabs, LFs, CRs and runs of them are all just separators, and a
  word at EOF with no trailing whitespace still counts.
- Words up to 11 letters are packed into one exact integer key
  (base 27, digits 1-26, so length is encoded) and counted in a custom
  open-addressing hash table (typed arrays, linear probing) — no string
  allocation or string hashing per occurrence.
- Longer words (hidden tests go to 3,000 letters) are counted in a `Map`
  keyed by the full word, so hash-collision words and `constructor`
  count correctly.
- Top 10 by partial selection over the distinct words only: a candidate
  must beat the current 10th by count, or tie it and come first
  lexicographically; ties at 10th place keep the lexicographically
  smallest words.

## License

MIT
