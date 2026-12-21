# METRICS.md

## North Star metric

**Qualified reports per week:** completed reports showing savings of $1,000 a month or more, where the visitor left a work email.

Why this one: the tool is a lead-generation product that most people will use a few times a year, so visits and daily users say little. A qualified report means three things happened: the visitor trusted the tool enough to enter real numbers, the savings were big enough for Meterline to care about, and the visitor was willing to be contacted. It sits directly upstream of booked calls and revenue, yet it happens often enough to measure weekly.

## Three input metrics that drive it

1. **Completion rate:** completed reports divided by visits. It tells me whether the message and the form work.
2. **Qualified share:** the share of completed reports with savings of $1,000 a month or more. It tells me whether the right people are arriving.
3. **Email capture rate:** emails left divided by qualified reports. It tells me whether the results earn enough trust to ask for contact.

## What I would instrument first

Anonymous event counts only, with no personal data in the event itself:

- `intake_used` and `intake_fell_back_to_manual` (how often the AI helps, and how often it fails)
- `report_completed`, with the verdict (big, standard or small savings)
- `share_link_created` and `share_link_opened`
- `lead_submitted`, with its kind (contact or price alert)
- `call_booked`, entered by hand at first

The first three events can be counted from data already saved (reports and leads in the database), so the earliest version needs a visit counter and the intake events.

## What number would make me change direction

- **Qualified share under 5% after 500 completed reports.** The audience is wrong (too small a spend), so I would change who I target before changing the product.
- **Email capture under 5% of qualified reports.** The results do not earn trust, so I would change the gate or show more of the reasoning, not push harder for emails.
- **Under 1 booked call per 40 qualified reports.** The follow-up or the offer is wrong, and I would talk to the people who did not book.
- **Completion rate under 15% of visits.** The form is too long or the promise is unclear.

Daily active users is deliberately absent. Most teams will check their LLM bill a few times a year, so a quiet week is normal and a spike after a pricing change is the signal to watch.
