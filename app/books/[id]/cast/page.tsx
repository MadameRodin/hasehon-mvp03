// app/books/[id]/cast/page.tsx
// 本キャスごっこ＋ 一覧ページ
// レイアウトと導線のみ担当（ロジックは持たない）
// この [id] は book.id ではなく user_books.id
// app/books/[id]/cast/page.tsx

import Link from 'next/link'
import { supabase } from '@/lib/supabase'

import AppShell from '@/components/layout/AppShell'
import PageContainer from '@/components/layout/PageContainer'

import PageTitle from '@/components/ui/PageTitle'
import SectionCard from '@/components/ui/SectionCard'
import EmptyState from '@/components/ui/EmptyState'
import BackLink from '@/components/ui/BackLink'

export const dynamic = 'force-dynamic'

type Props = {
  params: Promise<{ id: string }>
}

type UserBook = {
  id: string
  book_id: string
}

type Book = {
  id: string
  title: string | null
}

type CastSetting = {
  id: string
}

type CastItem = {
  id: string
  cast_setting_id: string
  item_type: 'production' | 'cast'
  role_name: string
  character_name: string | null
  cast_name: string
  memo: string | null
  display_order: number
}

export default async function CastPage({ params }: Props) {
  const { id } = await params

  const { data: userBook, error: userBookError } = await supabase
    .from('user_books')
    .select('id, book_id')
    .eq('id', id)
    .maybeSingle<UserBook>()

  if (userBookError || !userBook) {
    return (
      <AppShell>
        <PageContainer>
          <BackLink href="/books" label="本一覧へ戻る" className="mb-4" />
          <PageTitle title="本キャスごっこ＋" />

          <SectionCard className="mt-4">
            <p className="text-sm text-gray-500">対象の本が見つかりません。</p>
          </SectionCard>
        </PageContainer>
      </AppShell>
    )
  }

  const { data: book } = await supabase
    .from('books')
    .select('id, title')
    .eq('id', userBook.book_id)
    .maybeSingle<Book>()

  const backHref = book?.id ? `/books/${book.id}` : '/books'

  const { data: castSetting } = await supabase
    .from('cast_settings')
    .select('id')
    .eq('user_book_id', userBook.id)
    .maybeSingle<CastSetting>()

  let castItems: CastItem[] = []

  if (castSetting) {
    const { data } = await supabase
      .from('cast_items')
      .select(
        'id, cast_setting_id, item_type, role_name, character_name, cast_name, memo, display_order'
      )
      .eq('cast_setting_id', castSetting.id)
      .order('display_order', { ascending: true })

    castItems = (data ?? []) as CastItem[]
  }

  const actorItems = castItems.filter((item) => item.item_type === 'cast')
  const productionItems = castItems.filter(
    (item) => item.item_type === 'production'
  )

  return (
    <AppShell>
      <PageContainer>
        <BackLink href={backHref} label="本の詳細へ戻る" className="mb-4" />

        <PageTitle title="本キャスごっこ＋" />

        <SectionCard className="mt-4">
          <p className="text-sm text-gray-600">
            {book?.title || 'タイトル未登録'} のキャスト案を一覧で見るページです。
          </p>
        </SectionCard>

        <div className="mt-4">
          <Link
            href={`/books/${userBook.id}/cast/new`}
            className="block w-full rounded-lg bg-purple-700 px-4 py-3 text-center text-sm font-semibold text-white"
          >
            ＋ キャストを追加
          </Link>
        </div>

        <SectionCard className="mt-4">
          <h2 className="text-sm font-semibold mb-3">⭐ キャスト</h2>

          {actorItems.length === 0 ? (
            <EmptyState
              title="まだキャストがありません"
              description="「＋ キャストを追加」から登録できます"
            />
          ) : (
            <div className="space-y-2">
              {actorItems.map((item) => (
                <Link
                  key={item.id}
                  href={`/books/${userBook.id}/cast/${item.id}`}
                  className="block rounded-lg border px-4 py-3 hover:bg-gray-50"
                >
                  <p className="text-sm font-semibold">
                    {item.character_name || '登場人物未登録'}
                  </p>
                  <p className="text-sm">{item.cast_name}</p>
                  {item.memo ? (
                    <p className="mt-1 text-xs text-gray-500">{item.memo}</p>
                  ) : null}
                </Link>
              ))}
            </div>
          )}
        </SectionCard>

        <SectionCard className="mt-4">
          <h2 className="text-sm font-semibold mb-3">🎬 制作</h2>

          {productionItems.length === 0 ? (
            <EmptyState
              title="まだ制作メモがありません"
              description="監督・脚本・音楽なども登録できます"
            />
          ) : (
            <div className="space-y-2">
              {productionItems.map((item) => (
                <Link
                  key={item.id}
                  href={`/books/${userBook.id}/cast/${item.id}`}
                  className="block rounded-lg border px-4 py-3 hover:bg-gray-50"
                >
                  <p className="text-sm font-semibold">{item.role_name}</p>
                  <p className="text-sm">{item.cast_name}</p>
                  {item.memo ? (
                    <p className="mt-1 text-xs text-gray-500">{item.memo}</p>
                  ) : null}
                </Link>
              ))}
            </div>
          )}
        </SectionCard>
      </PageContainer>
    </AppShell>
  )
}