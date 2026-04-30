// app/altitude/[id]/new-post/page.tsx
// おすすめ投稿ページ（読む・観る・聴く）

'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

import AppShell from '@/components/layout/AppShell'
import PageContainer from '@/components/layout/PageContainer'

import PageTitle from '@/components/ui/PageTitle'
import SectionCard from '@/components/ui/SectionCard'
import BackLink from '@/components/ui/BackLink'

type Props = {
  params: Promise<{ id: string }>
}

type Altitude = {
  id: string
  name: string
}

export default function AltitudeNewPostPage({ params }: Props) {
  const router = useRouter()

  const [altitudeId, setAltitudeId] = useState('')
  const [altitudeName, setAltitudeName] = useState('')
  const [postType, setPostType] = useState<'read' | 'watch' | 'listen'>('read')
  const [title, setTitle] = useState('')
  const [comment, setComment] = useState('')
  const [url, setUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    async function loadAltitude() {
      const resolved = await params
      setAltitudeId(resolved.id)

      const { data, error } = await supabase
        .from('altitude_masters')
        .select('id, name')
        .eq('id', resolved.id)
        .maybeSingle<Altitude>()

      if (error || !data) {
        setErrorMessage('知界高度が見つかりません')
        return
      }

      setAltitudeName(data.name)
    }

    loadAltitude()
  }, [params])

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()

    if (!altitudeId) {
      setErrorMessage('対象が特定できません')
      return
    }

    if (!title.trim()) {
      setErrorMessage('タイトルを入力してください')
      return
    }

    setLoading(true)
    setErrorMessage('')

    const { error } = await supabase
      .from('altitude_posts')
      .insert({
        altitude_id: altitudeId,
        post_type: postType,
        title: title.trim(),
        comment: comment.trim() || null,
        url: url.trim() || null,
      })

    if (error) {
      setErrorMessage('投稿に失敗しました')
      setLoading(false)
      return
    }

    router.push(`/altitude/${altitudeId}/posts`)
    router.refresh()
  }

  const pageTitle = altitudeName
    ? `${altitudeName}のおすすめを投稿`
    : 'おすすめを投稿'

  const backLabel = altitudeName
    ? `${altitudeName}の知界高度へ戻る`
    : '知界高度へ戻る'

  return (
    <AppShell>
      <PageContainer>
        <BackLink
          href={altitudeId ? `/altitude/${altitudeId}` : '/altitude/all'}
          label={backLabel}
          className="mb-4"
        />

        <PageTitle title={pageTitle} />

        <SectionCard className="mt-4 space-y-4">
          <p className="text-sm text-gray-500">
            ここからつながる、読む・観る・聴くのおすすめを投稿できます
          </p>

          {errorMessage && (
            <p className="text-sm text-red-600">{errorMessage}</p>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="block text-sm font-medium">種類</label>
              <select
                value={postType}
                onChange={(e) =>
                  setPostType(e.target.value as 'read' | 'watch' | 'listen')
                }
                className="w-full rounded border px-3 py-2 text-sm"
              >
                <option value="read">読む</option>
                <option value="watch">観る</option>
                <option value="listen">聴く</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="block text-sm font-medium">タイトル</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="作品名やおすすめタイトル"
                className="w-full rounded border px-3 py-2 text-sm"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-sm font-medium">ひとこと</label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="おすすめ理由をひとこと"
                className="w-full rounded border px-3 py-2 text-sm"
                rows={4}
              />
            </div>

            <div className="space-y-1">
              <label className="block text-sm font-medium">リンク</label>
              <input
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="任意（Amazon / YouTube / Spotify など）"
                className="w-full rounded border px-3 py-2 text-sm"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 rounded bg-gray-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
              >
                {loading ? '投稿中...' : '投稿する'}
              </button>

              <Link
                href={
                  altitudeId
                    ? `/altitude/${altitudeId}/posts`
                    : '/altitude/all'
                }
                className="flex-1 rounded border px-4 py-2 text-center text-sm"
              >
                おすすめ一覧へ
              </Link>
            </div>
          </form>
        </SectionCard>
      </PageContainer>
    </AppShell>
  )
}