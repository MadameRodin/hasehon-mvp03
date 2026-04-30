// app/books/new/page.tsx
// 本の新規登録ページ
// ISBN取得・本保存・ログイン中ユーザーの本棚登録を担当
// app/books/new/page.tsx

'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

import AppShell from '@/components/layout/AppShell'
import PageContainer from '@/components/layout/PageContainer'

import PageTitle from '@/components/ui/PageTitle'
import SectionCard from '@/components/ui/SectionCard'
import PrimaryButton from '@/components/ui/PrimaryButton'
import SecondaryButton from '@/components/ui/SecondaryButton'
import BackLink from '@/components/ui/BackLink'

type IsbnResponse = {
  title: string | null
  author: string | null
  publisher: string | null
  published_date: string | null
  total_pages: number | null
  description: string | null
  image_url: string | null
  isbn: string | null
  source?: {
    title?: string | null
    author?: string | null
    publisher?: string | null
    published_date?: string | null
    total_pages?: string | null
    description?: string | null
    image_url?: string | null
  }
  debug?: {
    openbd_error?: string | null
    google_error?: string | null
    openbd_found?: boolean
    google_found?: boolean
  }
}

type ExistingBook = {
  id: string
  title: string | null
  author: string | null
  publisher: string | null
  published_date: string | null
  isbn: string | null
  description: string | null
  total_pages: number | null
  cover_url: string | null
  image_url: string | null
  created_at?: string | null
}

type InsertedBook = {
  id: string
}

type ExistingUserBook = {
  id: string
  book_id: string
}

function formatAuthor(author: string | null) {
  if (!author) return ''

  const parts = author
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)

  if (parts.length >= 2) {
    return `${parts[0]}${parts[1]}`
  }

  return author.replace(/,\d{4}-\d{4}$/g, '').replace(/,/g, '')
}

function formatPublishedDate(value: string | null) {
  if (!value) return ''

  const trimmed = value.trim()

  if (/^\d{8}$/.test(trimmed)) {
    const y = trimmed.slice(0, 4)
    const m = String(Number(trimmed.slice(4, 6)))
    const d = String(Number(trimmed.slice(6, 8)))
    return `${y}年${m}月${d}日`
  }

  if (/^\d{6}$/.test(trimmed)) {
    const y = trimmed.slice(0, 4)
    const m = String(Number(trimmed.slice(4, 6)))
    return `${y}年${m}月`
  }

  if (/^\d{4}$/.test(trimmed)) {
    return `${trimmed}年`
  }

  return trimmed
}

