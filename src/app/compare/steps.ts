export type CompareView = 'list' | 'order'

export const COMPARE_ORDER_ID = 1046

export const STEPS: Array<{ view: CompareView; label: string }> = [
  { view: 'list', label: 'Open the screen' },
  { view: 'order', label: `Open order ${COMPARE_ORDER_ID}` },
  { view: 'list', label: 'Go back to the list' },
  { view: 'order', label: `Open order ${COMPARE_ORDER_ID} again` },
  { view: 'list', label: 'Go back to the list again' },
]
