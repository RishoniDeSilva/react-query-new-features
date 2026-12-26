// Set when an order is opened from the list, so "Back to orders" can use the
// browser's Back: Next.js then reuses the list page it already has, and React
// Query has the rows. A fresh visit (link shared, page reloaded) goes to /orders.
let openedFromList = false

export function markOpenedFromList() {
  openedFromList = true
}

export function takeOpenedFromList(): boolean {
  const value = openedFromList
  openedFromList = false
  return value
}
