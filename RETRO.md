# RETRO.md

> DRAFT. The facts below are from the real build, but this file must read in the candidate's own voice. Edit every answer, fill each TODO, and delete this note before submitting.

## 1. The hardest bug I hit, and how I found it

After the confirmation email was added, the page kept saying it could not send the email, although the Resend key and the address were correct. My first suspicion was the key (TODO: confirm this and what you tried). My second suspicion was the Resend sandbox rule that only allows delivery to the account owner's address, but I was using exactly that address.

What worked was testing the email on its own. I ran a small script (`scripts/try-email.ts`) that calls Resend directly with the same key, and it delivered the message. That proved the key, the address and the email code were fine, so the fault had to be in the page's own logic. The cause was a daily limit on emails per address, held in the server's memory. An older development server was still running in another terminal, and it had already used up the allowance during earlier tests. The limit check said "skip", and the code treated skipping the same as failing, without saying why.

I fixed it in two ways: I ran only one server, and I changed the response so the page tells the three cases apart ("sent", "already emailed today" and "failed"). The lesson I took away is to test each service on its own before suspecting the whole chain, and never to let two different outcomes share one error message.

## 2. A decision I reversed

In the first plan I chose Recharts for the savings chart, because a chart library looked like the normal way to draw one. When I built the results page I reversed that and drew the bars with plain CSS and HTML instead.

Two things changed my mind. First, the brief sets Lighthouse targets on the deployed mobile page, and a charting library adds JavaScript that the phone must download and run, which works against the Performance score. Second, the chart only needed to show five numbers as bars, which does not need a library at all. The CSS version also stacks into a simple column on phones, so it stayed readable on a narrow screen.

The result was a lighter page, and the later Lighthouse run gave the home page 100 for Performance, Accessibility, Best Practices and SEO. TODO: add anything else you reversed, or what you would say about the cost of the change (for example, the bars have no hover tooltips).

## 3. How my intake prompt evolved

TODO. This answer must come from your own testing, so it is left for you to write. The brief asks for one input that broke an early version and how you fixed it. To get a real example, try short, messy descriptions in the AI box on the live site, for example "about 1,000 chats a day on Sonnet", "we summarise tickets overnight", or a description that names two models, and note which result was wrong or surprising.

What I can say from the code and the notes: the prompt tells the model to treat the description as data, to return `null` instead of guessing, to list the fields it converted (for example "a day" to "a month") in `inferred`, and to choose a model only from a list. Then the code checks every field again in `cleanLines`, so a wrong answer can never reach the calculation. See `PROMPTS.md` for the full prompt and the live tests.

## 4. How I used AI coding tools

I used Claude, in a chat, for most of the build. It wrote the code files and the first drafts of the documents, and I pasted them into VS Code, ran them, and checked the output against numbers I could verify by hand or against the official pricing pages. TODO: name any other AI tool you used (for example an editor assistant), or write "none".

I did not trust it with secrets. I never pasted API keys into the chat, `.env.local` stays out of git, and production keys live only in Vercel's settings. I also did not take its prices or quality scores on trust: every number in the data file traces to an official page, and I compared the Claude Fable cached-input price against Anthropic's page myself.

One time the tool was wrong and I caught it: after the app was finished, it told me the project met every requirement of the brief. I had a screenshot of the file list in the brief, compared it with my repository, and found that nine of the fourteen required files were missing. I then sent the whole brief again, and the missing files, the tests and the CI workflow were added. TODO: add one more example from your own experience if you have one (for example a code change you found wrong when you ran it).

## 5. Self-rating (1 to 10)

TODO. This is your own assessment, so write your own number and one sentence of reasoning for each:

- **Discipline:** TODO / 10, because TODO
- **Code quality:** TODO / 10, because TODO
- **Design sense:** TODO / 10, because TODO
- **Problem-solving:** TODO / 10, because TODO
- **Product thinking:** TODO / 10, because TODO
