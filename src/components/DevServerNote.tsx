// Shown only on `npm run dev`. Strict Mode mounts every component twice in
// development, so request counts differ from a production build.
export function DevServerNote() {
  if (process.env.NODE_ENV !== 'development') return null
  return (
    <p className="dev-note" role="note">
      You are on the dev server. Here React mounts every component twice, so the columns
      also send requests that are cancelled straight away. For the numbers in the README,
      run <code>npm run build</code> and then <code>npm start</code>.
    </p>
  )
}
