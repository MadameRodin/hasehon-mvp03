// app/books/[id]/edit/page.tsx
// 本情報編集ページ
// レイアウトと導線のみ担当（ロジックは持たない）
// 実DBの books 列に合わせて編集する
// app/books/[id]/edit/page.tsx

'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

import AppShell from '@/components/layout/AppShell'
import PageContainer from '@/components/layout/PageContainer'

import PageTitle from '@/components/ui/PageTitle'
import SectionCard from '@/components/ui/SectionCard'
import PrimaryButton from '@/components/ui/PrimaryButton'
import SecondaryButton from '@/components/ui/SecondaryButton'
import BackLink from '@/components/ui/BackLink'

type Book = {
  id: string
  title: string | null
  author: string | null
  isbn: string | null
  publisher: string | null
  published_date: string | null
  total_pages: number | null
  cover_url: string | null
  image_url: string | null
  description: string | null
}

export default function EditBookPage() {
  const router = useRouter()
  const params = useParams<{ id: string }>()
  const bookId = params.id

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [isbn, setIsbn] = useState('')
  const [publisher, setPublisher] = useState('')
  const [publishedDate, setPublishedDate] = useState('')
  const [totalPages, setTotalPages] = useState('')
  const [coverUrl, setCoverUrl] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [description, setDescription] = useState('')

  useEffect(() => {
    async function fetchBook() {
      setLoading(true)
      setErrorMessage('')

      const { data, error } = await supabase
        .from('books')
        .select(
          'id, title, author, isbn, publisher, published_date, total_pages, cover_url, image_url, description'
        )
        .eq('id', bookId)
        .maybeSingle<Book>()

      if (error || !data) {
        setErrorMessage('本の情報を読み込めませんでした。')
        setLoading(false)
        return
      }

      setTitle(data.title ?? '')
      setAuthor(data.author ?? '')
      setIsbn(data.isbn ?? '')
      setPublisher(data.publisher ?? '')
      setPublishedDate(data.published_date ?? '')
      setTotalPages(data.total_pages ? String(data.total_pages) : '')
      setCoverUrl(data.cover_url ?? '')
      setImageUrl(data.image_url ?? '')
      setDescription(data.description ?? '')
      setLoading(false)
    }

    if (bookId) {
      fetchBook()
    }
  }, [bookId])

  async function handleSave() {
    setErrorMessage('')

    if (!title.trim()) {
      setErrorMessage('タイトルを入力してください。')
      return
    }

    setSaving(true)

    const { error } = await supabase
      .from('books')
      .update({
        title: title.trim(),
        author: author.trim() || null,
        isbn: isbn.trim() || null,
        publisher: publisher.trim() || null,
        published_date: publishedDate.trim() || null,
        total_pages: totalPages ? Number(totalPages) : null,
        cover_url: coverUrl.trim() || null,
        image_url: imageUrl.trim() || coverUrl.trim() || null,
        description: description.trim() || null,
      })
      .eq('id', bookId)

    setSaving(false)

    if (error) {
      setErrorMessage('本の更新に失敗しました。')
      return
    }

    router.push(`/books/${bookId}`)
    router.refresh()
  }

  return (
    <AppShell>
      <PageContainer>
        <BackLink href={`/books/${bookId}`} label="本の詳細へ戻る" className="mb-4" />

        <PageTitle title="本の情報を編集" />

        {loading ? (
          <SectionCard className="mt-4">
            <p className="text-sm text-gray-500">読み込み中です...</p>
          </SectionCard>
        ) : (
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
                <label className="block text-sm font-medium mb-1">ISBN</label>
                <input
                  value={isbn}
                  onChange={(e) => setIsbn(e.target.value)}
                  className="w-full h-11 rounded-lg border px-3 text-sm bg-white"
                  placeholder="978..."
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
                <label className="block text-sm font-medium mb-1">画像URL</label>
                <input
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="w-full h-11 rounded-lg border px-3 text-sm bg-white"
                  placeholder="通常は表紙画像URLと同じでOK"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">説明</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-lg border px-3 py-3 text-sm bg-white min-h-[120px]"
                  placeholder="この本についてのメモ"
                />
              </div>

              {errorMessage ? (
                <p className="text-sm text-red-600">{errorMessage}</p>
              ) : null}

              <div className="space-y-2 pt-2">
                <PrimaryButton onClick={handleSave} disabled={saving}>
                  {saving ? '保存中...' : '保存する'}
                </PrimaryButton>

                <SecondaryButton onClick={() => router.push(`/books/${bookId}`)}>
                  キャンセル
                </SecondaryButton>
              </div>
            </div>
          </SectionCard>
        )}
      </PageContainer>
    </AppShell>
  )
}