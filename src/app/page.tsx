import Link from 'next/link'
import styles from './home.module.css'

const ROOMS = [
  {
    href: '/compare',
    name: 'Compare',
    text: 'One screen built twice, with a hand-written fetch hook and with React Query. It counts the requests and the time spent looking at loading states.',
  },
  {
    href: '/orders',
    name: 'Orders',
    text: 'The patterns in a real flow: data fetched on the server for the first screen, cached filters and pages, prefetch on hover and status changes that show at once.',
  },
  {
    href: '/errors',
    name: 'Error lab',
    text: 'Which errors to retry and which to show straight away, plus a retry bug I fixed in a production app, reproduced.',
  },
]

export default function HomePage() {
  return (
    <div className={styles.home}>
      <section className={styles.hero}>
        <h1 className={styles.title}>React Query in practice</h1>
        <p className={styles.lead}>
          A small orders tool for a coffee roaster that sells to cafés. I built it to show how
          I use TanStack Query (React Query) v5 in a Next.js app, and what each pattern
          changes for the people using the screen.
        </p>
      </section>

      <ul className={styles.rooms}>
        {ROOMS.map(room => (
          <li key={room.href}>
            <Link href={room.href} className={styles.roomLink}>
              {room.name}
            </Link>
            <p>{room.text}</p>
          </li>
        ))}
      </ul>

      <section className={styles.try} aria-labelledby="try-this">
        <h2 id="try-this">Try this</h2>
        <ol>
          <li>
            On <Link href="/compare">Compare</Link>, run the scenario and compare the request
            counts.
          </li>
          <li>
            On <Link href="/orders">Orders</Link>, point at a row, then open it. The order is
            already loaded.
          </li>
          <li>
            Turn on “Break the server” in the network panel, then change an order’s status.
            The change shows at once, then goes back with a clear message.
          </li>
        </ol>
        <p className={styles.note}>
          The dark panel at the bottom lists every request the browser sends to the API. Use
          it to make the server slower or to break it.
        </p>
      </section>
    </div>
  )
}
