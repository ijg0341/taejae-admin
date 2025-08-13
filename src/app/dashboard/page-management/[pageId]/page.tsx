"use client"

import { useState, useEffect, useCallback } from "react"
import { useParams, useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { 
  ArrowLeft, 
  Save, 
  RefreshCw, 
  Eye, 
  EyeOff,
  Settings,
  Undo
} from "lucide-react"
import Link from "next/link"
import { IframeEditor } from "@/components/page-editor/IframeEditor"
import { ContentEditor } from "@/components/page-editor/ContentEditor"

interface PageData {
  id: string
  name: string
  url: string
  status: 'published' | 'draft' | 'review'
}

interface ContentItem {
  key: string
  value: string
  originalValue: string
  elementType: string
  position?: {
    x: number
    y: number
    width: number
    height: number
  }
}

const mockPagesData: Record<string, PageData> = {
  main: { id: 'main', name: '메인 페이지', url: 'https://taejae-front.vercel.app/', status: 'published' },
  about: { id: 'about', name: '대학 소개', url: 'https://taejae-front.vercel.app/about', status: 'published' },
  departments: { id: 'departments', name: '학과 소개', url: 'https://taejae-front.vercel.app/departments', status: 'review' },
  admissions: { id: 'admissions', name: '입학 안내', url: 'https://taejae-front.vercel.app/admissions', status: 'published' },
  campus: { id: 'campus', name: '캠퍼스 안내', url: 'https://taejae-front.vercel.app/campus', status: 'draft' }
}

// Mock 콘텐츠 API
const mockContentAPI = {
  async updateContent(key: string, value: string) {
    // API 호출 시뮬레이션
    await new Promise(resolve => setTimeout(resolve, 500))
    console.log(`Updated content: ${key} = ${value}`)
    return { success: true }
  },

  async saveChanges(changes: ContentItem[]) {
    // 모든 변경사항 저장 시뮬레이션
    await new Promise(resolve => setTimeout(resolve, 1500))
    console.log('Saved changes:', changes)
    return { success: true, saved: changes.length }
  }
}

export default function PageEditPage() {
  const params = useParams()
  const router = useRouter()
  const pageId = params.pageId as string
  
  const [pageData, setPageData] = useState<PageData | null>(null)
  const [isEditMode, setIsEditMode] = useState(false)
  const [selectedContent, setSelectedContent] = useState<ContentItem | null>(null)
  const [changes, setChanges] = useState<Map<string, ContentItem>>(new Map())
  const [isSaving, setIsSaving] = useState(false)
  const [isIframeReady, setIsIframeReady] = useState(false)
  const [iframeRefreshKey, setIframeRefreshKey] = useState(0)

  useEffect(() => {
    const page = mockPagesData[pageId]
    if (!page) {
      router.push('/dashboard/page-management')
      return
    }
    setPageData(page)
  }, [pageId, router])

  // iframe에서 콘텐츠 선택 시 처리
  const handleContentSelect = useCallback((data: any) => {
    const contentItem: ContentItem = {
      key: data.key,
      value: data.text || data.value || '',
      originalValue: data.originalText || data.originalValue || data.text || data.value || '',
      elementType: data.tagName || data.elementType || 'div',
      position: data.position
    }
    setSelectedContent(contentItem)
  }, [])

  // iframe에서 콘텐츠 변경 시 처리  
  const handleContentChange = useCallback((data: any) => {
    const newChanges = new Map(changes)
    const contentItem: ContentItem = {
      key: data.key,
      value: data.text || data.value || '',
      originalValue: selectedContent?.originalValue || data.originalText || data.text || data.value || '',
      elementType: data.tagName || data.elementType || 'div'
    }
    newChanges.set(data.key, contentItem)
    setChanges(newChanges)
  }, [changes, selectedContent])

  // iframe 준비 완료 시 처리
  const handleIframeReady = useCallback(() => {
    setIsIframeReady(true)
  }, [])

  // iframe 새로고침 트리거
  const triggerIframeRefresh = useCallback(() => {
    console.log('🔄 Triggering iframe refresh')
    setIframeRefreshKey(prev => prev + 1)
  }, [])

  // 편집 모드 토글
  const handleToggleEditMode = () => {
    setIsEditMode(!isEditMode)
    setSelectedContent(null)
  }

  // 콘텐츠 저장
  const handleSaveContent = async (key: string, value: string) => {
    try {
      await mockContentAPI.updateContent(key, value)
      
      // 변경사항 맵 업데이트
      const newChanges = new Map(changes)
      if (selectedContent) {
        const updatedItem = { ...selectedContent, value }
        newChanges.set(key, updatedItem)
        setChanges(newChanges)
        setSelectedContent(updatedItem)
      }
      
      // 저장 후 iframe 새로고침
      triggerIframeRefresh()
    } catch (error) {
      console.error('Save failed:', error)
    }
  }

  // 콘텐츠 리셋
  const handleResetContent = (key: string) => {
    const newChanges = new Map(changes)
    const item = newChanges.get(key)
    if (item) {
      const resetItem = { ...item, value: item.originalValue }
      newChanges.set(key, resetItem)
      setChanges(newChanges)
      setSelectedContent(resetItem)
    }
  }

  // 편집 취소
  const handleCancelEdit = () => {
    setSelectedContent(null)
  }

  // 모든 변경사항 저장
  const handleSaveAllChanges = async () => {
    setIsSaving(true)
    try {
      const changesArray = Array.from(changes.values())
      await mockContentAPI.saveChanges(changesArray)
      setChanges(new Map())
      setSelectedContent(null)
      
      // 저장 후 iframe 새로고침
      triggerIframeRefresh()
    } catch (error) {
      console.error('Save all failed:', error)
    } finally {
      setIsSaving(false)
    }
  }

  // 모든 변경사항 취소
  const handleDiscardAllChanges = () => {
    setChanges(new Map())
    setSelectedContent(null)
  }

  if (!pageData) {
    return null
  }

  const hasChanges = changes.size > 0
  const statusConfig = {
    published: { label: '발행됨', variant: 'default' as const },
    draft: { label: '초안', variant: 'secondary' as const },
    review: { label: '검토중', variant: 'outline' as const }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link href="/dashboard/page-management">
            <Button variant="outline" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              목록으로
            </Button>
          </Link>
          <div>
            <div className="flex items-center space-x-3">
              <h1 className="text-3xl font-bold tracking-tight">{pageData.name}</h1>
              <Badge variant={statusConfig[pageData.status].variant}>
                {statusConfig[pageData.status].label}
              </Badge>
            </div>
            <p className="text-muted-foreground">
              실시간으로 페이지 콘텐츠를 편집하고 관리하세요
            </p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            onClick={() => window.open(pageData.url, '_blank')}
          >
            <Eye className="w-4 h-4 mr-2" />
            새 탭에서 보기
          </Button>
          <Button
            variant={isEditMode ? "default" : "outline"}
            onClick={handleToggleEditMode}
            disabled={!isIframeReady}
          >
            {isEditMode ? (
              <>
                <EyeOff className="w-4 h-4 mr-2" />
                편집 종료
              </>
            ) : (
              <>
                <Settings className="w-4 h-4 mr-2" />
                편집 모드
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Action Bar */}
      {isEditMode && (
        <Card>
          <CardContent className="py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="text-sm text-muted-foreground">
                  {hasChanges ? (
                    <span className="flex items-center text-amber-600">
                      <div className="w-2 h-2 bg-amber-500 rounded-full mr-2" />
                      {changes.size}개 변경사항
                    </span>
                  ) : (
                    <span className="flex items-center text-green-600">
                      <div className="w-2 h-2 bg-green-500 rounded-full mr-2" />
                      저장됨
                    </span>
                  )}
                </div>
                <div className="text-xs text-muted-foreground">
                  텍스트를 클릭하여 직접 편집하세요
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!hasChanges}
                  onClick={handleDiscardAllChanges}
                >
                  <Undo className="w-4 h-4 mr-2" />
                  모두 되돌리기
                </Button>
                <Button
                  size="sm"
                  disabled={!hasChanges || isSaving}
                  onClick={handleSaveAllChanges}
                >
                  {isSaving ? (
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4 mr-2" />
                  )}
                  {isSaving ? '저장 중...' : '모두 저장'}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Main Content Area */}
      <div className="grid gap-6 lg:grid-cols-4">
        {/* iframe Container */}
        <div className="lg:col-span-3">
          <IframeEditor
            key={iframeRefreshKey}
            url={pageData.url}
            isEditMode={isEditMode}
            onContentSelect={handleContentSelect}
            onContentChange={handleContentChange}
            onReady={handleIframeReady}
            onError={(error) => console.error('iframe error:', error)}
          />
        </div>

        {/* Side Panel */}
        <div className="space-y-6">
          {/* Content Editor */}
          <ContentEditor
            selectedContent={selectedContent}
            onSave={handleSaveContent}
            onCancel={handleCancelEdit}
            onReset={handleResetContent}
            isVisible={isEditMode}
          />

          {/* Changes List */}
          {hasChanges && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">변경사항</CardTitle>
                <CardDescription>
                  수정된 콘텐츠 목록
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {Array.from(changes.values()).map((change, index) => (
                    <div key={change.key} className="p-3 border rounded-lg">
                      <div className="text-sm font-medium mb-1">
                        {change.key}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {change.value.substring(0, 50)}
                        {change.value.length > 50 && '...'}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Page Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">페이지 정보</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <div className="text-sm font-medium">상태</div>
                <div className="text-sm text-muted-foreground">
                  {statusConfig[pageData.status].label}
                </div>
              </div>
              <div>
                <div className="text-sm font-medium">URL</div>
                <div className="text-sm text-muted-foreground break-all">
                  {pageData.url}
                </div>
              </div>
              <div>
                <div className="text-sm font-medium">편집 가능 요소</div>
                <div className="text-sm text-muted-foreground">
                  {isIframeReady ? '감지됨' : '로딩 중...'}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}