// app/page.tsx
// トップページ（今日の入口・概要ダッシュボード）
// 主要導線と、読書状態の概要を表示する
// app/page.tsx

'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { supabase } from '@/lib/supabase'

import AppShell from '@/components/layout/AppShell'
import PageContainer from '@/components/layout/PageContainer'
import PageTitle from '@/components/ui/PageTitle'
import SectionCard from '@/components/ui/SectionCard'
import EmptyState from '@/components/ui/EmptyState'

type Profile = {
  nickname: string | null
}

type Book = {
  id: string
  title: string | null
  author: string | null
  total_pages: number | null
}

type UserBook = {
  id: string
  status: string | null
  current_page: number | null
  created_at: string
  book: Book | null
}

export default function HomePage() {
  const [loading, setLoading] = useState(true)
  const [loggedIn, setLoggedIn] = useState(false)
  const [nickname, setNickname] = useState<string | null>(null)
  const [userBooks, setUserBooks] = useState<UserBook[]>([])
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    async function loadDashboard() {
      setLoading(true)
      setErrorMessage('')

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser()

      if (userError || !user) {
        setLoggedIn(false)
        setLoading(false)
        return
      }

      setLoggedIn(true)

      const { data: profile } = await supabase
        .from('profiles')
        .select('nickname')
        .eq('id', user.id)
        .maybeSingle<Profile>()

      setNickname(profile?.nickname || user.email || 'ログイン中')

      const { data, error } = await supabase
        .from('user_books')
        .select(`
          id,
          status,
          current_page,
          created_at,
          book:books (
            id,
            title,
            author,
            total_pages
          )
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      if (error) {
        setErrorMessage('ダッシュボードの読み込みに失敗しました。')
        setLoading(false)
        return
      }

      setUserBooks((data ?? []) as UserBook[])
      setLoading(false)
    }

    loadDashboard()
  }, [])

  const totalReadPages = useMemo(() => {
    return userBooks.reduce((sum, item) => {
      const currentPage = item.current_page ?? 0
      const totalPages = item.book?.total_pages ?? 0

      if (currentPage > 0) return sum + currentPage
      if (item.status === '読了' && totalPages > 0) return sum + totalPages

      return sum
    }, 0)
  }, [userBooks])

  const readingBooks = userBooks
    .filter((item) => item.status === '読書中')
    .slice(0, 3)

  const recentBooks = userBooks.slice(0, 3)

  const altitudeCm = totalReadPages / 10

  return (
    <AppShell>
      <PageContainer>
        <PageTitle title="馳せる本棚" />

        {loading ? (
          <SectionCard className="mt-4">
            <p className="text-sm text-gray-500">読み込み中です...</p>
          </SectionCard>
        ) : !loggedIn ? (
          <SectionCard className="mt-4">
            <EmptyState
              title="ログインが必要です"
              description="あなたの本棚を見るにはログインしてください"
            />

            <Link
              href="/login"
              className="mt-4 block w-full rounded-lg bg-blue-600 px-4 py-3 text-center text-sm font-semibold text-white"
            >
              ログインする
            </Link>
          </SectionCard>
        ) : (
          <>
            <SectionCard className="mt-4">
              <p className="text-sm text-gray-500">ようこそ</p>
              <p className="mt-1 text-lg font-semibold">
                {nickname} さんの馳せる本棚
              </p>

              <div className="mt-4 rounded-lg border bg-gray-50 px-4 py-3">
                <p className="text-xs text-gray-500">あなたの知界高度</p>
                <p className="mt-1 text-sm font-semibold">
                  {totalReadPages}ページ / 約{altitudeCm.toFixed(1)}cm
                </p>
              </div>
            </SectionCard>

            <SectionCard className="mt-4">
              <div className="space-y-2">
                <Link
                  href="/books"
                  className="block w-full rounded-lg bg-blue-600 px-4 py-3 text-center text-sm font-semibold text-white"
                >
                  本棚を見る
                </Link>

                <Link
                  href="/books/new"
                  className="block w-full rounded-lg border px-4 py-3 text-center text-sm font-semibold text-gray-700"
                >
                  ＋ 本を追加する
                </Link>

                <Link
                  href="/altitude"
                  className="block w-full rounded-lg border px-4 py-3 text-center text-sm font-semibold text-gray-700"
                >
                  知界高度を見る
                </Link>
              </div>
            </SectionCard>

            {errorMessage ? (
              <SectionCard className="mt-4">
                <p className="text-sm text-red-600">{errorMessage}</p>
              </SectionCard>
            ) : null}

            <SectionCard className="mt-4">
              <h2 className="text-sm font-semibold mb-3">読書中の本</h2>

              {readingBooks.length === 0 ? (
                <EmptyState
                  title="読書中の本はありません"
                  description="進捗を追加すると、ここに表示されます"
                />
              ) : (
                <div className="space-y-2">
                  {readingBooks.map((item) => {
                    const book = item.book
                    if (!book) return null

                    return (
                      <Link
                        key={item.id}
                        href={`/books/${book.id}`}
                        className="block rounded-lg border px-4 py-3 hover:bg-gray-50"
                      >
                        <p className="text-sm font-semibold">
                          {book.title || 'タイトルなし'}
                        </p>
                        <p className="text-xs text-gray-500">
                          {item.current_page ?? 0}
                          {book.total_pages
                            ? ` / ${book.total_pages}ページ`
                            : 'ページ'}
                        </p>
                      </Link>
                    )
                  })}
                </div>
              )}
            </SectionCard>

            <SectionCard className="mt-4">
              <h2 className="text-sm font-semibold mb-3">最近追加した本</h2>

              {recentBooks.length === 0 ? (
                <EmptyState
                  title="まだ本がありません"
                  description="「＋ 本を追加する」から登録できます"
                />
              ) : (
                <div className="space-y-2">
                  {recentBooks.map((item) => {
                    const book = item.book
                    if (!book) return null

                    return (
                      <Link
                        key={item.id}
                        href={`/books/${book.id}`}
                        className="block rounded-lg border px-4 py-3 hover:bg-gray-50"
                      >
                        <p className="text-sm font-semibold">
                          {book.title || 'タイトルなし'}
                        </p>
                        <p className="text-xs text-gray-500">
                          {book.author || '著者不明'}
                        </p>
                      </Link>
                    )
                  })}
                </div>
              )}
            </SectionCard>
          </>
        )}
      </PageContainer>
    </AppShell>
  )
}