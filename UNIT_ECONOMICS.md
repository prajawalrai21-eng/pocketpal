# UNIT_ECONOMICS.md

Every number below is an assumption I chose to show the logic. None is measured data. The customer conversations should replace them as soon as they give better ones.

## What a converted customer is worth to Meterline

| Assumption | Value |
|---|---|
| Spend a typical converted customer routes through Meterline | $4,000 a month ($48,000 a year) |
| Meterline's gross margin on that spend | 10% |
| Gross profit per customer per year | $4,800 |
| Expected customer lifetime | 2 years |
| **Lifetime gross profit (LTV)** | **$9,600** |

The $4,000 comes from the tool's own rule: savings above $1,000 a month surface Meterline, and a flat 20% discount alone reaches $1,000 on about $5,000 of list-price spend. A converted customer with some savings from other levers sits a little below that.

## Customer acquisition cost by channel

Founder time is counted at $50 an hour, and no cash is spent on ads. The hours are the effort planned in GTM.md.

| Channel (from GTM.md) | Time | Completed reports | Cost per report |
|---|---|---|---|
| Launch posts (Show HN, Reddit) | 8 hours | about 40 | $10 |
| Direct outreach to people complaining about bills | 10 hours | about 15 | $33 |
| Community answers | 3.5 hours | about 20 | $9 |
| Shared reports | none | about 25 | $0 |
| Meterline benchmark report (once a quarter) | 20 hours | about 100 | $10 |

Across the four launch-month channels, 21.5 hours ($1,075) produce about 100 reports, about $11 each; I round up to **$12 per completed report** to stay cautious (the quarterly benchmark report is left out of this blend). Selling costs extra: 4 calls per customer at 1.5 hours each is 6 hours, or **$300 per customer**.

## Conversion needed: report to call to customer

| Step | Assumed rate |
|---|---|
| Completed report shows savings over $1,000 a month | 20% |
| Qualified report leaves an email and books a call | 15% |
| Call becomes a paying customer | 25% |
| **Report to paying customer** | **0.75%** (about 1 in 133) |

At 0.75%, one customer needs 133 reports. CAC is 133 × $12 + $300 = **about $1,900**. Against an LTV of $9,600 that is an LTV to CAC ratio of about 5.

**Break-even.** CAC equals LTV when 12N + 300 = 9,600, so N is about 775 reports per customer, a conversion of about 0.13%. The economics survive a conversion rate almost six times worse than assumed. At a pessimistic 0.2% (500 reports per customer) CAC is $6,300 and the ratio is still about 1.5.

## What would have to be true for $1M ARR in 18 months

ARR here means yearly spend routed through Meterline, at $48,000 a customer.

- $1,000,000 ÷ $48,000 is about **21 paying customers** by month 18, or just over one a month.
- At 0.75% conversion that needs about 2,800 completed reports over 18 months, roughly 155 a month.
- At a pessimistic 0.2% conversion it needs about 10,500 reports, roughly 585 a month.
- If the typical customer routes only $1,500 a month ($18,000 a year), it needs about 56 customers.

| Scenario | Report to customer | Customer size | Customers needed | Reports needed |
|---|---|---|---|---|
| Base | 0.75% | $48,000 a year | 21 | 2,800 |
| Weaker funnel | 0.2% | $48,000 a year | 21 | 10,500 |
| Smaller customers | 0.75% | $18,000 a year | 56 | 7,400 |
| Both weaker | 0.2% | $18,000 a year | 56 | 28,000 |

**The real risk is not cost, it is trust and volume.** The plan works if a free calculator can produce a few hundred honest reports a month and a small share of engineers will talk to a reseller. The first test is the 15% "email and book a call" step, because a savings number from a vendor's own tool is easy to doubt. That is why every assumption is shown on the results page.
