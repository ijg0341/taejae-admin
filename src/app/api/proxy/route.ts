import { NextRequest, NextResponse } from 'next/server'
import { JSDOM } from 'jsdom'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const targetUrl = searchParams.get('url')
    
    if (!targetUrl) {
      return NextResponse.json({ error: 'URL parameter is required' }, { status: 400 })
    }

    // 보안: 허용된 도메인만 프록시 허용
    const allowedDomains = [
      'taejae-front.vercel.app',
      'localhost:3000',
      'localhost:3001'
    ]
    
    let parsedUrl: URL
    try {
      parsedUrl = new URL(targetUrl)
    } catch (error) {
      return NextResponse.json({ error: 'Invalid URL' }, { status: 400 })
    }

    const isAllowed = allowedDomains.some(domain => 
      parsedUrl.hostname === domain || 
      parsedUrl.hostname.endsWith('.' + domain)
    )
    
    if (!isAllowed) {
      return NextResponse.json({ error: 'Domain not allowed' }, { status: 403 })
    }

    // 타겟 사이트에서 HTML 가져오기
    console.log('Fetching URL:', targetUrl)
    
    const response = await fetch(targetUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; PageEditor/1.0)',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'ko-KR,ko;q=0.9,en;q=0.8',
        'Cache-Control': 'no-cache',
        'Accept-Encoding': 'gzip, deflate, br',
      }
    })

    if (!response.ok) {
      console.error('Fetch failed:', response.status, response.statusText)
      return NextResponse.json({ 
        error: `Failed to fetch: ${response.status} ${response.statusText}` 
      }, { status: response.status })
    }

    const html = await response.text()
    console.log('HTML fetched, length:', html.length)

    // HTML 파싱 및 수정
    const modifiedHtml = injectEditorScript(html, parsedUrl.origin)

    return new NextResponse(modifiedHtml, {
      status: 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'X-Frame-Options': 'SAMEORIGIN',
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0',
        // CORS 헤더 추가
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      }
    })

  } catch (error) {
    console.error('Proxy error:', error)
    return NextResponse.json({ 
      error: 'Internal server error', 
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}

function injectEditorScript(html: string, baseUrl: string): string {
  try {
    // 편집 스크립트 생성
    const editorScript = `
      <script type="text/javascript">
        console.log('🎯 Page Editor Script Loaded');
        
        // iframe 내부에서만 실행
        if (window.parent !== window) {
          console.log('📝 Editor mode activated');
          
          let isEditMode = false;
          let selectedElement = null;
          
          // 편집 모드 토글 리스너
          window.addEventListener('message', (event) => {
            console.log('📨 Received message:', event.data);
            
            if (event.data.type === 'TOGGLE_EDIT_MODE') {
              isEditMode = event.data.enabled;
              console.log('🔄 Edit mode:', isEditMode);
              
              if (isEditMode) {
                enableEditMode();
              } else {
                disableEditMode();
              }
              
              // 상태 응답
              window.parent.postMessage({
                type: 'EDIT_MODE_TOGGLED',
                data: { enabled: isEditMode }
              }, '*');
            }
            
            if (event.data.type === 'REFRESH_PAGE') {
              console.log('🔄 Refreshing page...');
              window.location.reload();
            }
          });
          
          function enableEditMode() {
            document.body.style.cursor = 'default';
            
            // data-key 속성을 가진 모든 요소에 스타일 적용
            const editableElements = document.querySelectorAll('[data-key]');
            console.log('📍 Found editable elements:', editableElements.length);
            
            editableElements.forEach(element => {
              element.style.outline = '1px dashed #3b82f6';
              element.style.backgroundColor = 'rgba(59, 130, 246, 0.05)';
              element.style.cursor = 'pointer';
              element.style.transition = 'all 0.2s ease';
              
              element.addEventListener('mouseenter', handleMouseEnter);
              element.addEventListener('mouseleave', handleMouseLeave);
              element.addEventListener('click', handleElementClick);
            });
            
            // 준비 완료 신호
            window.parent.postMessage({
              type: 'EDITOR_READY',
              data: { 
                editableCount: editableElements.length,
                url: window.location.href
              }
            }, '*');
          }
          
          function disableEditMode() {
            const editableElements = document.querySelectorAll('[data-key]');
            
            editableElements.forEach(element => {
              element.style.outline = '';
              element.style.backgroundColor = '';
              element.style.cursor = '';
              element.style.transition = '';
              
              element.removeEventListener('mouseenter', handleMouseEnter);
              element.removeEventListener('mouseleave', handleMouseLeave);  
              element.removeEventListener('click', handleElementClick);
            });
            
            if (selectedElement) {
              selectedElement.style.outline = '';
              selectedElement.style.backgroundColor = '';
              selectedElement = null;
            }
          }
          
          function handleMouseEnter(event) {
            if (!isEditMode) return;
            event.target.style.backgroundColor = 'rgba(59, 130, 246, 0.1)';
            event.target.style.outline = '2px solid #3b82f6';
          }
          
          function handleMouseLeave(event) {
            if (!isEditMode) return;
            if (event.target !== selectedElement) {
              event.target.style.backgroundColor = 'rgba(59, 130, 246, 0.05)';
              event.target.style.outline = '1px dashed #3b82f6';
            }
          }
          
          function handleElementClick(event) {
            if (!isEditMode) return;
            
            event.preventDefault();
            event.stopPropagation();
            
            console.log('🎯 Element clicked:', event.target);
            
            // 이전 선택 해제
            if (selectedElement) {
              selectedElement.style.outline = '1px dashed #3b82f6';
              selectedElement.style.backgroundColor = 'rgba(59, 130, 246, 0.05)';
            }
            
            // 새로운 요소 선택
            selectedElement = event.target;
            selectedElement.style.outline = '3px solid #f59e0b';
            selectedElement.style.backgroundColor = 'rgba(245, 158, 11, 0.1)';
            
            const dataKey = event.target.getAttribute('data-key');
            const textContent = event.target.textContent || event.target.innerText || '';
            const tagName = event.target.tagName.toLowerCase();
            
            console.log('📤 Sending to parent:', {
              key: dataKey,
              text: textContent.trim(),
              tagName: tagName
            });
            
            // parent에 클릭 이벤트 전송
            window.parent.postMessage({
              type: 'ELEMENT_CLICKED',
              data: {
                key: dataKey,
                text: textContent.trim(),
                originalText: textContent.trim(),
                tagName: tagName,
                position: {
                  x: event.target.getBoundingClientRect().left,
                  y: event.target.getBoundingClientRect().top,
                  width: event.target.getBoundingClientRect().width,
                  height: event.target.getBoundingClientRect().height
                }
              }
            }, '*');
          }
          
          // 페이지 준비 완료 시그널 전송 함수
          function sendPageReadySignal() {
            console.log('📄 Page ready, sending signal to parent');
            window.parent.postMessage({
              type: 'PAGE_READY',
              data: {
                url: window.location.href,
                title: document.title
              }
            }, '*');
          }
          
          // 여러 방법으로 페이지 로드 완료 감지
          document.addEventListener('DOMContentLoaded', sendPageReadySignal);
          window.addEventListener('load', sendPageReadySignal);
          
          // 이미 로드된 경우 즉시 실행
          if (document.readyState === 'complete' || document.readyState === 'interactive') {
            sendPageReadySignal();
          }
          
          // 타이머로 강제 실행 (fallback)
          setTimeout(sendPageReadySignal, 1000);
        }
      </script>
    `;

    // 상대 경로를 절대 경로로 변환하는 함수
    const convertRelativeUrls = (html: string, baseUrl: string): string => {
      console.log('🔄 Converting relative URLs with baseUrl:', baseUrl)
      
      const normalizeUrl = (url: string) => {
        // 이미 절대 경로면 그대로 반환
        if (url.startsWith('http') || url.startsWith('//')) return url
        
        // data: 나 # 으로 시작하면 그대로 반환
        if (url.startsWith('data:') || url.startsWith('#')) return url
        
        // / 로 시작하면 baseUrl + url
        if (url.startsWith('/')) return baseUrl + url
        
        // 상대 경로면 baseUrl/ + url
        return baseUrl + '/' + url
      }
      
      let modifiedHtml = html
      
      // 이미지 src 속성 처리 (CORS 문제 해결을 위해 이미지 프록시 사용)
      modifiedHtml = modifiedHtml.replace(
        /src="([^"]*\.(png|jpg|jpeg|gif|svg|webp|ico)[^"]*)"/gi, 
        (match, url) => {
          // data: URL은 그대로 유지
          if (url.startsWith('data:')) {
            return match
          }
          
          const absoluteUrl = normalizeUrl(url)
          
          // 외부 이미지는 이미지 프록시를 통해 처리
          if (absoluteUrl.startsWith('http') && !absoluteUrl.includes('localhost')) {
            const proxyImageUrl = `/api/proxy-image?url=${encodeURIComponent(absoluteUrl)}`
            console.log(`🖼️ Image (proxied): ${url} → ${proxyImageUrl}`)
            return `src="${proxyImageUrl}"`
          } else {
            console.log(`🖼️ Image (direct): ${url} → ${absoluteUrl}`)
            return `src="${absoluteUrl}"`
          }
        }
      )
      
      // CSS href 속성 처리
      modifiedHtml = modifiedHtml.replace(
        /href="([^"]*\.css[^"]*)"/gi,
        (match, url) => {
          const newUrl = normalizeUrl(url)
          console.log(`🎨 CSS: ${url} → ${newUrl}`)
          return `href="${newUrl}"`
        }
      )
      
      // Next.js 관련 script만 선택적으로 제거
      modifiedHtml = modifiedHtml.replace(
        /<script[^>]*src="[^"]*\/_next\/[^"]*"[^>]*>[\s\S]*?<\/script>/gi,
        (match) => {
          console.log(`📜 Next.js script removed: ${match.substring(0, 50)}...`)
          return ''
        }
      )
      
      // Next.js inline scripts 제거 (hydration 관련)
      modifiedHtml = modifiedHtml.replace(
        /<script[^>]*>[\s\S]*?(__next_f|self\.__next_f)[\s\S]*?<\/script>/gi,
        (match) => {
          console.log(`📜 Next.js inline script removed: ${match.substring(0, 50)}...`)
          return ''
        }
      )
      
      // 일반 링크 href 처리 (확장자가 없는 경우)
      modifiedHtml = modifiedHtml.replace(
        /href="(?!http|\/\/|#|mailto:|tel:)([^"]*(?!\.(css|js|png|jpg|jpeg|gif|svg|webp))[^"]*)"/gi,
        (match, url) => {
          // mailto:, tel:, # 등은 제외
          if (url.includes('@') || url.startsWith('tel:') || url.startsWith('#')) return match
          const newUrl = normalizeUrl(url)
          console.log(`🔗 Link: ${url} → ${newUrl}`)
          return `href="${newUrl}"`
        }
      )
      
      return modifiedHtml
    }

    // 상대 경로 변환
    let modifiedHtml = convertRelativeUrls(html, baseUrl)
    
    // 추가 Next.js polyfills 제거
    console.log('🧹 Removing Next.js polyfills...')
    modifiedHtml = modifiedHtml.replace(
      /<script[^>]*noModule[^>]*>[\s\S]*?<\/script>/gi,
      (match) => {
        console.log(`📜 Polyfill script removed: ${match.substring(0, 50)}...`)
        return ''
      }
    )
    
    // Base tag 추가 (더 확실한 이미지 로드를 위해)
    const baseTag = `<base href="${baseUrl}/">`
    
    // head 끝에 base tag와 스크립트 주입
    if (modifiedHtml.includes('</head>')) {
      modifiedHtml = modifiedHtml.replace('</head>', `${baseTag}${editorScript}</head>`)
    } else if (modifiedHtml.includes('<head>')) {
      modifiedHtml = modifiedHtml.replace('<head>', `<head>${baseTag}`)
      modifiedHtml = modifiedHtml.replace('</head>', `${editorScript}</head>`)
    } else if (modifiedHtml.includes('<body>')) {
      modifiedHtml = modifiedHtml.replace('<body>', `<head>${baseTag}${editorScript}</head><body>`)
    } else {
      // head나 body 태그가 없는 경우
      modifiedHtml = `<head>${baseTag}${editorScript}</head>${modifiedHtml}`
    }

    console.log('✅ Script injected successfully')
    return modifiedHtml

  } catch (error) {
    console.error('❌ Script injection failed:', error)
    return html // 실패 시 원본 반환
  }
}