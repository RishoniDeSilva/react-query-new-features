import { OrdersTable } from '@/components/OrdersTable'
import styles from './orders.module.css'

export default function Loading() {
  return (
    <>
      <div className="page-intro">
        <h1>Orders</h1>
        <p>Loading orders from the server.</p>
      </div>
      <div className={styles.layout}>
        <div className={styles.main}>
          <OrdersTable orders={undefined} />
        </div>
      </div>
    </>
  )
}
