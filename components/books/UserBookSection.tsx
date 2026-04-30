// components/books/UserBookSection.tsx
// ユーザーの読書状況や本詳細内の関連情報をまとめて表示するコンポーネント
// 表示と導線のみ担当（データ処理は親に委譲）
// components/books/UserBookSection.tsx

'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

import SectionCard from '@/components/ui/SectionCard'

type Props = {
  bookId: string
  totalPages: number | null
}

type UserBook = {
  id: string
  status: string
  current_page: number
}

type LatestLog = {
  id: string
  cumulative_page: number | null
}

export default function UserBookSection({ bookId, totalPages }: Props) {
  const [loading, setLoading] = useState(true)
  const [userBook, setUserBook] = useState<UserBook | null>(null)
  const [latestLog, setLatestLog] = useState<LatestLog | null>(null)

  useEffect(() => {
    async function loadUserBook() {
      setLoading(true)

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser()

      if (userError || !user) {
        setLoading(false)
        return
      }

      const { data: userBookData, error: userBookError } = await supabase
        .from('user_books')
        .select('id, status, current_page')
        .eq('user_id', user.id)
        .eq('book_id', bookId)
        .maybeSingle()

      if (userBookError || !userBookData) {
        setLoading(false)
        return
      }

      setUserBook(userBookData as UserBook)

      const { data: latestLogData } = await supabase
        .from('reading_logs')
        .select('id, cumulative_page')
        .eq('user_book_id', userBookData.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle()

      if (latestLogData) {
        setLatestLog(latestLogData as LatestLog)
      }

      setLoading(false)
    }

    loadUserBook()
  }, [bookId])

  if (loading) {
    return (
      <SectionCard className="mt-4">
        <h2 className="text-sm font-semibold mb-3">本の進捗</h2>
        <p className="text-sm text-gray-500">読み込み中です...</p>
      </SectionCard>
    )
  }

  if (!userBook) {
    return (
      <SectionCard className="mt-4">
        <h2 className="text-sm font-semibold mb-3">本の進捗</h2>
        <p className="text-sm font-semibold text-gray-500">【未読】</p>
        <p className="mt-2 text-sm text-gray-700">
          前回までのページ数：未登録
        </p>
        <p className="mt-2 text-sm text-gray-500">
          この本はまだあなたの本棚に登録されていません。
        </p>
      </SectionCard>
    )
  }

  const currentPage =
    latestLog?.cumulative_page ?? userBook.current_page ?? 0

  let displayStatus: '未読' | '読書中' | '読了' =
    (userBook.status as '未読' | '読書中' | '読了') || '未読'

  if (totalPages !== null && currentPage >= totalPages && currentPage > 0) {
    displayStatus = '読了'
  } else if (currentPage > 0) {
    displayStatus = '読書中'
  } else {
    displayStatus = '未読'
  }

  return (
    <SectionCard className="mt-4">
      <h2 className="text-sm font-semibold mb-3">本の進捗</h2>

      <p
        className={`font-semibold ${
          displayStatus === '読了'
            ? 'text-green-600'
            : displayStatus === '読書中'
            ? 'text-blue-600'
            : 'text-gray-500'
        }`}
      >
        【{displayStatus}】
      </p>

      <p className="mt-2 text-sm text-gray-700">
        前回までのページ数：
        {currentPage > 0 ? `${currentPage}ページ` : '未登録'}
      </p>

      <div className="mt-4 space-y-2">
        <Link
          href={`/reading-logs/new?userBookId=${userBook.id}`}
          className="block w-full rounded-lg bg-blue-600 px-4 py-3 text-center text-sm font-semibold text-white"
        >
          ＋ 進捗を追加
        </Link>

        <Link
          href={`/books/${userBook.id}/cast`}
          className="block w-full rounded-lg bg-purple-700 px-4 py-3 text-center text-sm font-semibold text-white"
        >
          本キャスごっこ＋
        </Link>
      </div>
    </SectionCard>
  )
}