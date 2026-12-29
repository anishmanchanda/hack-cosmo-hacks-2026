# Submission text

**Project name:** The Catch
**Tagline:** See how small a grade slip makes your cheaper college offer the expensive one.
**Division:** College+ (undergraduate)
**Built with:** JavaScript, HTML, CSS, Node.js test runner
**Links:** code https://github.com/anishmanchanda/hack-cosmo-hacks-2026, live page https://anishmanchanda.github.io/hack-cosmo-hacks-2026/, video https://youtu.be/45C_qQ7S-BM
**Prize to enter as well:** GradBuddy, Best Overall Project (helps students decide about paying for education). We don't use their API, which the rules say is optional.

## Inspiration
Many scholarships last only while your grades stay above a set average. Offer letters show the first-year price, so it's easy to pick the college that costs more in the end.

## What it does
You paste or type in two offers, then add the grades you expect. When you paste a letter, each filled field shows the exact words it came from, and anything unclear stays empty. The Catch tells you which is cheaper, then finds the fewest courses that, each one letter lower, make it the dearer one. With our example grades, Mississippi State is $10,200 cheaper than Arkansas until 3 courses slip. Then it costs $46,800 more. It works in any currency, with US letters or a 10-point scale, and it comes with published figures from seven US colleges and two in India.

## How we built it
It's a plain web page with no server and no accounts. The search goes year by year, keeps the fewest slipped courses for every possible grade total, and applies each college's rules to the same grades. The letter reader uses fixed rules, with no AI. Claude (Anthropic), an AI tool, suggested the idea, collected the figures from college websites, and wrote the code, the tests and this text. The video's voice is synthetic, made with Google Gemini.

## Challenges
Our first version said "7 grades slip by one step" when it meant one course falling from B- to F. We now count whole letters, once per course. It also forgot that the same bad year could cost you both scholarships. We report two results for the 21 US pairs. If only the cheaper college's scholarship is lost, 11 flip. If the same grades count at both and each course drops by one letter at most, 4 flip from our example grades.

## Accomplishments
The answer matched a separate check that tries every combination in all 1,000 random cases.

The letter reader got 55 of 56 fields right on 7 letters we held back, and filled in no wrong amount. We made those letters up ourselves, and the same AI wrote the reader, so real letters will probably score lower.

We also compared the smallest slip with a simpler warning, how far your average is above the minimum. On 2,100 simulated students, the slip picked out the one who ended up with the dearer offer 96.8% of the time, against 78.9%. A smarter version of the simple warning reached 87.7%. Our own engine decided who flipped, so this is not proof about real students.

## What we learned
Two colleges can ask for the same average and still carry different risks, because of when they check and whether you get a warning year.

## Limits
No student has tried it yet, and it has not read a real offer letter. Prices stay the same each year. It isn't financial advice.

## What's next
Try the letter reader on real offer letters, test the page with students choosing a college, add colleges from more countries, and handle checks every term.

---
The video was recorded before the letter reader was added, so it doesn't show it.

# Video script (2 minutes 52 seconds; the rules ask for 2 to 3 minutes)

The narration is a synthetic voice, made with Google Gemini. The title and last screens say so.

**0:00 The result.** "Mississippi State looks $10,200 cheaper than Arkansas. Let 3 courses slip by one letter, and it costs $46,800 more."
**0:11 Title card.** "This is The Catch, by Anish Manchanda, entered in the College division."
**0:17 The two offers: scholarship and average.** "An offer letter shows the price for your first year. When a scholarship makes that price low, you only keep it while your grades stay high enough. Here are two offers, filled in with figures from the colleges' own websites: Mississippi State, and Arkansas. Mississippi State gives $19,000 a year. To keep it, you need a 3.0 average."
**0:38 Dark result box and bars.** "With that scholarship, it is $10,200 cheaper over 4 years. The Catch works out how much room you have. With these example grades, not much. 3 courses coming in one letter lower is enough. The scholarship ends after year 1, and Mississippi State now costs $46,800 more than Arkansas. Each yellow bar costs more than Arkansas. So here, the scholarship has to last all 4 years."
**1:06 Grades, then "Show the smallest slip".** "Further down, you type the grades you expect, one for each course. Then press 'Show the smallest slip'. It marks the 3 courses. The first-year average drops to 2.97, just under the line. You can also press any grade yourself. With only one course lower, the average is 3.17, and the scholarship is kept."
**1:28 Offer 2 changed to Auburn.** "Now change the second offer to Auburn. Auburn also asks for a 3.0, so the same bad grades could cost you both scholarships. The answer changes. Dropping any of these courses by one letter doesn't make Mississippi State the dearer one. Bigger drops still could."
**1:45 "Load two Indian colleges".** "It works outside the US too. These are two colleges in India, with grades on a 10-point scale. With its top scholarship, BML Munjal is ₹4,80,000 cheaper than Bennett. If 6 courses slip by one letter, it costs ₹7,80,000 more."
**2:04 src/engine.js.** "So how was it built? It's a web page in plain JavaScript, with no server and no accounts. The search goes through college year by year. For every grade total, it keeps only the fewest slipped courses, and checks each college's rule."
**2:21 DISCLOSURES.md, then docs/test-output.txt.** "Claude, an AI model, wrote the code and collected the figures, under Anish's direction. So the answer needed proof. A separate test tries every combination of slips. The two answers match in all 1,000 random cases."
**2:38 Limits on the page.** "It has limits. It assumes the yearly cost doesn't rise, only 9 colleges are built in, and students haven't tested it yet."
**2:47 End card.** "Read your own offer letter, and look for the catch."
