// app/altitude/all/page.tsx
// すべての知界高度一覧ページ
// レイアウトと導線のみ担当
// app/altitude/all/page.tsx

import Link from 'next/link'
import { supabase } from '@/lib/supabase'

import AppShell from '@/components/layout/AppShell'
import PageContainer from '@/components/layout/PageContainer'

import PageTitle from '@/components/ui/PageTitle'
import SectionCard from '@/components/ui/SectionCard'
import EmptyState from '@/components/ui/EmptyState'
import BackLink from '@/components/ui/BackLink'

export const dynamic = 'force-dynamic'

type Altitude = {
  id: string
  name: string
  altitude_m: number
  category: string | null
}

export default async function AltitudeAllPage() {
  const { data: altitudes, error } = await supabase
    .from('altitude_masters')
    .select('id, name, altitude_m, category')
    .order('altitude_m', { ascending: false })

  return (
    <AppShell>
      <PageContainer>

        {/* ← 戻る */}
        <BackLink
          href="/altitude"
          label="あなたの知界高度へ戻る"
          className="mb-4"
        />

        <PageTitle title="すべての知界高度" />

        {/* 説明（トップと統一） */}
        <p className="mt-4 text-xs text-gray-500 leading-relaxed">
          読書で積み上げたページ数を、
          いろいろな高さに重ねて眺める場所です。
        </p>

        <p className="mt-2 text-xs text-gray-400">
          気になる高さを選ぶと、その世界をもう少し詳しく覗けます。
        </p>

        {/* 一覧 */}
        {error || !altitudes || altitudes.length === 0 ? (
          <SectionCard className="mt-4">
            <EmptyState
              title="知界高度がまだありません"
              description="データが入ると一覧が表示されます"
            />
          </SectionCard>
        ) : (
          <div className="mt-4 space-y-3">
            {altitudes.map((item) => (
              <Link key={item.id} href={`/altitude/${item.id}`}>
                <SectionCard>
                  <div className="space-y-1">
                    <p className="text-sm font-semibold">{item.name}</p>
                    <p className="text-xs text-gray-500">
                      高さ: {item.altitude_m.toFixed(3)}m
                    </p>
                    <p className="text-xs text-gray-500">
                      {item.category || 'カテゴリ未設定'}
                    </p>
                  </div>
                </SectionCard>
              </Link>
            ))}
          </div>
        )}
      </PageContainer>
    </AppShell>
  )
}