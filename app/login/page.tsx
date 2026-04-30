// app/login/page.tsx
// ログインページ
// レイアウトと導線のみ担当（ロジックは持たない）
// app/login/page.tsx

'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

import AppShell from '@/components/layout/AppShell'
import PageContainer from '@/components/layout/PageContainer'

import PageTitle from '@/components/ui/PageTitle'
import SectionCard from '@/components/ui/SectionCard'
import PrimaryButton from '@/components/ui/PrimaryButton'
import SecondaryButton from '@/components/ui/SecondaryButton'

export default function LoginPage() {
  const router = useRouter()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  async function handleLogin() {
    setErrorMessage('')

    if (!email.trim()) {
      setErrorMessage('メールアドレスを入力してください。')
      return
    }

    if (!password) {
      setErrorMessage('パスワードを入力してください。')
      return
    }

    setLoading(true)

    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    })

    setLoading(false)

    if (error) {
      setErrorMessage('ログインに失敗しました。メールアドレスまたはパスワードを確認してください。')
      return
    }

    router.push('/')
  }

  return (
    <AppShell>
      <PageContainer>
        <PageTitle title="ログイン" />

        <SectionCard className="mt-4">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">
                メールアドレス
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-11 rounded-lg border px-3 text-sm bg-white"
                placeholder="example@email.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                パスワード
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-11 rounded-lg border px-3 text-sm bg-white"
                placeholder="パスワード"
              />
            </div>

            {errorMessage ? (
              <p className="text-sm text-red-600">{errorMessage}</p>
            ) : null}

            <div className="space-y-2 pt-2">
              <PrimaryButton onClick={handleLogin} disabled={loading}>
                {loading ? 'ログイン中...' : 'ログインする'}
              </PrimaryButton>

              <SecondaryButton onClick={() => router.push('/')}>
                トップへ戻る
              </SecondaryButton>
            </div>
          </div>
        </SectionCard>

        <div className="mt-4 text-center text-sm text-gray-600">
          アカウントをお持ちでない方は{' '}
          <Link href="/signup" className="text-blue-600 hover:underline">
            新規登録
          </Link>
        </div>
      </PageContainer>
    </AppShell>
  )
}