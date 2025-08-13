"use client"

import { useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import {
  LayoutDashboard,
  FileText,
  MessageSquare,
  Users,
  ScrollText,
  Settings,
  ChevronLeft,
  ChevronRight,
  LogOut,
  BookOpen,
  Shield,
  BarChart3
} from "lucide-react"

const menuItems = [
  {
    title: "대시보드",
    icon: LayoutDashboard,
    href: "/dashboard",
  },
  {
    title: "페이지 관리",
    icon: FileText,
    href: "/dashboard/page-management",
    subItems: [
      { title: "메인 페이지", href: "/dashboard/page-management/main" },
      { title: "학과 소개", href: "/dashboard/page-management/departments" },
      { title: "입학 안내", href: "/dashboard/page-management/admissions" },
      { title: "공지사항", href: "/dashboard/page-management/notices" },
    ]
  },
  {
    title: "문의 관리",
    icon: MessageSquare,
    href: "/dashboard/inquiries",
    badge: "12"
  },
  {
    title: "사용자 관리",
    icon: Users,
    href: "/dashboard/users",
  },
  {
    title: "권한 관리",
    icon: Shield,
    href: "/dashboard/permissions",
  },
  {
    title: "로그 관리",
    icon: ScrollText,
    href: "/dashboard/logs",
  },
  {
    title: "통계",
    icon: BarChart3,
    href: "/dashboard/analytics",
  },
]

export function Sidebar() {
  const pathname = usePathname()
  const [collapsed, setCollapsed] = useState(false)
  const [expandedItems, setExpandedItems] = useState<string[]>([])

  const toggleExpanded = (title: string) => {
    setExpandedItems(prev =>
      prev.includes(title)
        ? prev.filter(item => item !== title)
        : [...prev, title]
    )
  }

  return (
    <div className={cn(
      "relative flex flex-col h-full bg-card border-r transition-all duration-300",
      collapsed ? "w-[80px]" : "w-[280px]"
    )}>
      {/* Logo Section */}
      <div className="flex items-center justify-between p-4">
        <Link href="/dashboard" className="flex items-center space-x-3">
          <Image
            src="/assets/emblem-full-color.png"
            alt="태재대학교"
            width={40}
            height={40}
            className="object-contain"
          />
          {!collapsed && (
            <div>
              <h2 className="text-lg font-bold">태재대학교</h2>
              <p className="text-xs text-muted-foreground">관리자 시스템</p>
            </div>
          )}
        </Link>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setCollapsed(!collapsed)}
          className="ml-auto"
        >
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </Button>
      </div>

      <Separator />

      {/* Navigation Menu */}
      <nav className="flex-1 overflow-y-auto p-4">
        <ul className="space-y-2">
          {menuItems.map((item) => (
            <li key={item.title}>
              <div>
                <Link
                  href={item.href}
                  className={cn(
                    "flex items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors",
                    "hover:bg-accent hover:text-accent-foreground",
                    pathname === item.href && "bg-accent text-accent-foreground font-medium",
                    collapsed && "justify-center px-2"
                  )}
                  onClick={(e) => {
                    if (item.subItems && !collapsed) {
                      e.preventDefault()
                      toggleExpanded(item.title)
                    }
                  }}
                >
                  <div className="flex items-center space-x-3">
                    <item.icon size={20} />
                    {!collapsed && <span>{item.title}</span>}
                  </div>
                  {!collapsed && item.badge && (
                    <span className="bg-destructive text-destructive-foreground text-xs px-2 py-0.5 rounded-full">
                      {item.badge}
                    </span>
                  )}
                </Link>

                {/* Sub Items */}
                {item.subItems && !collapsed && expandedItems.includes(item.title) && (
                  <ul className="mt-2 ml-9 space-y-1">
                    {item.subItems.map((subItem) => (
                      <li key={subItem.href}>
                        <Link
                          href={subItem.href}
                          className={cn(
                            "block rounded-lg px-3 py-2 text-sm transition-colors",
                            "hover:bg-accent hover:text-accent-foreground",
                            pathname === subItem.href && "bg-accent text-accent-foreground font-medium"
                          )}
                        >
                          {subItem.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </li>
          ))}
        </ul>
      </nav>

      <Separator />

      {/* Bottom Section */}
      <div className="p-4 space-y-2">
        <Button
          variant="ghost"
          className={cn(
            "w-full justify-start",
            collapsed && "justify-center px-2"
          )}
        >
          <Settings size={20} />
          {!collapsed && <span className="ml-3">설정</span>}
        </Button>
        <Button
          variant="ghost"
          className={cn(
            "w-full justify-start text-destructive hover:text-destructive",
            collapsed && "justify-center px-2"
          )}
        >
          <LogOut size={20} />
          {!collapsed && <span className="ml-3">로그아웃</span>}
        </Button>
      </div>
    </div>
  )
}