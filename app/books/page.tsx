// app/books/page.tsx
// 本一覧ページ
// ログイン中ユーザーの user_books を起点に、本棚を表示する
// app/books/page.tsx

'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

import AppShell from '@/components/layout/AppShell'
import PageContainer from '@/components/layout/PageContainer'

import PageTitle from '@/components/ui/PageTitle'
import SectionCard from '@/components/ui/SectionCard'
import EmptyState from '@/components/ui/EmptyState'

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
  book: Book | null
}

export default function BooksPage() {
  const [loading, setLoading] = useState(true)
  const [userBooks, setUserBooks] = useState<UserBook[]>([])
  const [errorMessage, setErrorMessage] = useState('')
  const [loggedIn, setLoggedIn] = useState(false)

  useEffect(() => {
    async function fetchBooks() {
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

      const { data, error } = await supabase
        .from('user_books')
        .select(`
          id,
          status,
          current_page,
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
        setErrorMessage('本棚の読み込みに失敗しました。')
        setLoading(false)
        return
      }

      setUserBooks((data ?? []) as UserBook[])
      setLoading(false)
    }

    fetchBooks()
  }, [])

  return (
    <AppShell>
      <PageContainer>
        <PageTitle title="本棚" />

        <Link
          href="/books/new"
          className="mt-4 block w-full rounded-lg bg-blue-600 px-4 py-3 text-center text-sm font-semibold text-white"
        >
          ＋ 本を追加
        </Link>

        {loading ? (
          <SectionCard className="mt-4">
            <p className="text-sm text-gray-500">読み込み中です...</p>
          </SectionCard>
        ) : !loggedIn ? (
          <SectionCard className="mt-4">
            <EmptyState
              title="ログインが必要です"
              description="本棚を見るにはログインしてください"
            />

            <Link
              href="/login"
              className="mt-4 block w-full rounded-lg border px-4 py-3 text-center text-sm font-semibold text-gray-700"
            >
              ログインする
            </Link>
          </SectionCard>
        ) : errorMessage ? (
          <SectionCard className="mt-4">
            <p className="text-sm text-red-600">{errorMessage}</p>
          </SectionCard>
        ) : userBooks.length === 0 ? (
          <SectionCard className="mt-4">
            <EmptyState
              title="まだ本がありません"
              description="「＋ 本を追加」から登録できます"
            />
          </SectionCard>
        ) : (
          <div className="mt-4 space-y-3">
            {userBooks.map((userBook) => {
              const book = userBook.book

              if (!book) return null

              return (
                <Link key={userBook.id} href={`/books/${book.id}`}>
                  <SectionCard>
                    <p className="text-sm font-semibold">
                      {book.title || 'タイトルなし'}
                    </p>

                    <p className="text-xs text-gray-500 mt-1">
                      {book.author || '著者不明'}
                    </p>

                    <p className="text-xs text-gray-500 mt-2">
                      【{userBook.status || '未読'}】
                      {userBook.current_page && userBook.current_page > 0
                        ? ` ${userBook.current_page}ページ`
                        : ' 進捗未登録'}
                      {book.total_pages ? ` / ${book.total_pages}ページ` : ''}
                    </p>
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