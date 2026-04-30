// app/reading-logs/new/page.tsx
// 読書進捗追加ページ
// レイアウトと導線のみ担当（ロジックは持たない）
// app/reading-logs/new/page.tsx

'use client'

import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { supabase } from '@/lib/supabase'

import AppShell from '@/components/layout/AppShell'
import PageContainer from '@/components/layout/PageContainer'

import PageTitle from '@/components/ui/PageTitle'
import SectionCard from '@/components/ui/SectionCard'
import PrimaryButton from '@/components/ui/PrimaryButton'
import SecondaryButton from '@/components/ui/SecondaryButton'
import BackLink from '@/components/ui/BackLink'

type UserBook = {
  id: string
  book_id: string
  current_page: number | null
  status: string | null
}

type Book = {
  id: string
  title: string | null
  total_pages: number | null
}

type LatestLog = {
  id: string
  cumulative_page: number | null
}

export default function NewReadingLogPage() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const userBookId = searchParams.get('userBookId')

  const [userBook, setUserBook] = useState<UserBook | null>(null)
  const [book, setBook] = useState<Book | null>(null)
  const [latestLog, setLatestLog] = useState<LatestLog | null>(null)

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  const [cumulativePage, setCumulativePage] = useState('')
  const [memo, setMemo] = useState('')

  useEffect(() => {
    async function fetchInitialData() {
      if (!userBookId) {
        setErrorMessage('対象の本が指定されていません。')
        setLoading(false)
        return
      }

      const { data: userBookData, error: userBookError } = await supabase
        .from('user_books')
        .select('id, book_id, current_page, status')
        .eq('id', userBookId)
        .maybeSingle<UserBook>()

      if (userBookError || !userBookData) {
        setErrorMessage('対象の読書データを読み込めませんでした。')
        setLoading(false)
        return
      }

      setUserBook(userBookData)

      const { data: bookData, error: bookError } = await supabase
        .from('books')
        .select('id, title, total_pages')
        .eq('id', userBookData.book_id)
        .maybeSingle<Book>()

      if (bookError || !bookData) {
        setErrorMessage('本の情報を読み込めませんでした。')
        setLoading(false)
        return
      }

      setBook(bookData)

      const { data: latestLogData } = await supabase
        .from('reading_logs')
        .select('id, cumulative_page')
        .eq('user_book_id', userBookData.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle<LatestLog>()

      if (latestLogData) {
        setLatestLog(latestLogData)
      }

      setLoading(false)
    }

    fetchInitialData()
  }, [userBookId])

  const previousPage =
    latestLog?.cumulative_page ?? userBook?.current_page ?? null

  const totalPages = book?.total_pages ?? null

  let currentStatus: '未読' | '読書中' | '読了' = '未読'

  if (previousPage !== null && previousPage > 0) {
    if (totalPages !== null && previousPage >= totalPages) {
      currentStatus = '読了'
    } else {
      currentStatus = '読書中'
    }
  }

  function handleComplete() {
    if (totalPages !== null) {
      setCumulativePage(String(totalPages))
    }
  }

  async function handleSave() {
    setErrorMessage('')

    if (!userBookId) {
      setErrorMessage('対象の本が指定されていません。')
      return
    }

    const parsedCumulative =
      cumulativePage.trim() === '' ? null : Number(cumulativePage)

    if (parsedCumulative === null || Number.isNaN(parsedCumulative)) {
      setErrorMessage('どこまで読んだかは数字で入力してください。')
      return
    }

    if (parsedCumulative < 0) {
      setErrorMessage('0以上の数字を入力してください。')
      return
    }

    if (totalPages !== null && parsedCumulative > totalPages) {
      setErrorMessage('総ページ数を超えています。')
      return
    }

    if (previousPage !== null && parsedCumulative < previousPage) {
      setErrorMessage('前回までのページ数より小さい値は入れられません。')
      return
    }

    setSaving(true)

    const today = new Date().toISOString().split('T')[0]

    const { data: insertedLog, error: insertError } = await supabase
      .from('reading_logs')
      .insert({
        user_book_id: userBookId,
        read_date: today,
        page: null,
        cumulative_page: parsedCumulative,
        read_type: '通読',
        memo: memo.trim() || null,
      })
      .select('id')
      .single()

    if (insertError || !insertedLog) {
      setErrorMessage('進捗の保存に失敗しました。')
      setSaving(false)
      return
    }

    let nextStatus: '未読' | '読書中' | '読了' = '未読'

    if (parsedCumulative > 0) {
      if (totalPages !== null && parsedCumulative >= totalPages) {
        nextStatus = '読了'
      } else {
        nextStatus = '読書中'
      }
    }

    const { error: updateError } = await supabase
      .from('user_books')
      .update({
        current_page: parsedCumulative,
        status: nextStatus,
      })
      .eq('id', userBookId)

    if (updateError) {
      setErrorMessage('読書状態の更新に失敗しました。')
      setSaving(false)
      return
    }

    setSaving(false)
    router.push(`/reading-logs/${insertedLog.id}`)
    router.refresh()
  }

  return (
    <AppShell>
      <PageContainer>
        <BackLink
          href={
            userBook?.book_id
              ? `/books/${userBook.book_id}`
              : '/books'
          }
          label={userBook?.book_id ? '本の詳細へ戻る' : '本一覧へ戻る'}
          className="mb-4"
        />

        <PageTitle title="進捗を追加" />

        {loading ? (
          <SectionCard className="mt-4">
            <p className="text-sm text-gray-500">読み込み中です...</p>
          </SectionCard>
        ) : (
          <>
            <SectionCard className="mt-4">
              <div className="space-y-3">
                <div>
                  <p className="text-xs text-gray-500">本タイトル</p>
                  <p className="text-sm font-semibold">
                    {book?.title || '未設定'}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">総ページ数</p>
                  <p className="text-sm">
                    {totalPages ?? '未設定'}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">前回までのページ数</p>
                  <p className="text-sm">
                    {previousPage ?? '未設定'}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">進捗ステータス</p>
                  <p
                    className={`text-sm font-semibold ${
                      currentStatus === '読了'
                        ? 'text-green-600'
                        : currentStatus === '読書中'
                        ? 'text-blue-600'
                        : 'text-gray-500'
                    }`}
                  >
                    【{currentStatus}】
                  </p>
                </div>
              </div>
            </SectionCard>

            <SectionCard className="mt-4">
              <div className="space-y-4">
                {currentStatus !== '読了' && (
                  <div className="space-y-2">
                    <SecondaryButton
                      onClick={handleComplete}
                      disabled={totalPages === null}
                    >
                      読了にする
                    </SecondaryButton>

                    <p className="text-xs text-gray-500">
                      押すと、どこまで読んだかに総ページ数が入ります。
                    </p>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium mb-1">
                    どこまで読んだか
                  </label>
                  <input
                    type="number"
                    value={cumulativePage}
                    onChange={(e) => setCumulativePage(e.target.value)}
                    className="w-full h-11 rounded-lg border px-3 text-sm bg-white"
                    placeholder="例：150"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    メモ
                  </label>
                  <textarea
                    value={memo}
                    onChange={(e) => setMemo(e.target.value)}
                    className="w-full rounded-lg border px-3 py-3 text-sm bg-white min-h-[120px]"
                    placeholder="気づいたこと、感想など"
                  />
                </div>

                {errorMessage ? (
                  <p className="text-sm text-red-600">{errorMessage}</p>
                ) : null}

                <div className="space-y-2 pt-2">
                  <PrimaryButton onClick={handleSave} disabled={saving}>
                    {saving ? '保存中...' : '保存する'}
                  </PrimaryButton>
                </div>
              </div>
            </SectionCard>
          </>
        )}
      </PageContainer>
    </AppShell>
  )
}