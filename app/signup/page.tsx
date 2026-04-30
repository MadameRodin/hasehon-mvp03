// app/signup/page.tsx
// 新規登録ページ
// レイアウトと導線のみ担当（ロジックは持たない）
// app/signup/page.tsx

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

export default function SignupPage() {
  const router = useRouter()

  const [nickname, setNickname] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  async function handleSignup() {
    setErrorMessage('')

    if (!nickname.trim()) {
      setErrorMessage('ニックネームを入力してください。')
      return
    }

    if (!email.trim()) {
      setErrorMessage('メールアドレスを入力してください。')
      return
    }

    if (!password) {
      setErrorMessage('パスワードを入力してください。')
      return
    }

    setLoading(true)

    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
    })

    if (error) {
      setLoading(false)
      setErrorMessage('新規登録に失敗しました。')
      return
    }

    const userId = data.user?.id

    if (!userId) {
      setLoading(false)
      setErrorMessage('ユーザー情報を取得できませんでした。')
      return
    }

    const { error: profileError } = await supabase.from('profiles').upsert({
      id: userId,
      email: email.trim(),
      nickname: nickname.trim(),
    })

    setLoading(false)

    if (profileError) {
      setErrorMessage('プロフィール保存に失敗しました。')
      return
    }

    router.push('/')
  }

  return (
    <AppShell>
      <PageContainer>
        <PageTitle title="新規登録" />

        <SectionCard className="mt-4">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">
                ニックネーム
              </label>
              <input
                type="text"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                className="w-full h-11 rounded-lg border px-3 text-sm bg-white"
                placeholder="ニックネーム"
              />
            </div>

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
              <PrimaryButton onClick={handleSignup} disabled={loading}>
                {loading ? '登録中...' : '登録する'}
              </PrimaryButton>

              <SecondaryButton onClick={() => router.push('/')}>
                トップへ戻る
              </SecondaryButton>
            </div>
          </div>
        </SectionCard>

        <div className="mt-4 text-center text-sm text-gray-600">
          すでにアカウントをお持ちの方は{' '}
          <Link href="/login" className="text-blue-600 hover:underline">
            ログイン
          </Link>
        </div>
      </PageContainer>
    </AppShell>
  )
}