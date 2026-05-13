"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { User, Palette, Layers, Home } from "lucide-react"

const menuItems = [
  { href: "/", label: "홈", icon: Home },
  { href: "/profile", label: "작가프로필", icon: User },
  { href: "/works", label: "개인작", icon: Palette },
  { href: "/process", label: "과정", icon: Layers },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="fixed left-0 top-0 z-40 flex h-screen w-64 flex-col border-r border-sidebar-border bg-sidebar">
      {/* 로고/타이틀 영역 */}
      <div className="flex h-20 items-center justify-center border-b border-sidebar-border px-6">
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary">
            <Palette className="h-5 w-5 text-primary-foreground" />
          </div>
          <span className="text-lg font-semibold text-sidebar-foreground">
            Artist Portfolio
          </span>
        </Link>
      </div>

      {/* 네비게이션 메뉴 */}
      <nav className="flex-1 space-y-2 p-4">
        {menuItems.map((item) => {
          const isActive = pathname === item.href
          const Icon = item.icon
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-all duration-200",
                isActive
                  ? "bg-primary text-primary-foreground shadow-md"
                  : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              )}
            >
              <Icon className="h-5 w-5" />
              <span>{item.label}</span>
            </Link>
          )
        })}
      </nav>

      {/* 하단 장식 */}
      <div className="border-t border-sidebar-border p-4">
        <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
          <span>봄날의 작가</span>
          <span className="text-primary">•</span>
          <span>포트폴리오</span>
        </div>
      </div>
    </aside>
  )
}
