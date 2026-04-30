// app/books/[id]/cast/[castId]/page.tsx
// 本キャスごっこ＋ 編集・削除ページ
// この [id] は book.id ではなく user_books.id
// app/books/[id]/cast/[castId]/page.tsx

'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

import AppShell from '@/components/layout/AppShell'
import PageContainer from '@/components/layout/PageContainer'

import PageTitle from '@/components/ui/PageTitle'
import SectionCard from '@/components/ui/SectionCard'
import BackLink from '@/components/ui/BackLink'
import PrimaryButton from '@/components/ui/PrimaryButton'
import SecondaryButton from '@/components/ui/SecondaryButton'

type CastItem = {
  id: string
  cast_setting_id: string
  item_type: 'production' | 'cast'
  role_name: string
  character_name: string | null
  cast_name: string
  memo: string | null
}

const productionRoles = ['監督', '脚本', '音楽', 'ナレーション'] as const
type RoleType = 'production' | 'cast'

export default function CastDetailPage() {
  const router = useRouter()
  const params = useParams<{ id: string; castId: string }>()

  const userBookId = params.id
  const castId = params.castId

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  const [roleType, setRoleType] = useState<RoleType>('cast')
  const [productionRole, setProductionRole] = useState('監督')
  const [characterName, setCharacterName] = useState('')
  const [castName, setCastName] = useState('')
  const [memo, setMemo] = useState('')

  useEffect(() => {
    async function loadCastItem() {
      setLoading(true)
      setErrorMessage('')

      const { data, error } = await supabase
        .from('cast_items')
        .select(
          'id, cast_setting_id, item_type, role_name, character_name, cast_name, memo'
        )
        .eq('id', castId)
        .maybeSingle<CastItem>()

      if (error || !data) {
        setErrorMessage('キャストが見つかりません。')
        setLoading(false)
        return
      }

      setRoleType(data.item_type)
      setProductionRole(data.item_type === 'production' ? data.role_name : '監督')
      setCharacterName(data.character_name ?? '')
      setCastName(data.cast_name ?? '')
      setMemo(data.memo ?? '')

      setLoading(false)
    }

    loadCastItem()
  }, [castId])

  const saveDisabled =
    loading ||
    saving ||
    deleting ||
    (roleType === 'production'
      ? castName.trim() === ''
      : characterName.trim() === '' || castName.trim() === '')

  async function handleSave() {
    if (saveDisabled) return

    setSaving(true)
    setErrorMessage('')

    const updatePayload =
      roleType === 'production'
        ? {
            item_type: 'production',
            role_name: productionRole,
            character_name: null,
            cast_name: castName.trim(),
            memo: memo.trim() || null,
          }
        : {
            item_type: 'cast',
            role_name: 'キャスト',
            character_name: characterName.trim(),
            cast_name: castName.trim(),
            memo: memo.trim() || null,
          }

    const { error } = await supabase
      .from('cast_items')
      .update(updatePayload)
      .eq('id', castId)

    setSaving(false)

    if (error) {
      setErrorMessage('保存に失敗しました。')
      return
    }

    router.push(`/books/${userBookId}/cast`)
    router.refresh()
  }

  async function handleDelete() {
    if (loading || saving || deleting) return

    const ok = window.confirm('このキャスティングを削除しますか？')
    if (!ok) return

    setDeleting(true)
    setErrorMessage('')

    const { error } = await supabase
      .from('cast_items')
      .delete()
      .eq('id', castId)

    setDeleting(false)

    if (error) {
      setErrorMessage('削除に失敗しました。')
      return
    }

    router.push(`/books/${userBookId}/cast`)
    router.refresh()
  }

  return (
    <AppShell>
      <PageContainer>
        <BackLink
          href={`/books/${userBookId}/cast`}
          label="本キャスごっこ＋へ戻る"
          className="mb-4"
        />

        <PageTitle title="キャスト編集" />

        <SectionCard className="mt-4">
          {loading ? (
            <p className="text-sm text-gray-500">読み込み中です...</p>
          ) : (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">区分</label>
                <select
                  value={roleType}
                  onChange={(e) => setRoleType(e.target.value as RoleType)}
                  className="w-full h-11 rounded-lg border px-3 text-sm bg-white"
                  disabled={saving || deleting}
                >
                  <option value="cast">キャスト</option>
                  <option value="production">制作</option>
                </select>
              </div>

              {roleType === 'production' ? (
                <div>
                  <label className="block text-sm font-medium mb-1">役割</label>
                  <select
                    value={productionRole}
                    onChange={(e) => setProductionRole(e.target.value)}
                    className="w-full h-11 rounded-lg border px-3 text-sm bg-white"
                    disabled={saving || deleting}
                  >
                    {productionRoles.map((role) => (
                      <option key={role} value={role}>
                        {role}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div>
                  <label className="block text-sm font-medium mb-1">
                    登場人物
                  </label>
                  <input
                    type="text"
                    value={characterName}
                    onChange={(e) => setCharacterName(e.target.value)}
                    className="w-full h-11 rounded-lg border px-3 text-sm bg-white"
                    disabled={saving || deleting}
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium mb-1">
                  {roleType === 'production' ? '担当者名' : 'キャスト名'}
                </label>
                <input
                  type="text"
                  value={castName}
                  onChange={(e) => setCastName(e.target.value)}
                  className="w-full h-11 rounded-lg border px-3 text-sm bg-white"
                  disabled={saving || deleting}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">メモ</label>
                <textarea
                  value={memo}
                  onChange={(e) => setMemo(e.target.value)}
                  className="w-full rounded-lg border px-3 py-3 text-sm bg-white min-h-[120px]"
                  disabled={saving || deleting}
                />
              </div>

              {errorMessage ? (
                <p className="text-sm text-red-600">{errorMessage}</p>
              ) : null}

              <div className="space-y-2 pt-2">
                <PrimaryButton onClick={handleSave} disabled={saveDisabled}>
                  {saving ? '保存中...' : '保存する'}
                </PrimaryButton>

                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={loading || saving || deleting}
                  className="w-full h-11 rounded-lg border border-red-300 text-sm font-semibold text-red-600 disabled:border-gray-200 disabled:text-gray-400"
                >
                  {deleting ? '削除中...' : '削除する'}
                </button>

                <SecondaryButton
                  onClick={() => router.push(`/books/${userBookId}/cast`)}
                  disabled={saving || deleting}
                >
                  キャンセル
                </SecondaryButton>
              </div>
            </div>
          )}
        </SectionCard>
      </PageContainer>
    </AppShell>
  )
}