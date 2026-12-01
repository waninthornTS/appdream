import { actionLabel, ago, detailText, fmtDateTime } from './api'
import { Empty, Who } from './AdminLayout'

/** ตาราง log: เวลา · ใคร (ล็อกอินเป็นใคร) · ทำอะไร · รายละเอียด · อุปกรณ์ */
export default function LogTable({ rows, compact = false, fresh }) {
  if (!rows.length) return <Empty>ยังไม่มีกิจกรรม</Empty>
  return (
    <div className="adm-table-wrap">
      <table className="adm-table">
        <thead>
          <tr>
            <th>เวลา</th>
            <th>ใคร</th>
            <th>ทำอะไร</th>
            {!compact && <th>รายละเอียด</th>}
            {!compact && <th>อุปกรณ์</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => {
            const [e, label] = actionLabel(r.action)
            return (
              <tr key={r.id} className={fresh?.has(r.id) ? 'fresh' : ''}>
                <td className="t-time" title={r.at}>
                  {fmtDateTime(r.at)}
                  <small>{ago(r.at)}</small>
                </td>
                <td>
                  <Who who={r.who} name={r.who_name} />
                </td>
                <td>
                  <span className="t-act">
                    <span aria-hidden="true">{e}</span> {label}
                  </span>
                  {compact && detailText(r) && <small className="t-sub">{detailText(r)}</small>}
                </td>
                {!compact && <td className="t-detail">{detailText(r) || '—'}</td>}
                {!compact && <td className="t-dev">{r.device || '—'}</td>}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
