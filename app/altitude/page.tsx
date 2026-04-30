// app/altitude/page.tsx
// 知界高度トップページ
// ブラウザ側のログイン状態を使って、今の知界高度を表示する
// 現在地を必ず含む軽量一覧を表示する
// app/altitude/page.tsx

'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

import AppShell from '@/components/layout/AppShell'
import PageContainer from '@/components/layout/PageContainer'
import PageTitle from '@/components/ui/PageTitle'
import SectionCard from '@/components/ui/SectionCard'
import EmptyState from '@/components/ui/EmptyState'

type Altitude = {
  id: string
  name: string
  altitude_m: number
}

export default function AltitudePage() {
  const [loading, setLoading] = useState(true)
  const [totalPages, setTotalPages] = useState(0)
  const [altitudes, setAltitudes] = useState<Altitude[]>([])
  const [currentAltitude, setCurrentAltitude] = useState<Altitude | null>(null)

  useEffect(() => {
    async function fetchData() {
      setLoading(true)

      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        setLoading(false)
        return
      }

      const { data: userBooks } = await supabase
        .from('user_books')
        .select('current_page')
        .eq('user_id', user.id)

      const total =
        userBooks?.reduce((sum, item) => sum + (item.current_page ?? 0), 0) ?? 0

      setTotalPages(total)

      const totalM = total / 1000

      const { data: altitudeData } = await supabase
        .from('altitude_masters')
        .select('id, name, altitude_m')
        .order('altitude_m', { ascending: false })

      if (!altitudeData) {
        setLoading(false)
        return
      }

      // 高い順の中から、到達済みの一番高い地点を取得
      const current =
        altitudeData.find((item) => totalM >= item.altitude_m) ?? null

      setCurrentAltitude(current)

      const MAX_DISPLAY = 10
      let list: Altitude[] = []

      if (current) {
        const index = altitudeData.findIndex((a) => a.id === current.id)

        const beforeCount = 5
        const afterCount = MAX_DISPLAY - beforeCount - 1

        let start = Math.max(0, index - beforeCount)
        let end = Math.min(altitudeData.length, index + afterCount + 1)

        if (end - start < MAX_DISPLAY) {
          start = Math.max(0, end - MAX_DISPLAY)
          end = Math.min(altitudeData.length, start + MAX_DISPLAY)
        }

        list = altitudeData.slice(start, end)
      } else {
        list = altitudeData.slice(-MAX_DISPLAY)
      }

      setAltitudes(list)
      setLoading(false)
    }

    fetchData()
  }, [])

  const totalCm = totalPages / 10
  const totalM = totalPages / 1000

  return (
    <AppShell>
      <PageContainer>
        <PageTitle title="あなたの知界高度" />

        {loading ? (
          <SectionCard className="mt-4">
            <p className="text-sm text-gray-500">読み込み中...</p>
          </SectionCard>
        ) : (
          <SectionCard className="mt-4">
            <p className="text-xs text-gray-500">あなたの知界高度：今は</p>

            <p className="mt-2 text-lg font-semibold">
              {currentAltitude
                ? `${currentAltitude.name}の高さ`
                : 'はじまりの地点'}
            </p>

            <p className="mt-2 text-sm text-gray-700">
              {totalPages}ページ / 約{totalCm.toFixed(1)}cm
            </p>

            <p className="text-sm text-gray-600">
              今の高さ：{totalM.toFixed(3)}m
            </p>

            <Link
              href="/altitude/all"
              className="mt-4 block w-full rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-center text-sm font-semibold text-blue-700"
            >
              すべての知界高度を覗く
            </Link>
          </SectionCard>
        )}

        <p className="mt-4 text-xs text-gray-500 leading-relaxed">
          読書で積み上げたページ数を、
          いろいろな高さに重ねて眺める場所です。
        </p>

        <p className="mt-2 text-xs text-gray-400">
          気になる高さを選ぶと、その世界をもう少し詳しく覗けます。
        </p>

        {altitudes.length === 0 ? (
          <SectionCard className="mt-4">
            <EmptyState
              title="知界高度がまだありません"
              description="データが入ると表示されます"
            />
          </SectionCard>
        ) : (
          <div className="mt-4 space-y-3">
            {altitudes.map((item) => {
              const isCurrent = item.id === currentAltitude?.id

              return (
                <Link key={item.id} href={`/altitude/${item.id}`}>
                  <SectionCard
                    className={isCurrent ? 'border-blue-500 bg-blue-50' : ''}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold">
                          {isCurrent ? '🚶 今ここ：' : ''}
                          {item.name}
                        </p>
                        <p className="text-xs text-gray-500">
                          高さ: {item.altitude_m.toFixed(3)}m
                        </p>
                      </div>

                      {isCurrent ? (
                        <span className="text-xs font-semibold text-blue-600">
                          現在地
                        </span>
                      ) : null}
                    </div>
                  </SectionCard>
                </Link>
              )
            })}
          </div>
        )}
      </PageContainer>
    </AppShell>
  )
}