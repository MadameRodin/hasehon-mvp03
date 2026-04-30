// components/layout/BottomNav.tsx
// アプリ下部の共通ナビゲーションコンポーネント
// 各主要画面への移動導線のみ担当する
// components/layout/BottomNav.tsx

import Link from 'next/link'

export default function BottomNav() {
  return (
    <nav className="fixed bottom-0 left-0 w-full border-t bg-white">
      <div className="max-w-md mx-auto h-14 flex items-center justify-around text-xs">
        
        <Link href="/" className="flex flex-col items-center">
          <span>🏠</span>
          <span>ホーム</span>
        </Link>

        <Link href="/altitude" className="flex flex-col items-center">
          <span>🌍</span>
          <span>知界</span>
        </Link>

        <Link href="/books" className="flex flex-col items-center">
          <span>📚</span>
          <span>本棚</span>
        </Link>

      </div>
    </nav>
  )
}