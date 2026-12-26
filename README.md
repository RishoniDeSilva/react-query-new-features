# React Query in practice

A small orders tool for a coffee roaster that sells to cafés. I built it to show how I use
[TanStack Query](https://tanstack.com/query/latest) (React Query) v5 in a Next.js app, and to
measure what each pattern changes for the people using the screen.

![A one-minute tour: the Compare page, the Orders page, a status change that rolls back, and the Error lab](docs/demo.gif)

[Watch the tour as a video (MP4, 67 s)](docs/demo.mp4)

## What you can try

The app has three pages. A network panel at the bottom of every page lists each request the
browser sends to the API. You can also use it to slow the server down or break it.

| Page | What it shows |
| --- | --- |
| **Compare** | One admin screen built twice: with a careful hand-written `useEffect` hook, and with React Query. One button runs the same five steps through both and counts the requests and the time spent looking at loading states. |
| **Orders** | The patterns in a real flow. The first screen arrives with its data from the server. Filters and pages are cached. Pointing at an order fetches it before the click. A status change shows at once and rolls back if the server says no. |
| **Error lab** | Three retry rules side by side, for a 404 and for a 500. One of them is a bug I found and fixed in a production app. |

## Measured results

Every number below comes from [`e2e/measure.spec.ts`](e2e/measure.spec.ts) and is saved in
[`docs/results.json`](docs/results.json). On Compare and in the Error lab, the tests count
requests in two places, the page's own counters and what Chromium actually sent, and fail if
the two differ.

Setup: production build (`next start`), Chromium 151, 600 ms of simulated latency on every
request. Measured on 23 December 2026. Request counts are the same on every run; times can
move by about 0.1 s. The recorded tour, a separate run, shows 3.0 s and 9.4 s where the tables
below say 3.1 s and 9.5 s.

**Compare: the same five steps** (open the screen, open an order, go back, open it again, go back)

| | Hand-written hook | React Query |
| --- | ---: | ---: |
| Requests sent | 7 | 3 |
| Loading states shown | 7 | 4 |
| Time with a loading state on screen | 3.1 s | 1.2 s |

**Orders: the first screen.** The browser sent **0** requests for the list and the counts; the
server sent them with the page. The only browser request was the prefetch of page 2.

**Error lab: asking for an order that does not exist (404)**

| Retry rule | Requests sent | Error shown after |
| --- | ---: | ---: |
| Library default (`retry: 3`) | 4 | 9.5 s |
| A rule that reads the wrong field | 3 | 4.9 s |
| The fixed rule | 1 | 0.6 s |

For a 500, the fixed rule retries on purpose: 3 requests, error after 4.9 s. The default sends
4 and takes 9.5 s.

**Status change with the server down.** The new status was on screen within 55 ms of the click.
It went back, with a message, 0.86 s after the click. These two times include Playwright's
polling, so they are upper bounds.

## What this means for a business

These are the effects I can show with this demo. I have not put a money value on any of them.

- **Less work for the API.** The same screens and steps took 3 requests instead of 7. Two
  widgets that need the same data share one request, and data fetched in the last 30 seconds
  is not fetched again.
- **Less waiting for users.** In the same five steps, users looked at loading states for 1.2 s
  instead of 3.1 s. Going back and forth between a list and an order costs no wait after the
  first visit.
- **Errors that arrive fast.** A missing order is reported after one request and 0.6 s. With
  the library default, the user waits 9.5 s and the API gets four requests for an answer that
  cannot change.
- **Screens that do not mislead.** When a refresh fails, the last good list stays on screen
  with a message and a "Try again" button. When the counts fail to load, the filters show no
  number at all, never a false 0. People do not act on an empty screen that is really an
  outage.
- **Changes that feel instant and stay honest.** A status change shows the moment you click.
  If the server refuses it, every copy on screen goes back and the user is told why.

## Where I have used this at work

I work on a B2B partner portal built with Next.js (App Router) and React Query v5. A
teammate set up React Query there, including the server prefetch and the shared query keys.
Two fixes in that portal are mine, and they are the reason this repo has an Error lab.

**A retry rule that read the wrong field.** The app's retry rule was meant to skip 4xx errors.
It looked for the status on `error.status`, but our fetch layer keeps it on
`error.response.status`. The check never matched, so every 4xx request was tried three times
before the user saw the error. I moved the status lookup
into one helper with tests, and the rule now reads it from there. The middle column of the
Error lab makes the same mistake the other way round: it reads `error.response.status`, while
this app keeps the status on `error.status`.

**A failure cached as a success.** A hook caught its own error and returned an empty list.
React Query stored that empty list as fresh data with `staleTime: Infinity`. One short outage
hid a customer's analytics tab until the user reloaded the whole page. I changed the hook so
a failure is marked and gets a `staleTime` of 0: the next visit asks again, and a list that
loaded stays cached as before.

The lesson from both fixes: let failures stay failures, and check the code that decides what
happens after one.

## Two things I found while building this

**Chrome made React Query look slow.** In the first side-by-side run, React Query's requests
took twice as long as the hand-written ones. Both columns asked for the same URLs at the same
moment, and Chrome held identical GET requests back until the first one finished (they ended
at about 0.6, 1.2 and 1.8 s). Sending API requests with `cache: 'no-store'` fixed it. React
Query is the cache here, so the browser's HTTP cache was not needed for these calls.

**An `onSettled` that held back the error message.** The status change first returned
`invalidateQueries()` from `onSettled`. That keeps the mutation pending until every refetch
settles. With the server down, those refetches retry first, so the error message did not
appear within the 5 seconds the end-to-end test waited for it. Starting the refetch without
returning it brought the message in at 0.86 s.

## How it is built

```mermaid
flowchart LR
  subgraph Server["Next.js server"]
    Page["orders/page.tsx<br/>prefetchQuery + dehydrate"]
    Routes["Route handlers /api/*<br/>latency, outages"]
    Store[("In-memory orders")]
    Page --> Store
    Routes --> Store
  end
  subgraph Browser
    Boundary["HydrationBoundary"]
    Cache[("QueryClient cache")]
    Hooks["useQuery / useMutation"]
    Fetch["apiFetch"]
    Panel["Network panel"]
    Boundary --> Cache
    Hooks <--> Cache
    Cache -- "queryFn" --> Fetch
    Fetch --> Panel
  end
  Page -- "HTML + data" --> Boundary
  Fetch -- "HTTP" --> Routes
```

The decisions that matter, and why:

| Decision | Why | Where |
| --- | --- | --- |
| Keys and fetchers live together in `queryOptions`. | `useQuery`, `prefetchQuery` and `setQueryData` cannot disagree on a key or its data type. Keys nest, so one `invalidateQueries({ queryKey: orderKeys.all })` refreshes lists, details and counts. | [`src/lib/orders/queries.ts`](src/lib/orders/queries.ts) |
| `staleTime` is 30 seconds, not the default 0. | With 0, every mount fetches again, and the browser would refetch data the server has just sent. | [`src/lib/query/makeQueryClient.ts`](src/lib/query/makeQueryClient.ts) |
| Only the list page is prefetched on the server. | A server prefetch on the order page would make every click from the list wait for the server, even when the browser already has the order. The list prefetches orders on hover instead. | [`src/app/orders/page.tsx`](src/app/orders/page.tsx), [`src/app/orders/[id]/page.tsx`](src/app/orders/%5Bid%5D/page.tsx) |
| Filters live in the URL and change with `history.pushState`. | Links can be shared, Back works, and a filter change needs no server round trip. `placeholderData: keepPreviousData` keeps the old rows on screen, dimmed, while the new ones load. | [`src/app/orders/OrdersView.tsx`](src/app/orders/OrdersView.tsx) |
| Only 5xx and network errors are retried, twice. The server never retries. | A 404, 403 or 422 gives the same answer every time. A server render should not wait on retries; the browser can retry instead. | [`src/lib/query/retry.ts`](src/lib/query/retry.ts) |
| Every non-2xx response throws `ApiError`, with the status on `error.status`. | The retry rule and the error messages read the status from one known place. | [`src/lib/api/ApiError.ts`](src/lib/api/ApiError.ts) |
| Mutations are not retried by default. | Repeating a write is not always safe. | [`src/lib/query/makeQueryClient.ts`](src/lib/query/makeQueryClient.ts) |
| The status change is optimistic, with a snapshot and a rollback. | The user sees the result at once. If the server refuses, the detail and every cached list go back. | [`src/lib/orders/useChangeOrderStatus.ts`](src/lib/orders/useChangeOrderStatus.ts) |
| Failed queries are reported in one place, `QueryCache.onError`. | Every query is covered without each component remembering to do it. Here it logs to the console; in a real app it calls the error tracker. | [`src/lib/query/reportQueryError.ts`](src/lib/query/reportQueryError.ts) |

### When I would not reach for React Query

- Data that only a Server Component needs. It can fetch directly and send HTML.
- A page that loads its data once and never changes it. A plain fetch is enough.
- Live data pushed from the server. React Query can hold it (`setQueryData` from a WebSocket
  message), but it does not replace the connection.

### What I left out

- **408 and 429.** These 4xx codes can pass if you wait. The rule here does not retry them.
  An API that sends 429 needs its own rule, one that waits as long as `Retry-After` says.
- **A real backend.** Orders live in memory in one Node process and reset on restart.
  "Reset demo" in the network panel puts them back.
- **Sign-in and permissions.** Every visitor can change every order.

## Run it

You need Node.js 20.19+, 22.13+ or 24+.

```bash
npm install
npm run dev          # http://localhost:3000, for trying it out
```

To see the same numbers as this README, use a production build:

```bash
npm run build
npm start            # http://localhost:3000
```

The dev server gives higher counts. In development, React's Strict Mode mounts every
component twice, so the pages also send requests that are cancelled straight away. Compare
and the Error lab say so when you are on the dev server.

Checks:

```bash
npm test             # unit tests (Vitest): retry rules, apiFetch, optimistic update and rollback
npm run lint
npm run typecheck

npx playwright install chromium   # once
npm run measure      # production build + Playwright; rewrites docs/results.json
npm run demo:video   # records the tour and writes docs/demo.mp4 and docs/demo.gif
```

The unit tests run the retry rules through a real `QueryClient` and count the requests. One
test proves the wrong-field rule sends a 404 three times. The rollback test makes the refetch
after the failure fail too, so only the rollback can bring the old status back.

## Project structure

```text
src/
  app/
    compare/        Compare page: the hand-written hook, the React Query column, the runner
    orders/         Orders list (server prefetch) and order page (optimistic status change)
    errors/         Error lab: three retry rules
    api/            Route handlers for the fake API, plus /api/dev controls for the demo
  components/       Network panel, orders table, header
  lib/
    api/            apiFetch, ApiError, the request log
    orders/         Types, query keys and options, the status-change mutation
    query/          QueryClient setup, retry rule, error reporting
  server/           In-memory orders, simulated latency and outages
e2e/                Playwright: measurements and the video tour
docs/               Demo video, GIF and measured results
```

## Built with

Next.js 16 (App Router), React 19, TypeScript, TanStack Query 5, Vitest and Testing Library,
Playwright. Styling is plain CSS Modules. The orders, cafés and cities are made up.

## License

[MIT](LICENSE)
