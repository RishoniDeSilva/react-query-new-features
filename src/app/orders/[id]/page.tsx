import { OrderDetail } from './OrderDetail'

// No server prefetch here, on purpose: it would make every click from the list
// wait for the server, even when the browser already has the order cached
// (the list prefetches it on hover).
export default async function OrderPage({ params }: PageProps<'/orders/[id]'>) {
  const { id } = await params
  return <OrderDetail id={Number(id)} />
}
