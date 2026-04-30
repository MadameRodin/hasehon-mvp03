// app/books/[id]/page.tsx
// 本詳細ページ（各機能への導線）
// 本情報表示と、ユーザー別機能への入口を配置する
// app/books/[id]/page.tsx

import Link from 'next/link'
import { supabase } from '@/lib/supabase'

import AppShell from '@/components/layout/AppShell'
import PageContainer from '@/components/layout/PageContainer'

import PageTitle from '@/components/ui/PageTitle'
import SectionCard from '@/components/ui/SectionCard'
import BackLink from '@/components/ui/BackLink'
import UserBookSection from '@/components/books/UserBookSection'

export const dynamic = 'force-dynamic'

type Props = {
  params: Promise<{ id: string }>
}

type Book = {
  id: string
  title: string
  author: string | null
  isbn: string | null
  description: string | null
  total_pages: number | null
  publisher: string | null
  published_date: string | null
  cover_url: string | null
  image_url: string | null
  created_at: string
  updated_at: string | null
}

export default async function BookDetailPage({ params }: Props) {
  const { id } = await params

  const { data: book, error } = await supabase
    .from('books')
    .select(
      `
      id,
      title,
      author,
      isbn,
      description,
      total_pages,
      publisher,
      published_date,
      cover_url,
      image_url,
      created_at,
      updated_at
      `
    )
    .eq('id', id)
    .maybeSingle()

  if (error || !book) {
    return (
      <AppShell>
        <PageContainer>
          <BackLink href="/books" label="本一覧へ戻る" className="mb-4" />
          <PageTitle title="本の詳細" />

          <SectionCard className="mt-4">
            <p className="text-sm text-gray-500">本が見つかりません。</p>
          </SectionCard>
        </PageContainer>
      </AppShell>
    )
  }

  const typedBook = book as Book
  const displayImageUrl = typedBook.image_url || typedBook.cover_url || null

  return (
    <AppShell>
      <PageContainer>
        <BackLink href="/books" label="本一覧へ戻る" className="mb-4" />

        <PageTitle title="本の詳細" />

        <UserBookSection
          bookId={typedBook.id}
          totalPages={typedBook.total_pages}
        />

        <SectionCard className="mt-4">
          <div className="space-y-3">
            {displayImageUrl && (
              <div>
                <p className="text-xs text-gray-500 mb-2">表紙画像</p>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={displayImageUrl}
                  alt={typedBook.title}
                  className="max-h-72 rounded-lg border"
                />
              </div>
            )}

            <div>
              <p className="text-xs text-gray-500">タイトル</p>
              <p className="text-sm font-semibold">{typedBook.title}</p>
            </div>

            <div>
              <p className="text-xs text-gray-500">著者</p>
              <p className="text-sm">{typedBook.author || '未登録'}</p>
            </div>

            <div>
              <p className="text-xs text-gray-500">ISBN</p>
              <p className="text-sm">{typedBook.isbn || '未登録'}</p>
            </div>

            <div>
              <p className="text-xs text-gray-500">総ページ数</p>
              <p className="text-sm">{typedBook.total_pages ?? '未登録'}</p>
            </div>

            <div>
              <p className="text-xs text-gray-500">出版社</p>
              <p className="text-sm">{typedBook.publisher || '未登録'}</p>
            </div>

            <div>
              <p className="text-xs text-gray-500">出版日</p>
              <p className="text-sm">{typedBook.published_date || '未登録'}</p>
            </div>

            <div>
              <p className="text-xs text-gray-500">説明</p>
              <p className="text-sm whitespace-pre-wrap">
                {typedBook.description || '未登録'}
              </p>
            </div>

            <div>
              <p className="text-xs text-gray-500">登録日</p>
              <p className="text-sm">
                {new Date(typedBook.created_at).toLocaleDateString('ja-JP')}
              </p>
            </div>

            <div>
              <p className="text-xs text-gray-500">更新日</p>
              <p className="text-sm">
                {typedBook.updated_at
                  ? new Date(typedBook.updated_at).toLocaleDateString('ja-JP')
                  : '未登録'}
              </p>
            </div>
          </div>
        </SectionCard>

        <SectionCard className="mt-4">
          <h2 className="text-sm font-semibold mb-3">この本でできること</h2>

          <Link
            href={`/books/${typedBook.id}/edit`}
            className="block w-full rounded-lg border px-4 py-3 text-center text-sm font-semibold text-gray-700"
          >
            本の情報を編集
          </Link>
        </SectionCard>
      </PageContainer>
    </AppShell>
  )
}