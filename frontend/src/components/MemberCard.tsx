import { QRCodeSVG } from 'qrcode.react'
import CardShell from './CardShell'

interface MemberCardProps {
  storeName: string
  holderName?: string
  memberCode: string
  tier: string
  color: string
  joinedAt?: string
  logoUrl?: string
  className?: string
}

/** The card a member carries. The QR code holds the member code and nothing else. */
export default function MemberCard({ storeName, holderName, memberCode, tier, color, joinedAt, logoUrl, className }: MemberCardProps) {
  return (
    <CardShell
      color={color}
      className={className}
      face={
        <div className="flex items-start justify-between gap-3">
          {/* Long names step down a size so the card keeps its real proportions in print. */}
          <p className={`line-clamp-2 min-w-0 break-words font-semibold ${storeName.length > 24 ? 'text-base' : 'text-xl'}`}>{storeName}</p>
          <div className="flex shrink-0 items-center gap-2">
            <p className="text-sm font-semibold capitalize">{tier}</p>
            {logoUrl && <img src={logoUrl} alt="" className="h-10 w-10 rounded-full bg-surface object-cover" />}
          </div>
        </div>
      }
      panel={
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            {holderName && <p className="line-clamp-2 break-words text-sm">{holderName}</p>}
            <p className="break-words text-lg font-semibold tabular-nums">{memberCode}</p>
            {joinedAt && <p className="text-xs text-text-muted">Member since {joinedAt}</p>}
          </div>
          <QRCodeSVG value={memberCode} size={72} className="shrink-0" title={`QR code for ${memberCode}`} />
        </div>
      }
    />
  )
}
