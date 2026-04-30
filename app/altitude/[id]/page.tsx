// app/altitude/[id]/page.tsx
// 知界高度詳細ページ
// レイアウトと導線のみ担当

import Link from 'next/link'
import { supabase } from '@/lib/supabase'

import AppShell from '@/components/layout/AppShell'
import PageContainer from '@/components/layout/PageContainer'

import PageTitle from '@/components/ui/PageTitle'
import SectionCard from '@/components/ui/SectionCard'
import BackLink from '@/components/ui/BackLink'
import EmptyState from '@/components/ui/EmptyState'

export const dynamic = 'force-dynamic'

type Props = {
  params: Promise<{ id: string }>
}

type Altitude = {
  id: string
  name: string
  name_en: string | null
  category: string | null
  altitude_m: number
  country: string | null
  region: string | null
  city: string | null
  area: string | null
  description: string | null
  timeline_label: string | null
}

export default async function AltitudeDetailPage({ params }: Props) {
  const { id } = await params

  const { data: altitude, error } = await supabase
    .from('altitude_masters')
    .select(`
      id,
      name,
      name_en,
      category,
      altitude_m,
      country,
      region,
      city,
      area,
      description,
      timeline_label
    `)
    .eq('id', id)
    .maybeSingle<Altitude>()

  const { count: postCount } = await supabase
    .from('altitude_posts')
    .select('*', { count: 'exact', head: true })
    .eq('altitude_id', id)

  if (error || !altitude) {
    return (
      <AppShell>
        <PageContainer>
          <BackLink
            href="/altitude/all"
            label="すべての知界高度へ戻る"
            className="mb-4"
          />

          <PageTitle title="知界高度の詳細" />

          <SectionCard className="mt-4">
            <EmptyState
              title="知界高度が見つかりません"
              description="対象データを確認してください"
            />
          </SectionCard>
        </PageContainer>
      </AppShell>
    )
  }

  const placeText =
    [altitude.country, altitude.region, altitude.city, altitude.area]
      .filter(Boolean)
      .join(' / ') || '未設定'

  const hasPosts = (postCount ?? 0) > 0

  return (
    <AppShell>
      <PageContainer>
        <BackLink
          href="/altitude/all"
          label="すべての知界高度へ戻る"
          className="mb-4"
        />

        <PageTitle title={`${altitude.name}の知界高度`} />

        <SectionCard className="mt-4">
          <div className="space-y-3">
            <div>
              <p className="text-xs text-gray-500">名前</p>
              <p className="text-sm font-semibold">{altitude.name}</p>
            </div>

            <div>
              <p className="text-xs text-gray-500">英語名</p>
              <p className="text-sm">{altitude.name_en || '未設定'}</p>
            </div>

            <div>
              <p className="text-xs text-gray-500">カテゴリ</p>
              <p className="text-sm">{altitude.category || '未設定'}</p>
            </div>

            <div>
              <p className="text-xs text-gray-500">高さ</p>
              <p className="text-sm">{altitude.altitude_m}m</p>
            </div>

            <div>
              <p className="text-xs text-gray-500">場所</p>
              <p className="text-sm">{placeText}</p>
            </div>

            <div>
              <p className="text-xs text-gray-500">年表ラベル</p>
              <p className="text-sm">{altitude.timeline_label || '未設定'}</p>
            </div>

            <div>
              <p className="text-xs text-gray-500">説明</p>
              <p className="text-sm whitespace-pre-wrap">
                {altitude.description || '未設定'}
              </p>
            </div>
          </div>
        </SectionCard>

        <SectionCard className="mt-4">
          <h2 className="text-sm font-semibold mb-2">
            おすすめ（読む・観る・聴く）
          </h2>

          <p className="text-sm text-gray-500 mb-3">
            ここからつながる、読む・観る・聴くのおすすめを教えてね
          </p>

          <div className="space-y-2">
            <Link
              href={`/altitude/${altitude.id}/new-post`}
              className="block w-full rounded-lg bg-gray-900 px-4 py-3 text-center text-sm font-semibold text-white"
            >
              投稿する
            </Link>

            {hasPosts && (
              <Link
                href={`/altitude/${altitude.id}/posts`}
                className="block w-full rounded-lg border px-4 py-3 text-center text-sm font-semibold text-gray-700"
              >
                ☆投稿あり（{postCount}件）
              </Link>
            )}
          </div>
        </SectionCard>
      </PageContainer>
    </AppShell>
  )
}