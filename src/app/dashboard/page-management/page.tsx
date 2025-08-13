"use client"

import { useState } from "react"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { 
  FileText, 
  Edit3, 
  Eye,
  Globe,
  Calendar,
  ArrowRight
} from "lucide-react"

interface PageInfo {
  id: string
  name: string
  description: string
  url: string
  status: 'published' | 'draft' | 'review'
  lastModified: string
  contentCount: number
}

const mockPages: PageInfo[] = [
  {
    id: 'main',
    name: '메인 페이지',
    description: '태재대학교 메인 홈페이지',
    url: 'https://taejae-front.vercel.app/',
    status: 'published',
    lastModified: '2024-01-15',
    contentCount: 12
  },
  {
    id: 'about',
    name: '대학 소개',
    description: '대학 개요 및 비전 소개',
    url: 'https://taejae-front.vercel.app/about',
    status: 'published',
    lastModified: '2024-01-10',
    contentCount: 8
  },
  {
    id: 'departments',
    name: '학과 소개',
    description: '각 학과별 소개 및 교육과정',
    url: 'https://taejae-front.vercel.app/departments',
    status: 'review',
    lastModified: '2024-01-12',
    contentCount: 24
  },
  {
    id: 'admissions',
    name: '입학 안내',
    description: '입시 정보 및 전형 안내',
    url: 'https://taejae-front.vercel.app/admissions',
    status: 'published',
    lastModified: '2024-01-08',
    contentCount: 16
  },
  {
    id: 'campus',
    name: '캠퍼스 안내',
    description: '시설 및 캠퍼스 생활 정보',
    url: 'https://taejae-front.vercel.app/campus',
    status: 'draft',
    lastModified: '2024-01-05',
    contentCount: 6
  }
]

const statusConfig = {
  published: { label: '발행됨', variant: 'default' as const, color: 'text-green-600' },
  draft: { label: '초안', variant: 'secondary' as const, color: 'text-yellow-600' },
  review: { label: '검토중', variant: 'outline' as const, color: 'text-blue-600' }
}

export default function PageManagementPage() {
  const [pages] = useState<PageInfo[]>(mockPages)

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">페이지 관리</h1>
          <p className="text-muted-foreground">
            웹사이트 페이지의 콘텐츠를 직접 편집하고 관리하세요
          </p>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">총 페이지</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pages.length}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">발행된 페이지</CardTitle>
            <Globe className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {pages.filter(p => p.status === 'published').length}
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">총 콘텐츠</CardTitle>
            <Edit3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {pages.reduce((sum, p) => sum + p.contentCount, 0)}
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">검토 대기</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {pages.filter(p => p.status === 'review').length}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Pages List */}
      <Card>
        <CardHeader>
          <CardTitle>페이지 목록</CardTitle>
          <CardDescription>
            편집하고 싶은 페이지를 선택하세요
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {pages.map((page) => (
              <div 
                key={page.id} 
                className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent/50 transition-colors"
              >
                <div className="flex-1 space-y-1">
                  <div className="flex items-center space-x-3">
                    <h3 className="font-medium">{page.name}</h3>
                    <Badge variant={statusConfig[page.status].variant}>
                      {statusConfig[page.status].label}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {page.description}
                  </p>
                  <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                    <span>URL: {page.url}</span>
                    <span>•</span>
                    <span>콘텐츠 {page.contentCount}개</span>
                    <span>•</span>
                    <span>최종 수정: {page.lastModified}</span>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => window.open(page.url, '_blank')}
                  >
                    <Eye className="w-4 h-4 mr-2" />
                    미리보기
                  </Button>
                  
                  <Link href={`/dashboard/page-management/${page.id}`}>
                    <Button size="sm">
                      <Edit3 className="w-4 h-4 mr-2" />
                      편집
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}