// MADE UP BY US. These are not real letters, and the colleges do not exist.
// L letters were used to build the parser. H letters were held back until it was finished.
// want: what a careful reader would fill in. null means the letter doesn't say, or isn't clear, so the field must stay empty.
const none = { cost: null, gift: null, award: null, loan: null, min: null, minCredits: null, firstCheck: null, probation: null }
const letter = (id, about, want, text) => ({ id, held: id[0] === 'H', madeUp: true, about, want: { ...none, ...want }, text })
export const LETTERS = [
letter('L1', 'plain table', { cost: 42500, gift: 9395, award: 12000, loan: 5500, min: 3, minCredits: 30, firstCheck: 1, probation: true }, `Hartwell Valley College
Financial Aid Offer, 2026-27

Estimated Cost of Attendance: $42,500 per year

Grants and scholarships
Federal Pell Grant	$7,395
Hartwell Grant	$2,000
Presidential Merit Scholarship	$12,000

Loans
Federal Direct Subsidized Loan	$3,500
Federal Direct Unsubsidized Loan	$2,000

Federal Work-Study	$2,500

The Presidential Merit Scholarship is renewable for up to four years. You must keep a 3.0 cumulative GPA and complete 30 credits each academic year. Eligibility is reviewed at the end of each academic year. Students who fall below receive one probationary year before the award is removed.`),
letter('L2', 'prose, per semester', { cost: 38900, award: 10000, min: 3.25, minCredits: 24, firstCheck: 1, probation: false }, `Dear student,

Congratulations on your admission to Port Lorne University. We are pleased to offer you the Dean's Scholarship of $5,000 per semester. To renew the Dean's Scholarship you need a cumulative grade point average of at least 3.25 and must pass 24 credit hours per year. We check this at the end of your first year and every year after. There is no probation period.

The total cost of attendance for the 2026-27 academic year is estimated at $38,900.

Your high school GPA of 3.9 impressed the committee.`),
letter('L3', 'columns for fall, spring and total', { cost: 51240, gift: 4000, award: 18000, loan: 5500, min: 2.75 }, `MERROW STATE UNIVERSITY AWARD NOTICE
                              Fall      Spring     Total
Merrow Access Grant           $2,000    $2,000     $4,000
Trustee Scholarship*          $9,000    $9,000     $18,000
Direct Subsidized Loan        $1,750    $1,750     $3,500
Direct Unsubsidized Loan      $1,000    $1,000     $2,000
Total aid                     $13,750   $13,750    $27,500

Cost of Attendance (full year): $51,240
Estimated net price: $23,740

*Trustee Scholarship requires a minimum 2.75 GPA to renew.`),
letter('L4', 'no renewal rule, up to amounts', { cost: 29800, gift: 1500 }, `Quill Harbor College offer
Cost of attendance $29,800
Quill Harbor Need Grant $1,500 per year
Founders Scholarship $8,000 per year
Parent PLUS Loan up to $14,000
Satisfactory academic progress: all students must keep a 2.0 GPA to receive federal aid.
Outside scholarships may change this offer.`),
letter('L5', 'four-year total, semester check', { cost: 47000, loan: 5500, min: 3.2 }, `Welcome to Eastmoor Institute!
You have been awarded the Beacon Scholarship, worth $60,000 over four years. You must maintain a 3.2 GPA to keep the Beacon Scholarship. Grades are checked every semester. Students below 3.2 have one semester of probation.
Annual cost of attendance: $47,000.
You may also borrow $5,500 a year in Federal Direct Loans.`),
letter('L6', 'Indian offer', { cost: 640000, award: 210000, min: 8, firstCheck: 1, probation: false }, `Suryapath University, Pune
Provisional Admission Offer, B.Tech
Total annual cost (tuition, hostel and mess): ₹6,40,000 per year
Merit Scholarship: ₹2,10,000 per year
The Merit Scholarship continues only if the student maintains a CGPA of 8.0. It is reviewed after the first year. The scholarship is withdrawn without a warning year if the CGPA falls below 8.0.
Education loan assistance is available from partner banks.`),
letter('L7', 'second-year check, both rates stated', { cost: 55310, gift: 6200, award: 14000, loan: 3500, min: 2.5, firstCheck: 2 }, `Aid summary for the 2026-27 year at Calder Ridge University
Tuition and fees $39,000
Housing and food $13,310
Books $3,000
Total Cost of Attendance $55,310
Calder Grant $3,100 per semester ($6,200 per year)
Ridge Excellence Award $7,000 per semester ($14,000 per year)
Federal Subsidized Loan $3,500 per year
Net cost after gift aid $35,110
The Ridge Excellence Award needs a 2.5 cumulative GPA. Your GPA will first be reviewed at the end of your second year.`),
letter('H1', 'table with dots and a combined grant total', { cost: 46780, gift: 11095, award: 15000, loan: 5500, min: 3, minCredits: 24, firstCheck: 1 }, `Tamsin College Office of Student Aid
2026-2027 Award Letter

Cost of Attendance ............ $46,780
Federal Pell Grant ............ $7,395
Tamsin Opportunity Grant ...... $3,700
Provost Scholarship ........... $15,000
Total Gift Aid ................ $26,095
Subsidized Loan ............... $3,500
Unsubsidized Loan ............. $2,000
Work-Study .................... $2,800

Provost Scholarship terms: maintain a cumulative GPA of 3.0 or higher and earn at least 24 credits per year. Renewal is reviewed annually.`),
letter('H2', 'prose with per-term amounts', { cost: 33450, gift: 3000, award: 9000, min: 3.4, minCredits: 30, firstCheck: 1, probation: true }, `Dear Admitted Student,

Welcome to Orrin Lake University. For the coming year we estimate your total cost of attendance to be $33,450. You will receive an Orrin Lake Grant of $1,500 each semester, which does not depend on your grades. You have also earned the Chancellor's Scholarship, which pays $4,500 each semester.

To keep the Chancellor's Scholarship, you must finish every academic year with at least a 3.40 GPA and 30 completed credits. If you miss the requirement once, you will have a warning year with the scholarship still paid. Miss it again and the scholarship ends.

You were chosen from students with an average high school GPA of 3.8.`),
letter('H3', 'missing cost, unclear loan', { gift: 2500, award: 6500, min: 2.8 }, `BRACKEN HILLS UNIVERSITY
Your aid for 2026-27
Bracken Promise Grant: $2,500 a year
Achievement Scholarship: $6,500 a year
Federal loans: up to $5,500 a year, amount to be decided
Tuition and fees: $21,300
We cannot show housing costs yet.
The Achievement Scholarship can be renewed with a GPA of 2.8 or above. Enrol full-time, at least 12 credits a semester.`),
letter('H4', 'two scholarships with different rules', { cost: 58200, loan: 7500 }, `Offer from Wexcombe University
Annual Cost of Attendance: $58,200
Wexcombe Scholars Award: $16,000 per year. Requires a 3.5 GPA.
Engineering Scholarship: $4,000 per year. Requires a 3.0 GPA in engineering courses.
Welcome Grant: $1,000, first year only.
Federal Direct Loan: $3,500 per year
Wexcombe Institutional Loan: $4,000 per year
Both awards are checked each spring term and each fall term.`),
letter('H5', 'Indian offer, later check', { cost: 725000, award: 180000, min: 7.5, firstCheck: 2, probation: true }, `Nilgiri Tech University
Offer of admission, B.Tech Computer Science
Total cost per year including hostel: Rs. 7,25,000
Academic Excellence Scholarship: Rs. 1,80,000 per annum
Conditions: the Academic Excellence Scholarship requires a minimum CGPA of 7.5. The first review takes place after the second year. A student who falls short is given one warning year.
One-time admission fee: Rs. 25,000`),
letter('H6', 'scholarship with no grade rule, work-study only', { cost: 24600, gift: 5200 }, `Lowen City College
Total estimated cost of attendance for one year: $24,600
State Tuition Grant: $5,200 per year
Mayor's Scholarship: $3,000 per year, renewable
Federal Work-Study: $2,400 per year
Your remaining cost: $16,400
All aid needs satisfactory academic progress (2.0 GPA and 67% of credits).`),
letter('H7', 'loans listed under awards, columns', { cost: 49900, gift: 6000, award: 11000, loan: 5500, min: 3.1, minCredits: 28, firstCheck: 1, probation: false }, `Fenwick Coast University      Your awards
                               Fall        Spring      Year
Fenwick Grant                  $3,000      $3,000      $6,000
Coast Merit Scholarship        $5,500      $5,500      $11,000
Stafford Loan                  $2,750      $2,750      $5,500
TOTAL AWARDS                   $11,250     $11,250     $22,500
Cost of attendance for the year is $49,900.
You must hold a GPA of 3.1 and pass 28 credits each year to keep the Coast Merit Scholarship. The first check is at the end of year one. We do not offer a probation year.`),
]
