import { DevServerNote } from '@/components/DevServerNote'
import { CompareRunner } from './CompareRunner'

export default function ComparePage() {
  return (
    <>
      <div className="page-intro">
        <h1>The same screen, built two ways</h1>
        <p>
          Both columns show the same admin screen: a badge and a sidebar that both need the
          order counts, and a main area that switches between the list and one order. Run
          the scenario and watch the counters and the network panel.
        </p>
        <p>
          The left column uses a careful hand-written hook. It cancels requests on unmount
          and ignores late answers. What it lacks is a shared cache, so each widget fetches
          its own copy and every return visit starts again.
        </p>
        <DevServerNote />
      </div>
      <CompareRunner />
    </>
  )
}
