
Objective

Convert the provided mobile-first grocery
delivery Figma into a responsive React application. The task tests Figma
interpretation, state management, asynchronous UI behaviour, responsive design,
and your ability to correct implementation issues while using AI.

Mandatory reference and stack

Use the same Figma shared with this
assignment as the visual reference. Mobile should closely reflect the design;
desktop must be your own thoughtful adaptation rather than a stretched mobile
layout.

·       
React
(Vite or Next.js)

·       
TypeScript
strict mode; no any

·       
Tailwind
CSS

·       
Zustand
for global state

·       
React
Router if not using Next.js routing

·       
No UI
component libraries and no Redux/MobX/Context API for global state

Implementation scope

Implement the following flow well:

·       
Home/catalog

·       
Category/product
listing

·       
Product
detail

·       
Search

·       
Cart

·       
Checkout
result: success and failure states

Authentication/onboarding screens may be
represented by one simple entry/login state if needed. Use mock JSON data; no
backend is required.

State and responsive requirements

·       
Use
separate Zustand stores where separation is justified (for example cart,
favorites, session/user state).

·       
Mobile:
preserve the hierarchy, spacing intent, navigation pattern, and visual language
of the Figma.

·       
Desktop:
use a max-width layout, product grid of at least 4 columns where space permits,
useful filter/category treatment, and a cart/checkout layout designed for
desktop.

·       
Create
DESIGN_NOTES.md with 3 mobile-to-desktop decisions and the reasoning behind
each.

Engineering challenge A: stale search responses

Build a small mock API layer with variable
latency (for example 200-1200 ms). Consider this sequence:

·       
User
searches for “milk” and Request A begins.

·       
User
quickly changes the query and Request B begins.

·       
Request
B returns first. Request A returns later.

The older response must not overwrite the
newest search state. Implement a solution and provide either an automated test
or a reproducible demo/debug mode that proves the behaviour.

Engineering challenge B: persisted cart consistency

Persist the cart across refreshes and
explicitly decide how your app handles these cases:

·       
A
persisted cart contains a product that no longer exists in the current dataset.

·       
A
persisted product price differs from the latest dataset price.

·       
Quantity
becomes zero or exceeds an allowed stock quantity.

Document the chosen behaviour in
DECISIONS.md and keep the UI resilient rather than crashing or silently showing
inconsistent totals.

Required UX states

·       
Loading/skeleton
state for at least one data-driven screen.

·       
Empty
state.

·       
Request
failure + retry state.

·       
Basic
keyboard accessibility and visible focus states for primary interactions.

How AI may be used

AI
tools are allowed. You may use ChatGPT, Claude,
Cursor, Antigravity, Copilot, Gemini, or similar tools. The objective is not to
avoid AI; it is to show that you can supervise it, correct it, and understand
the final system.

·       
You are
responsible for every line of code and every design/architecture decision
submitted.

·       
A
working solution with no evidence of engineering judgment will score lower than
a smaller solution that is well reasoned and correctly tested.

·       
Do not
hide AI usage. Your prompt log is part of the evaluation.

Mandatory repository evidence

PROMPT_LOG.md — Record each material AI prompt: tool/model, prompt, what you
used, what you changed/rejected, and how you verified it. Include a short “What
AI got wrong / what I corrected” section with at least 2 concrete examples.

DECISIONS.md — Document at least 3 non-trivial decisions: ambiguity/problem,
options considered, choice made, and trade-off. Do not count decisions forced
by the brief.

DEBUGGING.md — Document at least 2 real issues or failed assumptions you
encountered or exposed through testing: symptom, diagnosis, root cause, fix,
and verification.

README.md — Setup/run instructions, architecture summary, known limitations,
and what you would improve with another day.

Commit
history: Use meaningful incremental commits. A
single final “assignment done” dump commit will reduce process/ownership marks.

Submission checklist

·       
GitHub
repository

·       
Live
deployment (Vercel/Netlify) is optional; clear local run instructions are
sufficient

·       
DESIGN_NOTES.md
with 3 desktop adaptation decisions

·       
Test or
reproducible demonstration of stale-response protection

·       
PROMPT_LOG.md,
DECISIONS.md, DEBUGGING.md, and README.md

·       
Submit
within 24 hours of receiving the assignment

Evaluation

Area

Weight

this is the requirement of the project that I have to do . 
create a products.ts file and add a list of dummy products and include all the required fields for products like name , product , discount , image , description and all . 

create pages : 
/homepage , 
/product/<productId>  
/cart  
/search
/checkout
/login 
and configure react-router-dom

in /homepage : display the hero section , featured products , recent products , collections and all 
in /product/<productId> , display the product Image , description and an option to add item to the cart
in /cart page , display all the products that are added to cart by the user . 

when user clicks on add to cart , store the productId in users localStorage 

in /login page , show a login with email and password option and when clicked on login , show a 'successfully logged in' message . no validation is required 

we will deal about specaial cases of search and cart page later . 
don't create eveything in a single go. 
create one page and pause . I will commit that . 