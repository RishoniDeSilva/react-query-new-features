import { DevServerNote } from '@/components/DevServerNote'
import { ErrorLab } from './ErrorLab'

export default function ErrorsPage() {
  return (
    <>
      <div className="page-intro">
        <h1>Error lab: which errors to retry</h1>
        <p>
          A retry helps when the problem can go away on its own, like a server error or a
          dropped connection. A 404 or a 403 gives the same answer every time. Retrying it
          only makes the user wait longer for the message they need.
        </p>
        <p>
          Each column sends the same request through a different retry rule. Count the
          requests and see how long each takes to show the error.
        </p>
        <DevServerNote />
      </div>
      <ErrorLab />
    </>
  )
}
