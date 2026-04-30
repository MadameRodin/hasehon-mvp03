// app/reading-logs/[id]/page.tsx
// 読書進捗詳細ページ
// レイアウトと導線のみ担当（ロジックは持たない）
// app/reading-logs/[id]/page.tsx

import Link from 'next/link'
import { supabase } from '@/lib/supabase'

import AppShell from '@/components/layout/AppShell'
import PageContainer from '@/components/layout/PageContainer'

import PageTitle from '@/components/ui/PageTitle'
import SectionCard from '@/components/ui/SectionCard'
import BackLink from '@/components/ui/BackLink'

export const dynamic = 'force-dynamic'

type Props = {
  params: Promise<{ id: string }>
}

type ReadingLog = {
  id: string
  user_book_id: string
  read_date: string
  page: number | null
  cumulative_page: number | null
  read_type: string
  memo: string | null
  created_at: string
}

type UserBook = {
  id: string
  book_id: string
}

type Book = {
  id: string
  title: string | null
  total_pages: number | null
}

type LogListItem = {
  id: string
  cumulative_page: number | null
  memo: string | null
  read_date: string | null
  created_at: string | null
}

export default async function ReadingLogDetailPage({ params }: Props) {
  const { id } = await params

  const { data: log, error: logError } = await supabase
    .from('reading_logs')
    .select(
      `
      id,
      user_book_id,
      read_date,
      page,
      cumulative_page,
      read_type,
      memo,
      created_at
      `
    )
    .eq('id', id)
    .maybeSingle()

  if (logError || !log) {
    return (
      <AppShell>
        <PageContainer>
          <BackLink href="/books" label="本一覧へ戻る" className="mb-4" />
          <PageTitle title="進捗の詳細" />

          <SectionCard className="mt-4">
            <p className="text-sm text-gray-500">進捗が見つかりません。</p>
          </SectionCard>
        </PageContainer>
      </AppShell>
    )
  }

  const typedLog = log as ReadingLog

  const { data: userBook } = await supabase
    .from('user_books')
    .select('id, book_id')
    .eq('id', typedLog.user_book_id)
    .maybeSingle()

  const typedUserBook = userBook as UserBook | null

  let book: Book | null = null

  if (typedUserBook) {
    const { data: bookData } = await supabase
      .from('books')
      .select('id, title, total_pages')
      .eq('id', typedUserBook.book_id)
      .maybeSingle()

    book = bookData as Book | null
  }

  const { data: logs } = await supabase
    .from('reading_logs')
    .select('id, cumulative_page, memo, read_date, created_at')
    .eq('user_book_id', typedLog.user_book_id)
    .order('created_at', { ascending: false })

  const logItems = (logs ?? []) as LogListItem[]

  const bookTitle = book?.title || '未設定'
  const totalPages = book?.total_pages ?? null
  const currentPage = typedLog.cumulative_page ?? typedLog.page ?? null

  const isCompleted =
    totalPages !== null &&
    currentPage !== null &&
    currentPage >= totalPages

  const displayStatus =
    currentPage === null || currentPage <= 0
      ? '未読'
      : isCompleted
      ? '読了'
      : '読書中'

  const readDate = typedLog.read_date
    ? new Date(typedLog.read_date).toLocaleDateString('ja-JP')
    : '未設定'

  const createdAt = typedLog.created_at
    ? new Date(typedLog.created_at).toLocaleDateString('ja-JP')
    : '未設定'

  return (
    <AppShell>
      <PageContainer>
        <BackLink
          href={book?.id ? `/books/${book.id}` : '/books'}
          label={book?.id ? '本の詳細へ戻る' : '本一覧へ戻る'}
          className="mb-4"
        />

        <PageTitle title="進捗の詳細" />

        <SectionCard className="mt-4">
          <div className="space-y-3">
            <div>
              <p className="text-xs text-gray-500">本タイトル</p>
              <p className="text-sm font-semibold">{bookTitle}</p>
            </div>

            <div>
              <p className="text-xs text-gray-500">総ページ数</p>
              <p className="text-sm">{totalPages ?? '未設定'}</p>
            </div>

            <div>
              <p className="text-xs text-gray-500">前回までのページ数</p>
              <p className="text-sm">
                {currentPage !== null ? `${currentPage}ページ` : '未設定'}
              </p>
            </div>

            <div>
              <p className="text-xs text-gray-500">進捗ステータス</p>
              <p
                className={`text-sm font-semibold ${
                  displayStatus === '読了'
                    ? 'text-green-600'
                    : displayStatus === '読書中'
                    ? 'text-blue-600'
                    : 'text-gray-500'
                }`}
              >
                【{displayStatus}】
              </p>
            </div>

            <div>
              <p className="text-xs text-gray-500">読書日</p>
              <p className="text-sm">{readDate}</p>
            </div>

            <div>
              <p className="text-xs text-gray-500">読み方</p>
              <p className="text-sm">{typedLog.read_type || '未設定'}</p>
            </div>

            <div>
              <p className="text-xs text-gray-500">登録日</p>
              <p className="text-sm">{createdAt}</p>
            </div>

            <div>
              <p className="text-xs text-gray-500">メモ</p>
              <p className="text-sm whitespace-pre-wrap">
                {typedLog.memo || '未入力'}
              </p>
            </div>
          </div>
        </SectionCard>

        <SectionCard className="mt-4">
          <h2 className="text-sm font-semibold mb-3">この本の進捗一覧</h2>

          {logItems.length === 0 ? (
            <p className="text-sm text-gray-500">進捗記録がありません。</p>
          ) : (
            <div className="space-y-2">
              {logItems.map((logItem) => {
                const displayPage = logItem.cumulative_page ?? null
                const displayDate = logItem.read_date
                  ? new Date(logItem.read_date).toLocaleDateString('ja-JP')
                  : logItem.created_at
                  ? new Date(logItem.created_at).toLocaleDateString('ja-JP')
                  : '日付未登録'

                return (
                  <Link
                    key={logItem.id}
                    href={`/reading-logs/${logItem.id}`}
                    className="block rounded-lg border px-4 py-3 text-sm hover:bg-gray-50"
                  >
                    <p className="font-semibold">
                      {displayPage !== null
                        ? `${displayPage}ページ`
                        : 'ページ未登録'}
                    </p>

                    <p className="text-xs text-gray-500">
                      {displayDate}
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      {logItem.memo || 'メモ未登録'}
                    </p>
                  </Link>
                )
              })}
            </div>
          )}
        </SectionCard>

        <SectionCard className="mt-4">
          <div className="space-y-2">
            <Link
              href={`/reading-logs/new?userBookId=${typedLog.user_book_id}`}
              className="block w-full rounded-lg bg-blue-600 px-4 py-3 text-center text-sm font-semibold text-white"
            >
              ＋ 進捗を追加
            </Link>

            {book?.id ? (
              <Link
                href={`/books/${book.id}`}
                className="block w-full rounded-lg border px-4 py-3 text-center text-sm font-semibold text-gray-700"
              >
                本の詳細へ戻る
              </Link>
            ) : (
              <Link
                href="/books"
                className="block w-full rounded-lg border px-4 py-3 text-center text-sm font-semibold text-gray-700"
              >
                本一覧へ戻る
              </Link>
            )}
          </div>
        </SectionCard>
      </PageContainer>
    </AppShell>
  )
}