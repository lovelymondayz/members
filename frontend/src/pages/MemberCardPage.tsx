import { useQuery } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Printer } from 'lucide-react'
import { api } from '../api/client'
import { shortDate } from '../lib/format'
import { useAuthStore } from '../store/authStore'
import LoadError from '../components/LoadError'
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
  joined_at: string | null
  qr_data: string
}

export default function MemberCardPage() {
  const { id } = useParams()
  const canSeeMembers = useAuthStore((s) => s.user?.role !== 'member')

  const { data: card, isLoading, error, refetch } = useQuery({
    queryKey: ['member-card', id],
    queryFn: async () => {
      const res = await api.get(`/members/${id}/card`)
      return res.data as CardData
    },
    enabled: !!id,
  })

  const heading = <h1 className="no-print text-3xl font-semibold text-text">Membership card</h1>
  const back = canSeeMembers && (
    <Link to="/members" className="btn btn-quiet no-print -ml-3 mb-2">
      <ArrowLeft size={20} strokeWidth={1.5} aria-hidden="true" />
      All members
    </Link>
  )

  return (
    <div className="mx-auto max-w-md">
      {back}
      {heading}
      {isLoading ? (
        <Skeleton className="mt-6 aspect-card w-full" label="Loading the card" />
      ) : isAxiosError(error) && error.response?.status === 404 ? (
        <p role="alert" className="panel mt-6 p-6 text-text-muted">This member doesn't exist, or was removed. Go back to the list to find the right card.</p>
      ) : error || !card ? (
        <LoadError what="this card" error={error} onRetry={refetch} />
      ) : (
        <>
          <MemberCard
            className="print-card mt-6 animate-enter"
            storeName={card.store_name}
            holderName={card.name}
            memberCode={card.member_code}
            tier={card.tier}
            color={card.card_color}
            joinedAt={card.joined_at ? shortDate(card.joined_at) : undefined}
            logoUrl={card.store_logo}
          />
          <div className="no-print mt-6 flex flex-wrap items-center gap-4">
            <button type="button" onClick={() => window.print()} className="btn btn-primary">
              <Printer size={20} strokeWidth={1.5} aria-hidden="true" />
              Print card
            </button>
            <p className="flex-1 basis-48 text-sm text-text-muted">Prints at bank card size, 85.6 by 54 mm. Scan the QR code to read the member code.</p>
          </div>
        </>
      )}
    </div>
  )
}
