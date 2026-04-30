// components/layout/AppHeader.tsx
// アプリ上部の共通ヘッダーコンポーネント
// タイトルや補助導線の表示のみ担当する
// components/layout/AppHeader.tsx

'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

type Profile = {
  nickname: string | null
}

export default function AppHeader() {
  const [nickname, setNickname] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadLoginState() {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        setLoading(false)
        return
      }

      const { data } = await supabase
        .from('profiles')
        .select('nickname')
        .eq('id', user.id)
        .maybeSingle<Profile>()

      setNickname(data?.nickname || user.email || 'ログイン中')
      setLoading(false)
    }

    loadLoginState()
  }, [])

  async function handleLogout() {
    await supabase.auth.signOut()
    window.location.href = '/'
  }

  return (
    <header className="w-full border-b bg-white">
      <div className="max-w-md mx-auto px-4 h-14 flex items-center justify-between gap-3">
        <div className="text-lg">≡</div>

        <div className="text-sm font-semibold">
          馳せる本棚
        </div>

        <div className="flex items-center gap-2 text-xs">
          {loading ? (
            <span className="text-gray-400">確認中</span>
          ) : nickname ? (
            <>
              <span className="max-w-[90px] truncate text-gray-600">
                👤 {nickname}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="underline text-gray-500"
              >
                ログアウト
              </button>
            </>
          ) : (
            <Link href="/login" className="underline text-blue-600">
              ログイン
            </Link>
          )}

          <span className="text-lg">🔔</span>
        </div>
      </div>
    </header>
  )
}