// iframe과 parent window 간의 통신을 위한 타입 정의 및 유틸리티

export interface ToIframeMessage {
  type: 'ENABLE_EDIT_MODE' | 'DISABLE_EDIT_MODE' | 'UPDATE_CONTENT' | 'SELECT_ELEMENT'
  data?: {
    key?: string
    value?: string
    elementSelector?: string
  }
}

export interface ToParentMessage {
  type: 'READY' | 'TEXT_SELECTED' | 'CONTENT_CHANGED' | 'EDIT_COMPLETE' | 'ERROR'
  data: {
    key?: string
    value?: string
    originalValue?: string
    elementType?: string
    elementSelector?: string
    position?: {
      x: number
      y: number
      width: number
      height: number
    }
    error?: string
  }
}

export class IframeCommunicator {
  private iframe: HTMLIFrameElement | null = null
  private messageHandlers: Map<string, (data: any) => void> = new Map()
  private origin: string

  constructor(origin: string = '*') {
    this.origin = origin
    this.setupMessageListener()
  }

  setIframe(iframe: HTMLIFrameElement) {
    this.iframe = iframe
  }

  private setupMessageListener() {
    window.addEventListener('message', (event) => {
      // 보안: origin 검증
      if (this.origin !== '*' && event.origin !== this.origin) {
        return
      }

      const message = event.data as ToParentMessage
      if (!message.type) return

      const handler = this.messageHandlers.get(message.type)
      if (handler) {
        handler(message.data)
      }
    })
  }

  sendToIframe(message: ToIframeMessage) {
    if (!this.iframe?.contentWindow) {
      console.warn('iframe not ready')
      return
    }

    this.iframe.contentWindow.postMessage(message, '*')
  }

  onMessage(type: string, handler: (data: any) => void) {
    this.messageHandlers.set(type, handler)
  }

  enableEditMode() {
    this.sendToIframe({ type: 'ENABLE_EDIT_MODE' })
  }

  disableEditMode() {
    this.sendToIframe({ type: 'DISABLE_EDIT_MODE' })
  }

  updateContent(key: string, value: string) {
    this.sendToIframe({ 
      type: 'UPDATE_CONTENT', 
      data: { key, value } 
    })
  }

  selectElement(selector: string) {
    this.sendToIframe({ 
      type: 'SELECT_ELEMENT', 
      data: { elementSelector: selector } 
    })
  }

  destroy() {
    this.messageHandlers.clear()
    // 실제로는 removeEventListener를 호출해야 하지만 
    // 익명 함수라서 참조를 저장해야 함
  }
}

// iframe 내부에서 사용할 콘텐츠 편집 유틸리티
export class ContentEditor {
  private isEditMode = false
  private editableElements: HTMLElement[] = []
  private selectedElement: HTMLElement | null = null
  private messageHandlers: Map<string, (data: any) => void> = new Map()

  constructor() {
    this.setupMessageListener()
    this.initializeEditableElements()
  }

  private setupMessageListener() {
    window.addEventListener('message', (event) => {
      const message = event.data as ToIframeMessage
      if (!message.type) return

      switch (message.type) {
        case 'ENABLE_EDIT_MODE':
          this.enableEditMode()
          break
        case 'DISABLE_EDIT_MODE':
          this.disableEditMode()
          break
        case 'UPDATE_CONTENT':
          if (message.data?.key && message.data?.value) {
            this.updateContent(message.data.key, message.data.value)
          }
          break
        case 'SELECT_ELEMENT':
          if (message.data?.elementSelector) {
            this.selectElement(message.data.elementSelector)
          }
          break
      }
    })
  }

  private initializeEditableElements() {
    // data-key 속성을 가진 모든 요소를 찾아서 편집 가능하게 설정
    const elements = document.querySelectorAll('[data-key]') as NodeListOf<HTMLElement>
    this.editableElements = Array.from(elements)

    this.editableElements.forEach(element => {
      element.style.cursor = 'pointer'
      element.addEventListener('click', (e) => this.handleElementClick(e, element))
      element.addEventListener('blur', (e) => this.handleElementBlur(e, element))
    })

    // 준비 완료 메시지 전송
    this.sendToParent({
      type: 'READY',
      data: {
        key: 'ready',
        value: `Found ${this.editableElements.length} editable elements`
      }
    })
  }

  private handleElementClick(event: Event, element: HTMLElement) {
    if (!this.isEditMode) return
    
    event.preventDefault()
    event.stopPropagation()
    
    this.selectElementForEditing(element)
  }

  private handleElementBlur(event: Event, element: HTMLElement) {
    if (!this.isEditMode) return
    
    const key = element.getAttribute('data-key')
    const value = element.textContent || ''
    
    if (key) {
      this.sendToParent({
        type: 'CONTENT_CHANGED',
        data: {
          key,
          value,
          elementType: element.tagName.toLowerCase()
        }
      })
    }
  }

  private selectElementForEditing(element: HTMLElement) {
    // 이전 선택 해제
    if (this.selectedElement) {
      this.selectedElement.style.outline = ''
      this.selectedElement.style.backgroundColor = ''
    }

    // 새로운 요소 선택
    this.selectedElement = element
    element.style.outline = '2px solid #3b82f6'
    element.style.backgroundColor = 'rgba(59, 130, 246, 0.1)'

    const key = element.getAttribute('data-key')
    const value = element.textContent || ''
    const rect = element.getBoundingClientRect()

    this.sendToParent({
      type: 'TEXT_SELECTED',
      data: {
        key: key || '',
        value,
        originalValue: value,
        elementType: element.tagName.toLowerCase(),
        position: {
          x: rect.left,
          y: rect.top,
          width: rect.width,
          height: rect.height
        }
      }
    })
  }

  private enableEditMode() {
    this.isEditMode = true
    this.editableElements.forEach(element => {
      element.style.outline = '1px dashed #94a3b8'
      element.style.transition = 'all 0.2s ease'
      element.setAttribute('contenteditable', 'true')
    })
  }

  private disableEditMode() {
    this.isEditMode = false
    this.editableElements.forEach(element => {
      element.style.outline = ''
      element.style.backgroundColor = ''
      element.style.transition = ''
      element.removeAttribute('contenteditable')
    })
    
    if (this.selectedElement) {
      this.selectedElement.style.outline = ''
      this.selectedElement.style.backgroundColor = ''
      this.selectedElement = null
    }
  }

  private updateContent(key: string, value: string) {
    const element = document.querySelector(`[data-key="${key}"]`) as HTMLElement
    if (element) {
      element.textContent = value
      this.sendToParent({
        type: 'EDIT_COMPLETE',
        data: {
          key,
          value,
          elementType: element.tagName.toLowerCase()
        }
      })
    }
  }

  private selectElement(selector: string) {
    const element = document.querySelector(selector) as HTMLElement
    if (element && this.editableElements.includes(element)) {
      this.selectElementForEditing(element)
    }
  }

  private sendToParent(message: ToParentMessage) {
    window.parent.postMessage(message, '*')
  }
}

// iframe 내부에서 자동으로 ContentEditor 초기화
if (typeof window !== 'undefined' && window.parent !== window) {
  // iframe 내부에서만 실행
  document.addEventListener('DOMContentLoaded', () => {
    new ContentEditor()
  })
}