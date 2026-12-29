# The Catch

Two college offers. One looks cheaper because of a scholarship, and the scholarship depends on your grades. The Catch shows how small a slip makes it the expensive one.

**Try it:** https://anishmanchanda.github.io/hack-cosmo-hacks-2026/

**Video:** https://youtu.be/45C_qQ7S-BM

Example from the page: Mississippi State is $10,200 cheaper than Arkansas over four years, until 3 of 10 first-year courses come in one letter lower. Then it costs $46,800 more.

In India, BML Munjal with its top scholarship is ₹4,80,000 cheaper than Bennett over four years, at first-year fees. But BML Munjal's needs an 8.5 average and Bennett's needs 8. From a 9.0 average, 6 of 10 courses coming in one letter lower makes BML Munjal ₹7,80,000 dearer.

## What it does
1. You paste the text of an offer letter, type the figures in, or load one of nine real colleges, seven in the US and two in India. Any currency works, with US letter grades or the 10-point scale used in India.
2. You type the grades you expect.
3. It finds the fewest courses that, each one letter lower, make the cheaper offer cost more. The same grades count at both colleges, so a slip can cost you both scholarships.
4. Press any grade to try it yourself. Prices and yearly checks update straight away.

It handles a minimum average, a minimum number of credits a year, a first check after year one or two, and a warning year.

## Pasting a letter
The page looks for eight things: yearly cost of attendance, grants you keep, the scholarship that depends on grades, loans, the average you need, credits a year, the first check and a warning year.

- Each filled field shows the exact words it came from. You can edit every field.
- If something is missing or unclear, the field stays empty and the page says why. The result also says when an empty field counts as 0.
- Amounts are doubled only when the letter says per semester.
- Loans go in their own field. Work-study is shown but not counted.
- It uses fixed rules in `src/letter.js`. There is no AI, and the letter never leaves your browser.

## Why
A US government report estimated that 91% of colleges leave out or understate what students will really pay in their aid offers ([GAO-23-104708](https://www.gao.gov/products/gao-23-104708)). The tools we found compare prices. We found none that links your grades to which offer is cheaper.

## How it works
`src/engine.js` goes through college one year at a time. For each year it works out every total the grades could add up to if some courses came in a letter lower, and keeps the fewest courses needed to reach each one. After each yearly check it records which scholarships survive. At the end it picks the smallest slip where the cheaper offer costs more. Grade sums are whole numbers, so sitting exactly on the minimum counts as keeping it.

## What we tested
- 1,000 random cases match a separate check that tries every combination. 534 of them have grade rules at both colleges.
- The seven US colleges make 21 pairs. In 11, losing the cheaper college's scholarship at its first check makes it the dearer one. When the same grades count at both, starting from our example grades (3.27 average), 4 of 21 flip.
- We wrote 14 sample letters ourselves. None is a real letter. We held 7 back until the letter reader was finished. On its first run on those 7 it got 55 of 56 fields right (98.2%) and filled in no wrong amount. Our mark was 85%. It missed one first check.
- Of those 56 fields, 34 were stated in the letters and 22 should be left empty. It got 33 and 22 right.
- That score is probably too kind. The same AI wrote the letters and the reader, so it knew what was in the held-back ones. Real letters will be harder.
- After that run we tried more awkward text and found wrong amounts the 14 letters had missed. For example, a "Grant Total" line was added to its own parts. We fixed the ones we found. The score stayed the same.
- Is the smallest slip a better warning than simply asking how far your average is above the minimum? We tried 2,100 simulated students on the real US pairs; 105 of them ended up with the dearer offer. Shown one of those and one other student, the slip picked the right one 96.8% of the time and the simple average 78.9%. Our mark was 5 points better.
- We then made the simple method smarter, by also checking whether losing the scholarship would change the answer at all. It reached 87.7%. The students are made up, and our own engine decided who flipped, so this is not proof about real students.
- Results are in `docs/rival-result.txt`, `docs/letters-first-run.txt`, `docs/test-output.txt` and `docs/colleges-result.txt`.

## Limits
- The letter reader has not been tried on a real offer letter. It reads pasted text, not photos or PDFs, and only in English. It can still misread a letter, so check each figure.
- It can follow one scholarship with one rule. If two have different rules, it leaves them for you.
- We planned to check 16 US colleges and stopped at 7 that published every figure we needed. They aren't a fair sample.
- Prices stay the same each year, and a lost scholarship stays lost. Fees really do rise at both Indian colleges. We checked their published yearly fees, and the answer stays the same.
- Letters on the 10-point scale differ between colleges. We used O, A+, A, B+, B, C, P and F.
- It doesn't check rules such as service hours, or colleges that check every term.
- No students have tested it yet. It isn't financial advice.

## Run it
You need Python 3 to serve the page, and Node 20 or later for the tests. There's nothing to install.
```
./run.sh     # then open http://localhost:8000
./test.sh
```
Our plan, with the goals we set before testing and the ones we missed, is in `docs/PLAN.md`.
