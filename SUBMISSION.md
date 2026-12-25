# Submission text

**Project name:** The Catch
**Tagline:** See how small a grade slip makes your cheaper college offer the expensive one.
**Division:** College+ (undergraduate)
**Built with:** JavaScript, HTML, CSS, Node.js test runner
**Links:** code [[REPO]], live page [[DEMO]], video [[VIDEO]]
**Prize to enter as well:** GradBuddy, Best Overall Project (helps students decide about paying for education). We don't use their API, which the rules say is optional.

## Inspiration
Many scholarships last only while your grades stay above a set average. Offer letters show the first-year price, so it's easy to pick the college that costs more in the end.

## What it does
You enter two offers and the grades you expect. The Catch tells you which is cheaper, then finds the fewest courses that, each one letter lower, make it the dearer one. With our example grades, Mississippi State is $10,200 cheaper than Arkansas until 3 courses slip. Then it costs $46,800 more. It works in any currency, with US letters or a 10-point scale, and it has real offers from seven US colleges and two in India.

## How we built it
It's a plain web page with no server and no accounts. The search goes year by year, keeps the fewest slipped courses for every possible grade total, and applies each college's rules to the same grades. We used Claude to write the code and collect figures from college websites.

## Challenges
Our first version said "7 grades slip by one step" when it meant one course falling from B- to F. We now count whole letters, once per course. It also forgot that the same bad year could cost you both scholarships. We report two results for the 21 US pairs. If only the cheaper college's scholarship is lost, 11 flip. If the same grades count at both and each course drops by one letter at most, 4 flip from our example grades.

## Accomplishments
The answer matched a separate check that tries every combination in all 1,000 random cases.

## What we learned
Two colleges can ask for the same average and still carry different risks, because of when they check and whether you get a warning year.

## What's next
Test it with students choosing a college, add colleges from more countries, and handle checks every term.

---
# Video script (aim for 2 minutes 30 seconds; the rules ask for 2 to 3 minutes)

**0:00 Face or title card.** "Hi, I'm Anish, entering in the College division. This is The Catch."
**0:10 The page, two offers filled in.** "Say you have two college offers. Mississippi State looks about ten thousand dollars cheaper than Arkansas over four years. But that price needs a scholarship, and the scholarship needs a 3.0 average."
**0:30 Scroll to the dark result box.** "The Catch works out how much room you have. Here, three courses coming in one letter lower is enough. The scholarship ends after year one, and the cheaper college now costs forty-six thousand dollars more."
**0:55 Press "Show the smallest slip".** "These are the three courses. The average drops to 2.97, just under the line. I can also press any grade and watch the price change."
**1:15 Switch offer 2 to Auburn.** "Auburn asks for the same 3.0. So bad grades would cost me both scholarships, and the answer changes: no slip makes Mississippi State the dearer one."
**1:35 Press "Load two Indian colleges".** "I study in India, so here are two colleges from here. BML Munjal is four lakh eighty thousand rupees cheaper with its top scholarship. But it needs an 8.5 average, and Bennett needs 8. Six courses slip, and BML Munjal costs seven lakh eighty thousand more."
**1:52 Show src/engine.js.** "It's plain JavaScript with no server. It goes through college year by year, keeps the fewest slipped courses for each grade total, and checks each college's rules."
**2:10 Show the test output.** "I used Claude to write much of the code, so I wanted proof. A separate test tries every combination, and all one thousand cases match."
**2:22 Limits at the bottom of the page.** "It has limits. It has nine real colleges, it assumes fees don't rise, and students haven't tested it yet. Read your own offer letter, and look for the catch."
