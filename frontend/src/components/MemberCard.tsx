import { QRCodeSVG } from 'qrcode.react'

interface MemberCardProps {
  storeName: string
  holderName: string
  memberCode: string
  tier: string
  color: string
  joinedAt?: string
  logoUrl?: string
}

/** The product's signature object: a store-branded membership card. */
export default function MemberCard({ storeName, holderName, memberCode, tier, color, joinedAt, logoUrl }: MemberCardProps) {
  return (
    <div className="rounded-xl p-6 text-white shadow-md" style={{ backgroundColor: color }}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-white/80">{storeName}</p>
          <h2 className="mt-1 text-xl font-semibold">{holderName || 'Unassigned member'}</h2>
        </div>
        {logoUrl && <img src={logoUrl} alt="" className="h-12 w-12 rounded-full bg-white/20" />}
      </div>
      <div className="mt-10 flex items-end justify-between gap-4">
        <div>
          <p className="text-xs text-white/80">Member code</p>
          <p className="font-mono text-lg font-semibold">{memberCode}</p>
          {joinedAt && <p className="mt-2 text-xs text-white/80">Member since {joinedAt}</p>}
        </div>
        <div className="text-right">
          <span className="inline-block rounded-full bg-white/20 px-3 py-1 text-sm font-medium capitalize">{tier}</span>
          <div className="mt-3 rounded-lg bg-white p-2">
            <QRCodeSVG value={memberCode} size={72} />
          </div>
        </div>
      </div>
    </div>
  )
}
