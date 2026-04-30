// app/books/[id]/cast/new/page.tsx
// 本キャスごっこ＋ 新規作成ページ
// この [id] は book.id ではなく user_books.id
// app/books/[id]/cast/new/page.tsx

'use client'

import { useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

import AppShell from '@/components/layout/AppShell'
import PageContainer from '@/components/layout/PageContainer'

import PageTitle from '@/components/ui/PageTitle'
import SectionCard from '@/components/ui/SectionCard'
import PrimaryButton from '@/components/ui/PrimaryButton'
import SecondaryButton from '@/components/ui/SecondaryButton'
import BackLink from '@/components/ui/BackLink'

const productionRoles = ['監督', '脚本', '音楽', 'ナレーション'] as const

type RoleType = 'production' | 'cast'

export default function NewCastPage() {
  const router = useRouter()
  const params = useParams<{ id: string }>()
  const userBookId = params.id

  const [roleType, setRoleType] = useState<RoleType>('cast')
  const [productionRole, setProductionRole] = useState('監督')
  const [characterName, setCharacterName] = useState('')
  const [castName, setCastName] = useState('')
  const [memo, setMemo] = useState('')

  const [saving, setSaving] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  const saveDisabled =
    saving ||
    (roleType === 'production'
      ? castName.trim() === ''
      : characterName.trim() === '' || castName.trim() === '')

  async function handleSave() {
    setErrorMessage('')

    if (saveDisabled) return

    setSaving(true)

    const { data: existingSetting, error: settingFetchError } = await supabase
      .from('cast_settings')
      .select('id')
      .eq('user_book_id', userBookId)
      .maybeSingle()

    if (settingFetchError) {
      setErrorMessage('キャスト設定の確認に失敗しました。')
      setSaving(false)
      return
    }

    let castSettingId = existingSetting?.id as string | undefined

    if (!castSettingId) {
      const { data: newSetting, error: settingInsertError } = await supabase
        .from('cast_settings')
        .insert({
          user_book_id: userBookId,
          media_type: 'video',
        })
        .select('id')
        .single()

      if (settingInsertError || !newSetting) {
        setErrorMessage('キャスト設定の作成に失敗しました。')
        setSaving(false)
        return
      }

      castSettingId = newSetting.id
    }

    const { data: lastItem, error: lastItemError } = await supabase
      .from('cast_items')
      .select('display_order')
      .eq('cast_setting_id', castSettingId)
      .order('display_order', { ascending: false })
      .limit(1)
      .maybeSingle()

    if (lastItemError) {
      setErrorMessage('表示順の確認に失敗しました。')
      setSaving(false)
      return
    }

    const nextDisplayOrder = (lastItem?.display_order ?? 0) + 1

    const insertPayload =
      roleType === 'production'
        ? {
            cast_setting_id: castSettingId,
            item_type: 'production',
            role_name: productionRole,
            character_name: null,
            cast_name: castName.trim(),
            memo: memo.trim() || null,
            display_order: nextDisplayOrder,
          }
        : {
            cast_setting_id: castSettingId,
            item_type: 'cast',
            role_name: 'キャスト',
            character_name: characterName.trim(),
            cast_name: castName.trim(),
            memo: memo.trim() || null,
            display_order: nextDisplayOrder,
          }

    const { data: insertedItem, error: insertError } = await supabase
      .from('cast_items')
      .insert(insertPayload)
      .select('id')
      .single()

    if (insertError || !insertedItem) {
      setErrorMessage('キャストの保存に失敗しました。')
      setSaving(false)
      return
    }

    setSaving(false)
    router.push(`/books/${userBookId}/cast/${insertedItem.id}`)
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

        <PageTitle title="キャストを追加" />

        <SectionCard className="mt-4">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">
                区分
              </label>
              <select
                value={roleType}
                onChange={(e) => setRoleType(e.target.value as RoleType)}
                className="w-full h-11 rounded-lg border px-3 text-sm bg-white"
                disabled={saving}
              >
                <option value="cast">キャスト</option>
                <option value="production">制作</option>
              </select>
            </div>

            {roleType === 'production' ? (
              <div>
                <label className="block text-sm font-medium mb-1">
                  役割
                </label>
                <select
                  value={productionRole}
                  onChange={(e) => setProductionRole(e.target.value)}
                  className="w-full h-11 rounded-lg border px-3 text-sm bg-white"
                  disabled={saving}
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
                  placeholder="主人公、友人、先生 など"
                  disabled={saving}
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
                placeholder={
                  roleType === 'production'
                    ? '監督・脚本家・音楽担当など'
                    : '俳優名・声優名など'
                }
                disabled={saving}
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
                placeholder="この配役にしたい理由など"
                disabled={saving}
              />
            </div>

            {errorMessage ? (
              <p className="text-sm text-red-600">{errorMessage}</p>
            ) : null}

            <div className="space-y-2 pt-2">
              <PrimaryButton onClick={handleSave} disabled={saveDisabled}>
                {saving ? '保存中...' : '保存する'}
              </PrimaryButton>

              <SecondaryButton
                onClick={() => router.push(`/books/${userBookId}/cast`)}
              >
                キャンセル
              </SecondaryButton>
            </div>
          </div>
        </SectionCard>
      </PageContainer>
    </AppShell>
  )
}