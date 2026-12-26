# The Catch (working name)

**Problem.** A student has two or three college aid offers. The biggest number isn't always the best offer: loans are listed as "aid", costs are left out, and a scholarship can vanish in year two if grades dip.
**Who.** Students choosing between offers, and the counsellors helping them.
**Idea.** Paste the offers. The page separates money you keep from money you repay, finds the costs and conditions the letter leaves out, and works out the four-year price. For a scholarship with a condition, it doesn't guess your chance of keeping it. It gives the exact tipping point: "Offer A is only cheaper if your chance of keeping the scholarship each year is above 71%."
**Prizes it fits.** College+ division, and GradBuddy's award for decisions about paying for education.
**Not a repeat.** Thin Ice (surprise bills in one month) is the nearest earlier entry. New problem and new code, but a similar way of thinking: both look for the smallest slip that changes the result. Say so in DISCLOSURES.

## Pass marks, set 25 Dec 2026 before any test
1. **Is it real?** An official source must confirm that offer letters commonly hide the net price or present loans as aid. Otherwise drop the idea.
2. **Is the tipping point useful?** On at least 20 made-up but realistic offer pairs, fixed in advance, the condition must be able to change which offer is cheaper in at least 30%. Otherwise drop the headline.
3. **Can it read letters?** On at least 15 published sample letters it wasn't tuned on, it must label at least 90% of money lines correctly (gift, loan, work, cost), and must ask rather than guess when unsure. If it fails, switch to typed-in offers and say so.
4. **Is it new?** Search for tools that already give a tipping point for renewal conditions. If one does, change the angle or drop.

## Changed 25 Dec 2026, 12:25, after marks 1, 2 and 4 and a review
- **New headline: grades, not chances.** "Two Bs becoming Cs in first year makes Offer A the expensive one." Students can't know their "chance of keeping it", so they can't act on 71%.
- **Letter reading dropped** because it isn't new (TuitionFit, College Raptor, Road2College). It was never tested. Pass mark 3 no longer applies. Offers are typed in.
- **Mark 4 met as far as we can tell.** Five searches (one returned nothing) and three tool pages opened on 25 Dec. Nothing found links grades to which offer is cheaper. Say "we found no tool that does this", never "first" or "only".

### How it works, exactly and with no probabilities
1. How many years must the scholarship last for A to stay cheaper than B?
2. Which renewal checks come before that point?
3. From the grades the student expects, what is the smallest grade slip that fails one of those checks? Smallest means fewest letter-grade steps; ties go to the earliest check.

### New pass marks, written before collecting any data
5. **Real rules fit.** Collect 16 merit scholarships from official college pages: amount, renewal rule, published cost, address and date read. Take the first ones found that state all three, and keep every one, including those that don't fit. The model must represent at least 13 of 16 (80%) exactly. Otherwise drop.
6. **It changes real choices.** Order the 16 by college name, and pair each with every other (120 pairs). Losing a scholarship after year one must change which of the two is cheaper in at least 30% of pairs. Otherwise drop the headline.
7. **It's right.** On at least 1,000 random small cases, the grade-slip answer must match trying every combination, with no mismatches.

## Changed 25 Dec 2026, 12:50, while building
- **Mark 5 was not met as written.** We stopped collecting at 7 complete colleges, not 16, because searching was slow. We can't claim "80% of real rules fit". The 7 were kept because their pages gave all three facts, so they are not a fair sample. Rules we saw that don't fit: service hours (Memphis), an award that pays whatever tuition is left (Utah), and a check every term with warnings (Alabama, Tuscaloosa).
- **Mark 6 met on 7 colleges:** 11 of 21 pairs (52%) flip if only the cheaper college's scholarship is lost at its first check. When the same grades count at both colleges, starting from our example grades, only 4 of 21 flip. Always give both numbers.
- **Mark 7 met:** 1,000 random cases match trying every combination.
- **The slip is counted differently now:** courses that come in one whole letter lower, each at most once. Counting single steps gave silly answers, such as one course falling from B- to F.
- **The same grades now count at both colleges.** Our first version ignored that the other scholarship could be lost too.
- **Works in any country:** any currency, US letters or the 10-point scale. Two Indian colleges were added with first-year fees. They aren't part of marks 5 and 6.

## Changed 27 Dec 2026: paste an offer letter
We dropped letter reading on 25 Dec because it wasn't new. We are adding it back because typing every figure is the page's biggest weakness. It is a help for filling in the form, not the headline. Plain code, no AI, no network.

**Written before any parser code and before any test:**
- 14 sample letters in `test/letters.js`. All are made up by us, with invented colleges. None is a real letter. L1 to L7 are for building. H1 to H7 are held back until the parser is finished.
- Eight fields a letter: cost a year, grants kept, scholarship that depends on grades, loans, average needed, credits a year, first check, warning year. That is 56 held-back fields.
- A field is right if it matches the figure we wrote down. If the letter doesn't say, or isn't clear, it is right only when left empty.
- A wrong amount is any money field filled with a figure other than the one we wrote down, including one filled when it should be empty.

**Pass mark 8:** on the held-back letters, at least 85% of fields right (48 of 56) and no wrong amount filled in. The first run is the result, even if we fix things later. We also report stated fields and empty fields apart, because leaving things empty is easy.

This is weaker than mark 3, which asked for 15 published letters. The same AI wrote these letters and the parser, so the score is likely to look better than it would on real letters.

**Result, 27 Dec 2026: mark 8 met on made-up letters.** First run on the held-back letters: 55 of 56 fields right (98.2%), no wrong amount. Stated fields 33 of 34, fields that should be empty 22 of 22. The miss was H2, where the first check is only implied. We left it as it is. The first run is saved in `docs/letters-first-run.txt`.
- The held-back letters were not run until the reader was finished, but the same AI had written them, so this was not a blind test.
- Afterwards we tried more awkward text and found real mistakes: "$4k" was read as 4, the same grant listed twice was added twice, a four-year total in brackets was read as one year, a "Grant Total" line was added to its own parts, a row with no currency sign was skipped so the sum was too small, and the cost of tuition alone was read as the full cost. The 14 letters had missed all of these, so expect more like them in real letters. We fixed these and added tests. The score did not change.
- Still not tested on any real letter.

## Simple rival, planned 27 Dec 2026, before running it
**Question:** does the smallest slip warn of a flip better than a sum anyone can do: expected average minus the minimum average?
**Input:** the 21 pairs of the seven real US colleges, with 100 made-up students each. Each student gets an expected level from 2.6 to 3.9 and four years of 10 courses around it. Then their real grades: every course may come in one letter lower, with a chance per student between 0 and 50%.
**A flip:** at the real grades, the offer that looked cheaper costs more over four years.
**Three warnings, scored on the same students:** price only (never warns), the average gap (smaller means more danger), and our smallest slip (fewer courses means more danger, no slip means none).
**Score:** take one student who flipped and one who didn't. How often does the warning rank the flipped one as more in danger? Ties count half. Price only always scores 50%.
**Mark:** ours must beat the average gap by at least 5 points. One run, seed 27122026. Reported whichever way it goes.
**Known limit:** the students are simulated, and the engine that counts the slip also works out who flipped.

**Result, 27 Dec 2026: mark met.** Smallest slip 96.8%, average gap 78.9%, 105 flips in 2,100 students. One run. Afterwards we added a harder rival that also checks whether losing the scholarship changes the order: 87.7%. Saved in `docs/rival-result.txt`.