export default function NewBookPage() {
  const router = useRouter()

  const [isbnInput, setIsbnInput] = useState('')
  const [loadingIsbn, setLoadingIsbn] = useState(false)
  const [saving, setSaving] = useState(false)

  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [publisher, setPublisher] = useState('')
  const [publishedDate, setPublishedDate] = useState('')
  const [totalPages, setTotalPages] = useState('')
  const [description, setDescription] = useState('')
  const [coverUrl, setCoverUrl] = useState('')

  const [message, setMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [isbnDebug, setIsbnDebug] = useState<IsbnResponse['debug'] | null>(null)
  const [isbnSources, setIsbnSources] = useState<IsbnResponse['source'] | null>(null)

  async function handleFetchIsbn() {
    const normalizedIsbn = isbnInput.replace(/[-\s]/g, '')

    setMessage('')
    setErrorMessage('')
    setIsbnDebug(null)
    setIsbnSources(null)

    if (!normalizedIsbn) {
      setErrorMessage('ISBNを入力してください。')
      return
    }

    setLoadingIsbn(true)

    try {
      const res = await fetch(`/api/books/isbn?isbn=${normalizedIsbn}`, {
        cache: 'no-store',
      })

      const data: IsbnResponse = await res.json()

      setIsbnDebug(data?.debug ?? null)
      setIsbnSources(data?.source ?? null)

      if (!res.ok) {
        const googleError = data?.debug?.google_error
        const openbdFound = data?.debug?.openbd_found
        const googleFound = data?.debug?.google_found

        if (googleError) {
          setErrorMessage(
            '一部の情報が取得できませんでした（混雑中の可能性があります）。このまま手入力で登録するか、後でもう一度取得できます。'
          )
        } else if (!openbdFound && !googleFound) {
          setErrorMessage(
            'このISBNでは書籍情報が見つかりませんでした。ISBNを確認するか、手入力で登録してください。'
          )
        } else {
          setErrorMessage(
            'ISBN情報の取得に失敗しました。手入力で登録することもできます。'
          )
        }

        return
      }

      setTitle(data.title ?? '')
      setAuthor(formatAuthor(data.author))
      setPublisher(data.publisher ?? '')
      setPublishedDate(formatPublishedDate(data.published_date))
      setTotalPages(
        typeof data.total_pages === 'number' ? String(data.total_pages) : ''
      )
      setDescription(data.description ?? '')
      setCoverUrl(data.image_url ?? '')
      setIsbnInput(data.isbn ?? normalizedIsbn)

      const missingItems: string[] = []

      if (!data.total_pages) missingItems.push('ページ数')
      if (!data.description) missingItems.push('説明')
      if (!data.image_url) missingItems.push('画像')

      if (missingItems.length > 0) {
        setMessage(
          `ISBNから取得できる情報を反映しました。取得できなかった項目：${missingItems.join('・')}。必要なら手入力してください。`
        )
      } else {
        setMessage('ISBNから情報を取得しました。')
      }
    } catch (error) {
      console.error(error)
      setErrorMessage(
        'ISBN情報の取得中にエラーが発生しました。通信や外部サービスが不安定な可能性があります。手入力で登録することもできます。'
      )
    } finally {
      setLoadingIsbn(false)
    }
  }

  async function handleSave() {
    setMessage('')
    setErrorMessage('')

    if (!title.trim()) {
      setErrorMessage('タイトルを入力してください。')
      return
    }

    setSaving(true)

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser()

      if (userError || !user) {
        setErrorMessage('ログイン情報を確認できませんでした。')
        setSaving(false)
        return
      }

      const normalizedIsbn = isbnInput.replace(/[-\s]/g, '')
      let bookId: string | null = null

      const inputBook = {
        title: title.trim(),
        author: author.trim() || null,
        publisher: publisher.trim() || null,
        published_date: publishedDate.trim() || null,
        isbn: normalizedIsbn || null,
        description: description.trim() || null,
        total_pages: totalPages ? Number(totalPages) : null,
        cover_url: coverUrl.trim() || null,
        image_url: coverUrl.trim() || null,
      }

      if (normalizedIsbn) {
        const { data: existingBooks, error: existingBookError } = await supabase
          .from('books')
          .select(
            'id, title, author, publisher, published_date, isbn, description, total_pages, cover_url, image_url, created_at'
          )
          .eq('isbn', normalizedIsbn)
          .order('created_at', { ascending: true })
          .limit(1)

        if (existingBookError) {
          setErrorMessage('既存の本の確認に失敗しました。')
          setSaving(false)
          return
        }

        const existingBook =
          (existingBooks?.[0] as ExistingBook | undefined) ?? null

        if (existingBook) {
          bookId = existingBook.id

          const updatePayload: Record<string, string | number | null> = {}

          if (!existingBook.title && inputBook.title) {
            updatePayload.title = inputBook.title
          }

          if (!existingBook.author && inputBook.author) {
            updatePayload.author = inputBook.author
          }

          if (!existingBook.publisher && inputBook.publisher) {
            updatePayload.publisher = inputBook.publisher
          }

          if (!existingBook.published_date && inputBook.published_date) {
            updatePayload.published_date = inputBook.published_date
          }

          if (!existingBook.description && inputBook.description) {
            updatePayload.description = inputBook.description
          }

          if (!existingBook.total_pages && inputBook.total_pages) {
            updatePayload.total_pages = inputBook.total_pages
          }

          if (!existingBook.cover_url && inputBook.cover_url) {
            updatePayload.cover_url = inputBook.cover_url
          }

          if (!existingBook.image_url && inputBook.image_url) {
            updatePayload.image_url = inputBook.image_url
          }

          if (Object.keys(updatePayload).length > 0) {
            const { error: updateBookError } = await supabase
              .from('books')
              .update(updatePayload)
              .eq('id', existingBook.id)

            if (updateBookError) {
              setErrorMessage('既存の本情報の更新に失敗しました。')
              setSaving(false)
              return
            }
          }
        }
      }

      if (!bookId) {
        const { data: insertedBook, error: insertBookError } = await supabase
          .from('books')
          .insert(inputBook)
          .select('id')
          .single<InsertedBook>()

        if (insertBookError || !insertedBook) {
          setErrorMessage('本の保存に失敗しました。')
          setSaving(false)
          return
        }

        bookId = insertedBook.id
      }

      const { data: existingUserBook, error: existingUserBookError } =
        await supabase
          .from('user_books')
          .select('id, book_id')
          .eq('user_id', user.id)
          .eq('book_id', bookId)
          .maybeSingle<ExistingUserBook>()

      if (existingUserBookError) {
        setErrorMessage('あなたの本棚の確認に失敗しました。')
        setSaving(false)
        return
      }

      if (!existingUserBook) {
        const { error: insertUserBookError } = await supabase
          .from('user_books')
          .insert({
            user_id: user.id,
            book_id: bookId,
            status: '未読',
            current_page: 0,
            is_full_read: true,
          })

        if (insertUserBookError) {
          setErrorMessage('本棚への登録に失敗しました。')
          setSaving(false)
          return
        }
      }

      setSaving(false)
      router.push(`/books/${bookId}`)
      router.refresh()
    } catch (error) {
      console.error(error)
      setErrorMessage('本の登録中にエラーが発生しました。')
      setSaving(false)
    }
  }

  return (
    <AppShell>
      <PageContainer>
        <BackLink href="/books" label="本一覧へ戻る" className="mb-4" />

        <PageTitle title="本を追加" />

        <SectionCard className="mt-4">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">ISBN</label>
              <input
                value={isbnInput}
                onChange={(e) => setIsbnInput(e.target.value)}
                className="w-full h-11 rounded-lg border px-3 text-sm bg-white"
                placeholder="9784101010014"
                inputMode="numeric"
              />
            </div>

            <SecondaryButton onClick={handleFetchIsbn} disabled={loadingIsbn}>
              {loadingIsbn ? '取得中...' : 'ISBNから取得'}
            </SecondaryButton>

            {message ? (
              <p className="text-sm text-gray-700">{message}</p>
            ) : null}

            {isbnSources ? (
              <div className="rounded-lg bg-gray-50 p-3 text-xs text-gray-600 space-y-1">
                <p className="font-semibold text-gray-700">取得元</p>
                <p>タイトル：{isbnSources.title ?? '不明'}</p>
                <p>著者：{isbnSources.author ?? '不明'}</p>
                <p>出版社：{isbnSources.publisher ?? '不明'}</p>
                <p>出版日：{isbnSources.published_date ?? '不明'}</p>
                <p>ページ数：{isbnSources.total_pages ?? '取得できませんでした'}</p>
                <p>説明：{isbnSources.description ?? '取得できませんでした'}</p>
                <p>画像：{isbnSources.image_url ?? '取得できませんでした'}</p>
              </div>
            ) : null}

            {isbnDebug?.google_error ? (
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                一部の情報が取得できませんでした（混雑中の可能性があります）。
                このまま登録するか、後でもう一度取得できます。
              </div>
            ) : null}
          </div>
        </SectionCard>

        <SectionCard className="mt-4">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">タイトル</label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full h-11 rounded-lg border px-3 text-sm bg-white"
                placeholder="本のタイトル"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">著者</label>
              <input
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                className="w-full h-11 rounded-lg border px-3 text-sm bg-white"
                placeholder="著者名"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">出版社</label>
              <input
                value={publisher}
                onChange={(e) => setPublisher(e.target.value)}
                className="w-full h-11 rounded-lg border px-3 text-sm bg-white"
                placeholder="出版社"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">出版日</label>
              <input
                value={publishedDate}
                onChange={(e) => setPublishedDate(e.target.value)}
                className="w-full h-11 rounded-lg border px-3 text-sm bg-white"
                placeholder="2003年6月"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">総ページ数</label>
              <input
                type="number"
                value={totalPages}
                onChange={(e) => setTotalPages(e.target.value)}
                className="w-full h-11 rounded-lg border px-3 text-sm bg-white"
                placeholder="320"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">表紙画像URL</label>
              <input
                value={coverUrl}
                onChange={(e) => setCoverUrl(e.target.value)}
                className="w-full h-11 rounded-lg border px-3 text-sm bg-white"
                placeholder="https://..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">説明</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-lg border px-3 py-3 text-sm bg-white min-h-[120px]"
                placeholder="本の説明"
              />
            </div>

            {errorMessage ? (
              <p className="text-sm text-red-600">{errorMessage}</p>
            ) : null}

            <div className="space-y-2 pt-2">
              <PrimaryButton onClick={handleSave} disabled={saving}>
                {saving ? '保存中...' : '保存する'}
              </PrimaryButton>

              <SecondaryButton onClick={() => router.push('/books')}>
                キャンセル
              </SecondaryButton>
            </div>
          </div>
        </SectionCard>
      </PageContainer>
    </AppShell>
  )
}