"use client"

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { 
  Save, 
  X, 
  Undo, 
  Type,
  Hash,
  Clock
} from 'lucide-react'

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

interface ContentEditorProps {
  selectedContent: ContentItem | null
  onSave: (key: string, value: string) => void
  onCancel: () => void
  onReset: (key: string) => void
  isVisible: boolean
}

export function ContentEditor({
  selectedContent,
  onSave,
  onCancel,
  onReset,
  isVisible
}: ContentEditorProps) {
  const [editValue, setEditValue] = useState('')
  const [hasChanges, setHasChanges] = useState(false)

  // 선택된 콘텐츠 변경 시 편집값 업데이트
  useEffect(() => {
    if (selectedContent) {
      setEditValue(selectedContent.value)
      setHasChanges(false)
    }
  }, [selectedContent])

  // 편집값 변경 감지
  useEffect(() => {
    if (selectedContent) {
      setHasChanges(editValue !== selectedContent.originalValue)
    }
  }, [editValue, selectedContent])

  const handleSave = () => {
    if (selectedContent && editValue.trim()) {
      onSave(selectedContent.key, editValue.trim())
      setHasChanges(false)
    }
  }

  const handleReset = () => {
    if (selectedContent) {
      setEditValue(selectedContent.originalValue)
      onReset(selectedContent.key)
      setHasChanges(false)
    }
  }

  const handleCancel = () => {
    if (selectedContent) {
      setEditValue(selectedContent.value)
    }
    setHasChanges(false)
    onCancel()
  }

  const getElementTypeColor = (type: string) => {
    if (!type) return 'bg-gray-100 text-gray-800'
    
    const colors: Record<string, string> = {
      'h1': 'bg-purple-100 text-purple-800',
      'h2': 'bg-blue-100 text-blue-800',
      'h3': 'bg-green-100 text-green-800',
      'p': 'bg-gray-100 text-gray-800',
      'span': 'bg-yellow-100 text-yellow-800',
      'div': 'bg-indigo-100 text-indigo-800',
      'a': 'bg-red-100 text-red-800'
    }
    return colors[type.toLowerCase()] || 'bg-gray-100 text-gray-800'
  }

  if (!isVisible || !selectedContent) {
    return (
      <Card className="w-full">
        <CardContent className="flex items-center justify-center h-[300px]">
          <div className="text-center space-y-3">
            <Type className="w-12 h-12 text-muted-foreground mx-auto" />
            <div>
              <h3 className="text-lg font-medium text-muted-foreground">콘텐츠를 선택하세요</h3>
              <p className="text-sm text-muted-foreground">
                편집하려는 텍스트를 클릭하세요
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg">텍스트 편집</CardTitle>
            <CardDescription>선택된 콘텐츠를 수정하세요</CardDescription>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleCancel}
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* 콘텐츠 정보 */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">요소 정보</span>
            <Badge 
              variant="secondary" 
              className={getElementTypeColor(selectedContent.elementType)}
            >
              {selectedContent.elementType.toUpperCase()}
            </Badge>
          </div>
          
          <div className="space-y-2">
            <div className="flex items-center space-x-2 text-sm">
              <Hash className="w-3 h-3 text-muted-foreground" />
              <span className="text-muted-foreground">키:</span>
              <code className="text-xs bg-muted px-2 py-1 rounded">
                {selectedContent.key}
              </code>
            </div>
            
            {selectedContent.position && (
              <div className="flex items-center space-x-2 text-sm">
                <div className="w-3 h-3 bg-muted-foreground rounded-full" />
                <span className="text-muted-foreground">위치:</span>
                <span className="text-xs">
                  {Math.round(selectedContent.position.x)}x{Math.round(selectedContent.position.y)}
                  ({Math.round(selectedContent.position.width)}×{Math.round(selectedContent.position.height)})
                </span>
              </div>
            )}
          </div>
        </div>

        <Separator />

        {/* 원본 텍스트 */}
        <div className="space-y-2">
          <label className="text-sm font-medium flex items-center">
            <Clock className="w-3 h-3 mr-1" />
            원본 텍스트
          </label>
          <div className="text-sm text-muted-foreground bg-muted/50 p-3 rounded border">
            {selectedContent.originalValue || '(빈 텍스트)'}
          </div>
        </div>

        {/* 편집 영역 */}
        <div className="space-y-3">
          <label className="text-sm font-medium flex items-center">
            <Type className="w-3 h-3 mr-1" />
            편집 텍스트
            {hasChanges && (
              <Badge variant="outline" className="ml-2 text-xs">
                수정됨
              </Badge>
            )}
          </label>
          
          <Textarea
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            placeholder="텍스트를 입력하세요..."
            rows={4}
            className="resize-none"
          />
          
          <div className="text-xs text-muted-foreground">
            {editValue.length} / 1000 자
          </div>
        </div>

        {/* 액션 버튼 */}
        <div className="flex items-center justify-between pt-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleReset}
            disabled={!hasChanges}
          >
            <Undo className="w-3 h-3 mr-1" />
            원본으로
          </Button>
          
          <div className="flex space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleCancel}
            >
              취소
            </Button>
            <Button
              size="sm"
              onClick={handleSave}
              disabled={!hasChanges || !editValue.trim()}
            >
              <Save className="w-3 h-3 mr-1" />
              적용
            </Button>
          </div>
        </div>

        {/* 미리보기 */}
        {hasChanges && (
          <>
            <Separator />
            <div className="space-y-2">
              <label className="text-sm font-medium">미리보기</label>
              <div className="text-sm bg-blue-50 dark:bg-blue-950 p-3 rounded border border-blue-200 dark:border-blue-800">
                {editValue || '(빈 텍스트)'}
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  )
}