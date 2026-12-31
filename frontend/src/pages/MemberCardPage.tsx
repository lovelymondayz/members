import { useQuery } from '@tanstack/react-query'
import { useParams } from 'react-router-dom'
import { api } from '../api/client'
import MemberCard from '../components/MemberCard'
import Skeleton from '../components/Skeleton'

interface CardData {
  member_id: string
  member_code: string
  name: string
  tier: string
  store_name: string
  store_logo?: string
  card_color: string
  joined_at: string
  qr_data: string
}

export default function MemberCardPage() {
  const { id } = useParams()

  const { data: card, isLoading } = useQuery({
    queryKey: ['member-card', id],
    queryFn: async () => {
      const res = await api.get(`/members/${id}/card`)
      return res.data as CardData
    },
    enabled: !!id,
  })

  if (isLoading) return <Skeleton className="mx-auto h-56 max-w-md" />
  if (!card) return <p className="text-text-muted">Member not found. Check the link or return to the members list.</p>

  return (
    <div className="mx-auto max-w-md">
      <h1 className="mb-6 text-3xl font-semibold text-text">Membership card</h1>
      <MemberCard
        storeName={card.store_name}
        holderName={card.name}
        memberCode={card.member_code}
        tier={card.tier}
        color={card.card_color}
        joinedAt={card.joined_at ? new Date(card.joined_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : undefined}
        logoUrl={card.store_logo}
      />
      <p className="mt-4 text-sm text-text-muted">The QR code on the card encodes the member code for quick verification.</p>
    </div>
  )
}
