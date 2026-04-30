// app/altitude/[id]/posts/page.tsx
// 知界高度おすすめ一覧ページ（読む・観る・聴く）

import Link from 'next/link'
import { supabase } from '@/lib/supabase'

import AppShell from '@/components/layout/AppShell'
import PageContainer from '@/components/layout/PageContainer'

import PageTitle from '@/components/ui/PageTitle'
import SectionCard from '@/components/ui/SectionCard'
import BackLink from '@/components/ui/BackLink'
import EmptyState from '@/components/ui/EmptyState'

export const dynamic = 'force-dynamic'

type Props = {
  params: Promise<{ id: string }>
}

type Altitude = {
  id: string
  name: string
  name_en: string | null
}

type AltitudePost = {
  id: string
  altitude_id: string
  post_type: 'read' | 'watch' | 'listen'
  title: string
  comment: string | null
  url: string | null
  created_at: string
}

function renderPostList(items: AltitudePost[]) {
  if (items.length === 0) {
    return (
      <EmptyState
        title="まだ投稿がありません"
        description="ここにつながるおすすめを、あとで追加できます"
      />
    )
  }

  return (
    <div className="space-y-3">
      {items.map((post) => (
        <div key={post.id} className="rounded-lg border p-4 space-y-2">
          <p className="font-semibold">{post.title}</p>

          <p className="text-sm text-gray-600">
            {post.comment || 'コメント未登録'}
          </p>

          <p className="text-xs text-gray-400">
            投稿日：{new Date(post.created_at).toLocaleDateString('ja-JP')}
          </p>

          {post.url && (
            <a
              href={post.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block text-sm underline"
            >
              リンクを見る
            </a>
          )}
        </div>
      ))}
    </div>
  )
}

export default async function AltitudePostsPage({ params }: Props) {
  const { id } = await params

  const { data: altitude, error: altitudeError } = await supabase
    .from('altitude_masters')
    .select('id, name, name_en')
    .eq('id', id)
    .maybeSingle<Altitude>()

  const { data: posts, error: postsError } = await supabase
    .from('altitude_posts')
    .select('id, altitude_id, post_type, title, comment, url, created_at')
    .eq('altitude_id', id)
    .order('created_at', { ascending: false })

  if (altitudeError || !altitude) {
    return (
      <AppShell>
        <PageContainer>
          <BackLink
            href="/altitude/all"
            label="すべての知界高度へ戻る"
            className="mb-4"
          />

          <PageTitle title="おすすめ一覧" />

          <SectionCard className="mt-4">
            <EmptyState
              title="知界高度が見つかりません"
              description="対象データを確認してください"
            />
          </SectionCard>
        </PageContainer>
      </AppShell>
    )
  }

  const typedPosts = (posts ?? []) as AltitudePost[]

  const readPosts = typedPosts.filter((p) => p.post_type === 'read')
  const watchPosts = typedPosts.filter((p) => p.post_type === 'watch')
  const listenPosts = typedPosts.filter((p) => p.post_type === 'listen')

  return (
    <AppShell>
      <PageContainer>
        <BackLink
          href={`/altitude/${altitude.id}`}
          label={`${altitude.name}の知界高度へ戻る`}
          className="mb-4"
        />

        <PageTitle title={`${altitude.name}のおすすめ一覧`} />

        {altitude.name_en && (
          <p className="mt-1 text-sm text-gray-500">{altitude.name_en}</p>
        )}

        <SectionCard className="mt-4">
          <Link
            href={`/altitude/${altitude.id}/new-post`}
            className="block w-full rounded-lg bg-gray-900 px-4 py-3 text-center text-sm font-semibold text-white"
          >
            投稿する
          </Link>
        </SectionCard>

        {postsError && (
          <SectionCard className="mt-4">
            <p className="text-sm text-red-600">投稿の取得に失敗しました。</p>
          </SectionCard>
        )}

        {!postsError && (
          <>
            <SectionCard className="mt-4">
              <h2 className="mb-3 text-sm font-semibold">読む</h2>
              {renderPostList(readPosts)}
            </SectionCard>

            <SectionCard className="mt-4">
              <h2 className="mb-3 text-sm font-semibold">観る</h2>
              {renderPostList(watchPosts)}
            </SectionCard>

            <SectionCard className="mt-4">
              <h2 className="mb-3 text-sm font-semibold">聴く</h2>
              {renderPostList(listenPosts)}
            </SectionCard>
          </>
        )}
      </PageContainer>
    </AppShell>
  )
}