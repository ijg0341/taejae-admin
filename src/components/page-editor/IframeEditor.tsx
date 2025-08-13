"use client"

import { useRef, useEffect, useState, useCallback } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Loader2, AlertCircle, CheckCircle, RefreshCw, ExternalLink } from 'lucide-react'

interface IframeEditorProps {
  url: string
  isEditMode: boolean
  onContentSelect?: (data: any) => void
  onContentChange?: (data: any) => void
  onReady?: () => void
  onError?: (error: string) => void
}

interface LoadingState {
  status: 'loading' | 'ready' | 'error' | 'page_ready'
  message: string
  editableCount?: number
}

export function IframeEditor({ 
  url, 
  isEditMode, 
  onContentSelect, 
  onContentChange,
  onReady,
  onError 
}: IframeEditorProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const [loadingState, setLoadingState] = useState<LoadingState>({ 
    status: 'loading', 
    message: '프록시를 통해 페이지를 로드하는 중...' 
  })
  const [proxyUrl, setProxyUrl] = useState<string>('')

  // 프록시 URL 생성
  useEffect(() => {
    if (url) {
      const encodedUrl = encodeURIComponent(url)
      const proxy = `/api/proxy?url=${encodedUrl}`
      setProxyUrl(proxy)
      console.log('🔗 Proxy URL:', proxy)
      console.log('🎯 Original URL:', url)
    }
  }, [url])

  // postMessage 리스너 설정
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      console.log('📨 Received message:', event.data)
      
      if (!event.data.type) return

      switch (event.data.type) {
        case 'PAGE_READY':
          console.log('📄 Page ready:', event.data.data)
          setLoadingState({
            status: 'page_ready',
            message: '페이지 로드 완료',
          })
          onReady?.()
          break

        case 'EDITOR_READY':
          console.log('🎯 Editor ready:', event.data.data)
          setLoadingState({
            status: 'ready',
            message: '편집 모드 준비 완료',
            editableCount: event.data.data.editableCount
          })
          onReady?.()
          break

        case 'EDIT_MODE_TOGGLED':
          console.log('🔄 Edit mode toggled:', event.data.data.enabled)
          break

        case 'ELEMENT_CLICKED':
          console.log('🎯 Element clicked:', event.data.data)
          onContentSelect?.(event.data.data)
          break

        case 'CONTENT_CHANGED':
          console.log('✏️ Content changed:', event.data.data)
          onContentChange?.(event.data.data)
          break

        default:
          console.log('❓ Unknown message type:', event.data.type)
      }
    }

    window.addEventListener('message', handleMessage)

    return () => {
      window.removeEventListener('message', handleMessage)
    }
  }, [onContentSelect, onContentChange, onReady])

  // 편집 모드 토글 효과
  useEffect(() => {
    console.log('🔄 Edit mode changed:', isEditMode)
    
    if (iframeRef.current?.contentWindow) {
      iframeRef.current.contentWindow.postMessage({
        type: 'TOGGLE_EDIT_MODE',
        enabled: isEditMode
      }, '*')
    }
  }, [isEditMode])

  // iframe 로드 완료 처리
  const handleIframeLoad = useCallback(() => {
    console.log('🔄 Iframe loaded')
    setLoadingState({
      status: 'page_ready',
      message: '페이지 로드 완료'
    })
  }, [])

  // iframe 에러 처리
  const handleIframeError = useCallback(() => {
    console.error('❌ Iframe loading error')
    setLoadingState({
      status: 'error',
      message: '페이지를 로드할 수 없습니다.'
    })
    onError?.('페이지 로드 실패')
  }, [onError])

  // 새로고침 기능
  const handleRefresh = useCallback(() => {
    console.log('🔄 Refreshing iframe')
    
    if (iframeRef.current?.contentWindow) {
      iframeRef.current.contentWindow.postMessage({
        type: 'REFRESH_PAGE'
      }, '*')
    } else if (iframeRef.current) {
      // iframe 자체를 새로고침
      iframeRef.current.src = iframeRef.current.src
    }
    
    setLoadingState({
      status: 'loading',
      message: '페이지를 새로고침하는 중...'
    })
  }, [])

  // 새 탭에서 열기
  const handleOpenInNewTab = useCallback(() => {
    window.open(url, '_blank')
  }, [url])

  const getStatusIcon = () => {
    switch (loadingState.status) {
      case 'loading':
        return <Loader2 className="w-4 h-4 animate-spin" />
      case 'page_ready':
        return <CheckCircle className="w-4 h-4 text-blue-600" />
      case 'ready':
        return <CheckCircle className="w-4 h-4 text-green-600" />
      case 'error':
        return <AlertCircle className="w-4 h-4 text-red-600" />
      default:
        return null
    }
  }

  const getStatusVariant = () => {
    switch (loadingState.status) {
      case 'loading':
        return 'secondary'
      case 'page_ready':
        return 'outline'
      case 'ready':
        return 'default'
      case 'error':
        return 'destructive'
      default:
        return 'secondary'
    }
  }

  const getStatusColor = () => {
    switch (loadingState.status) {
      case 'ready':
        return 'text-green-600'
      case 'page_ready':
        return 'text-blue-600'
      case 'error':
        return 'text-red-600'
      default:
        return 'text-muted-foreground'
    }
  }

  return (
    <Card>
      <CardContent className="p-0">
        {/* Status Bar */}
        <div className="flex items-center justify-between p-4 border-b bg-muted/50">
          <div className="flex items-center space-x-3">
            <Badge variant={getStatusVariant()} className="flex items-center gap-2">
              {getStatusIcon()}
              {loadingState.message}
            </Badge>
            {loadingState.editableCount !== undefined && (
              <span className="text-sm text-muted-foreground">
                편집 가능한 요소: {loadingState.editableCount}개
              </span>
            )}
          </div>
          
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleOpenInNewTab}
            >
              <ExternalLink className="w-3 h-3 mr-1" />
              새 탭
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleRefresh}
            >
              <RefreshCw className="w-3 h-3 mr-1" />
              새로고침
            </Button>
            {isEditMode && (
              <Badge variant="secondary" className="text-xs">
                편집 모드 활성
              </Badge>
            )}
          </div>
        </div>

        {/* iframe Container */}
        <div className="relative bg-white">
          {loadingState.status === 'error' ? (
            <div className="h-[600px] flex items-center justify-center">
              <div className="text-center space-y-4">
                <AlertCircle className="w-16 h-16 text-red-500 mx-auto" />
                <div className="space-y-2">
                  <h3 className="text-lg font-medium">페이지를 로드할 수 없습니다</h3>
                  <p className="text-sm text-muted-foreground">
                    {loadingState.message}
                  </p>
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">
                      원본 URL: {url}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      프록시 URL: {proxyUrl}
                    </p>
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={handleRefresh}
                    className="mt-4"
                  >
                    <RefreshCw className="w-3 h-3 mr-1" />
                    다시 시도
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <>
              {/* Loading Overlay */}
              {loadingState.status === 'loading' && (
                <div className="absolute inset-0 bg-white/80 flex items-center justify-center z-10">
                  <div className="flex items-center space-x-3">
                    <Loader2 className="w-6 h-6 animate-spin" />
                    <span className="text-sm">프록시를 통해 페이지를 로드하는 중...</span>
                  </div>
                </div>
              )}
              
              {proxyUrl && (
                <iframe
                  ref={iframeRef}
                  src={proxyUrl}
                  className="w-full h-[600px] border-0"
                  title="Page Editor"
                  onLoad={handleIframeLoad}
                  onError={handleIframeError}
                  sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"
                />
              )}
              
              {!proxyUrl && (
                <div className="h-[600px] flex items-center justify-center">
                  <div className="text-center space-y-4">
                    <Loader2 className="w-8 h-8 animate-spin mx-auto" />
                    <div className="text-lg font-medium">URL을 준비하는 중...</div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Debug Info */}
        {process.env.NODE_ENV === 'development' && (
          <div className="p-2 border-t bg-muted/30 text-xs text-muted-foreground">
            <div>Status: <span className={getStatusColor()}>{loadingState.status}</span></div>
            <div>Original: {url}</div>
            <div>Proxy: {proxyUrl}</div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}