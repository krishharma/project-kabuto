import { STATUS_LEGEND } from '../config/projectFacts'
import type { EvidenceStatus } from '../types/project'

export function StatusLabel({ status }: { status: EvidenceStatus }) {
  const meta = STATUS_LEGEND[status]
  return (
    <span className="status" data-status={status} title={meta.description}>
      <i aria-hidden />
      {meta.label}
    </span>
  )
}
