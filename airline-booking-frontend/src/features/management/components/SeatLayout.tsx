import { Empty, Tooltip } from 'antd'
import { money, statusLabels } from './AdminResource'

interface Seat { id: string; seatNumber: string; seatClass: string; status?: string; price?: number }
export function SeatLayout({ seats }: { seats: Seat[] }) {
  if (!seats.length) return <Empty description="Chưa có ghế phù hợp" />
  const groups = new Map<string, Seat[]>()
  for (const seat of [...seats].sort((a, b) => a.seatNumber.localeCompare(b.seatNumber, undefined, { numeric: true }))) {
    groups.set(seat.seatClass, [...(groups.get(seat.seatClass) ?? []), seat])
  }
  return <section aria-label="Sơ đồ ghế" className="admin-seat-layout">
    <p className="muted">Ghế được nhóm theo hạng và số ghế; vị trí lối đi có thể khác bố trí thực tế.</p>
    {[...groups].map(([seatClass, items]) => <div key={seatClass}><h3>{statusLabels[seatClass] ?? seatClass} <span className="muted">({items.length})</span></h3>
      <div className="admin-seat-grid">{items.map(seat => <Tooltip key={seat.id} title={`${seat.seatNumber} · ${statusLabels[seat.seatClass] ?? seat.seatClass}${seat.price === undefined ? '' : ` · ${money(seat.price)}`}${seat.status ? ` · ${statusLabels[seat.status]}` : ''}`}>
        <div className={`admin-seat admin-seat-${seat.status ?? seat.seatClass}`} aria-label={`Ghế ${seat.seatNumber}${seat.status ? `, ${statusLabels[seat.status]}` : ''}`}>
          <strong>{seat.seatNumber}</strong>{seat.price !== undefined && <span>{money(seat.price)}</span>}
        </div></Tooltip>)}</div></div>)}
  </section>
}
