// components/layout/AppShell.tsx
// アプリ全体の共通レイアウト枠コンポーネント
// ヘッダー・メイン領域・下部ナビの土台だけを担当する
// components/layout/AppShell.tsx

import AppHeader from './AppHeader'
import BottomNav from './BottomNav'

export default function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gray-50 pb-16">
      <AppHeader />

      <main>
        {children}
      </main>

      <BottomNav />
    </div>
  )
}