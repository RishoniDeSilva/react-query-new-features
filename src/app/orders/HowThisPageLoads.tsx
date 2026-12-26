import styles from './orders.module.css'

export function HowThisPageLoads() {
  return (
    <aside className={styles.aside} aria-labelledby="how-it-loads">
      <h2 id="how-it-loads">How this page loads</h2>
      <dl>
        <dt>First visit</dt>
        <dd>
          The server fetches the list and the counts, and sends them with the HTML.
          The browser sends no request for them.
        </dd>
        <dt>Filters and pages</dt>
        <dd>
          Fetched in the browser. While the next list loads, the old one stays on
          screen, dimmed, instead of a spinner.
        </dd>
        <dt>Next page</dt>
        <dd>Fetched before you ask for it, so Next opens at once.</dd>
        <dt>Order details</dt>
        <dd>Fetched when you point at a row, so the page is ready when you click.</dd>
        <dt>Coming back</dt>
        <dd>Anything fetched in the last 30 seconds is shown from the cache with no request.</dd>
      </dl>
    </aside>
  )
}
