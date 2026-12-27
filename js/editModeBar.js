/* laurel 편집 화면 상단 모드 행 (나무위키 배치: 편집기, 미리보기, 전체화면) */

import {
  DEFAULT_EDITOR_AUTO,
  DEFAULT_EDITOR_CHANGE_EVENT,
  DEFAULT_EDITOR_MONACO,
  dispatchDefaultEditorChange,
  normalizeDefaultEditor,
  readDefaultEditorSetting,
  resolveEditorTab,
  writeDefaultEditorSetting
} from './editorSetting.js'

const BAR_HTML = `
<div class="laurel-modebar-group">
  <div class="laurel-modebar-dropdown" data-dropdown="editor">
    <button type="button" class="laurel-modebar-button" data-action="editor-menu" aria-haspopup="menu" aria-expanded="false" title="편집기">
      <i class="fa-solid fa-file-pen laurel-modebar-icon" aria-hidden="true"></i>
      <span class="laurel-modebar-label">편집기</span>
      <i class="fa-solid fa-sort-down laurel-modebar-caret" aria-hidden="true"></i>
    </button>
    <div class="laurel-modebar-menu" role="menu" aria-label="편집기" hidden>
      <button type="button" class="laurel-modebar-item" role="menuitemradio" aria-checked="true" data-choice="auto">
        <i class="fa-solid fa-check laurel-modebar-check" aria-hidden="true"></i><span>(자동)</span>
      </button>
      <button type="button" class="laurel-modebar-item" role="menuitemradio" aria-checked="false" data-choice="thetree-monaco">
        <i class="fa-solid fa-check laurel-modebar-check" aria-hidden="true"></i><span>편집기</span>
      </button>
      <button type="button" class="laurel-modebar-item" role="menuitemradio" aria-checked="false" data-choice="raw">
        <i class="fa-solid fa-check laurel-modebar-check" aria-hidden="true"></i><span>Plain 편집기</span>
      </button>
    </div>
  </div>
</div>
<div class="laurel-modebar-group">
  <div class="laurel-modebar-split">
    <button type="button" class="laurel-modebar-button laurel-modebar-preview" data-action="preview" aria-pressed="false">
      <i class="fa-solid fa-eye laurel-modebar-icon" aria-hidden="true"></i>
      <span>미리보기</span>
    </button>
    <div class="laurel-modebar-dropdown" data-dropdown="preview">
      <button type="button" class="laurel-modebar-button laurel-modebar-arrow" data-action="preview-menu" aria-haspopup="menu" aria-expanded="false" aria-label="미리보기 옵션" title="미리보기 옵션">
        <i class="fa-solid fa-sort-down laurel-modebar-caret" aria-hidden="true"></i>
      </button>
      <div class="laurel-modebar-menu" role="menu" aria-label="미리보기" hidden>
        <button type="button" class="laurel-modebar-item" role="menuitemradio" aria-checked="true" data-choice="preview-auto">
          <i class="fa-solid fa-check laurel-modebar-check" aria-hidden="true"></i><span>(자동)</span>
        </button>
        <button type="button" class="laurel-modebar-item" role="menuitemradio" aria-checked="false" data-choice="preview-split">
          <i class="fa-solid fa-check laurel-modebar-check" aria-hidden="true"></i><span>분할 보기</span>
        </button>
        <button type="button" class="laurel-modebar-item" role="menuitemradio" aria-checked="false" data-choice="preview-toggle">
          <i class="fa-solid fa-check laurel-modebar-check" aria-hidden="true"></i><span>전환 보기</span>
        </button>
      </div>
    </div>
  </div>
</div>
<div class="laurel-modebar-group laurel-modebar-group-right">
  <button type="button" class="laurel-modebar-button laurel-modebar-fullscreen" data-action="fullscreen" aria-label="전체화면" title="전체화면" aria-pressed="false">
    <i class="fa-solid fa-expand laurel-modebar-icon" aria-hidden="true"></i>
  </button>
</div>
`

let observer = null
let rafId = 0
let instance = null
let initialized = false
let settingBridge = null

function getDocument() {
  return typeof document !== 'undefined' ? document : null
}

function getNavigator() {
  return typeof navigator !== 'undefined' ? navigator : null
}

function currentEditorSetting() {
  if (settingBridge && typeof settingBridge.getEditorSetting === 'function') {
    try {
      return normalizeDefaultEditor(settingBridge.getEditorSetting())
    } catch {
      return DEFAULT_EDITOR_AUTO
    }
  }
  return readDefaultEditorSetting()
}

function editorTabFor(value) {
  return resolveEditorTab(value, getNavigator()) === DEFAULT_EDITOR_MONACO ? 'editor' : 'raw'
}

function persistEditorSetting(value) {
  if (settingBridge && typeof settingBridge.setEditorSetting === 'function') {
    try {
      settingBridge.setEditorSetting(value)
      return
    } catch {
      /* 레이아웃 저장소 연결이 없으면 localStorage에 직접 쓴다 */
    }
  }
  writeDefaultEditorSetting(value)
  dispatchDefaultEditorChange(value, 'modebar')
}

function findEditForm(doc) {
  const forms = doc.querySelectorAll('.laurel-content-main form')
  for (const form of forms) {
    const ul = form.querySelector(':scope > ul')
    const tabs = form.querySelector(':scope > div.tabs')
    if (!ul || !tabs) continue
    if (!tabs.querySelector(':scope > div.preview')) continue
    return form
  }
  return null
}

function findEngineButtons(form) {
  const ul = form.querySelector(':scope > ul')
  if (!ul) return null
  const buttons = Array.from(ul.querySelectorAll(':scope > li:not(.editor-buttons) > button'))
  const preview = buttons.find(button => button.textContent.trim() === '미리보기') || null
  const raw = buttons.find(button => button.textContent.trim() === 'RAW 편집') || null
  const editor = buttons.find(button => button !== preview && button !== raw) || null
  return { ul, editor, raw, preview }
}

function scheduleSync() {
  if (rafId) return
  const run = () => {
    rafId = 0
    sync()
  }
  if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') rafId = window.requestAnimationFrame(run)
  else rafId = setTimeout(run, 0)
}

function getActiveTab(inst) {
  const parts = inst.parts
  if (!parts) return null
  if (parts.preview && parts.preview.classList.contains('active')) return 'preview'
  if (parts.raw && parts.raw.classList.contains('active')) return 'raw'
  if (parts.editor && parts.editor.classList.contains('active')) return 'editor'
  return null
}

function switchTab(inst, tab) {
  const target = inst.parts ? inst.parts[tab] : null
  if (!target) return
  if (tab === 'preview') {
    const active = getActiveTab(inst)
    if (active === 'editor' || active === 'raw') inst.lastEditorTab = active
  } else {
    inst.lastEditorTab = tab
  }
  target.click()
}

function setOpenMenu(inst, name) {
  inst.openMenu = name
  for (const key of ['editor', 'preview']) {
    const dropdown = inst.menus[key]
    if (!dropdown) continue
    const menu = dropdown.querySelector('.laurel-modebar-menu')
    const trigger = dropdown.querySelector(`[data-action="${key}-menu"]`)
    const open = key === name
    if (menu) menu.hidden = !open
    if (trigger) trigger.setAttribute('aria-expanded', open ? 'true' : 'false')
  }
}

function closeMenus(inst) {
  setOpenMenu(inst, null)
}

function toggleMenu(inst, name) {
  setOpenMenu(inst, inst.openMenu === name ? null : name)
}

function activeEditorTab(inst) {
  const active = getActiveTab(inst)
  if (active === 'editor' || active === 'raw') return active
  return inst.lastEditorTab || editorTabFor(inst.editorMode)
}

function setSplitState(inst, value) {
  const next = Boolean(value)
  if (inst.splitActive === next) return
  inst.splitActive = next
  if (inst.form) inst.form.classList.toggle('laurel-plain-split', next)
}

function refreshPlainPreview(inst) {
  const parts = inst.parts
  if (!parts || !parts.raw || !parts.preview) return
  if (getActiveTab(inst) !== 'preview') {
    parts.preview.click()
    return
  }
  // 엔진은 activeTab이 실제로 바뀔 때만 미리보기를 다시 불러오므로 다음 틱에 다시 연다.
  parts.raw.click()
  const reopen = () => {
    if (instance !== inst || !inst.splitActive || !inst.parts || !inst.parts.preview) return
    inst.parts.preview.click()
  }
  if (typeof setTimeout === 'function') setTimeout(reopen, 0)
  else Promise.resolve().then(reopen)
}

function enableSplit(inst) {
  setSplitState(inst, true)
  if (getActiveTab(inst) === 'preview') refreshPlainPreview(inst)
  else switchTab(inst, 'preview')
}

function updateChecks(inst) {
  const editorMenu = inst.menus.editor ? inst.menus.editor.querySelector('.laurel-modebar-menu') : null
  if (editorMenu) {
    for (const item of editorMenu.querySelectorAll('[data-choice]')) {
      item.setAttribute('aria-checked', item.getAttribute('data-choice') === inst.editorMode ? 'true' : 'false')
    }
  }
  const previewMenu = inst.menus.preview ? inst.menus.preview.querySelector('.laurel-modebar-menu') : null
  if (previewMenu) {
    for (const item of previewMenu.querySelectorAll('[data-choice]')) {
      item.setAttribute('aria-checked', item.getAttribute('data-choice') === inst.previewMode ? 'true' : 'false')
    }
  }
  const editorTab = activeEditorTab(inst)
  const editorLabel = editorTab === 'raw' ? 'Plain 편집기' : '편집기'
  if (inst.editorLabel && inst.editorLabel.textContent !== editorLabel) inst.editorLabel.textContent = editorLabel
  if (inst.editorButton) {
    if (inst.editorButton.getAttribute('title') !== editorLabel) inst.editorButton.setAttribute('title', editorLabel)
    if (inst.editorButton.getAttribute('aria-label') !== editorLabel) inst.editorButton.setAttribute('aria-label', editorLabel)
  }
  const activeTab = getActiveTab(inst)
  const previewActive = Boolean(inst.splitActive) || activeTab === 'preview'
  if (inst.previewButton) {
    const pressed = previewActive ? 'true' : 'false'
    if (inst.previewButton.getAttribute('aria-pressed') !== pressed) inst.previewButton.setAttribute('aria-pressed', pressed)
    inst.previewButton.classList.toggle('is-active', previewActive)
  }
  if (inst.previewArrow) inst.previewArrow.classList.toggle('is-active', previewActive)
}

function setFullscreenState(inst, value) {
  const button = inst.bar.querySelector('[data-action="fullscreen"]')
  if (!button) return
  const label = value ? '전체화면 종료' : '전체화면'
  button.setAttribute('aria-pressed', value ? 'true' : 'false')
  button.setAttribute('aria-label', label)
  button.setAttribute('title', label)
  const icon = button.querySelector('i')
  if (icon) icon.className = value ? 'fa-solid fa-compress laurel-modebar-icon' : 'fa-solid fa-expand laurel-modebar-icon'
  if (value) closeMenus(inst)
}

function chooseEditor(inst, choice) {
  const value = normalizeDefaultEditor(choice)
  const changed = value !== inst.editorMode
  if (inst.splitActive) setSplitState(inst, false)
  inst.editorMode = value
  switchTab(inst, editorTabFor(value))
  closeMenus(inst)
  updateChecks(inst)
  if (changed) persistEditorSetting(value)
}

function choosePreview(inst, choice) {
  if (choice === 'preview-split') {
    inst.previewMode = 'preview-split'
    closeMenus(inst)
    enableSplit(inst)
    updateChecks(inst)
    return
  }
  if (choice === 'preview-auto') {
    inst.previewMode = 'preview-auto'
    if (inst.splitActive) setSplitState(inst, false)
    switchTab(inst, 'preview')
  } else if (choice === 'preview-toggle') {
    inst.previewMode = 'preview-toggle'
    if (inst.splitActive) setSplitState(inst, false)
    if (getActiveTab(inst) === 'preview') switchTab(inst, inst.lastEditorTab || editorTabFor(inst.editorMode))
    else switchTab(inst, 'preview')
  }
  closeMenus(inst)
  updateChecks(inst)
}

function togglePreview(inst) {
  if (inst.previewMode === 'preview-split') {
    if (inst.splitActive) {
      setSplitState(inst, false)
      if (getActiveTab(inst) === 'preview') switchTab(inst, inst.lastEditorTab || editorTabFor(inst.editorMode))
    } else {
      enableSplit(inst)
    }
  } else if (getActiveTab(inst) === 'preview') {
    switchTab(inst, inst.lastEditorTab || editorTabFor(inst.editorMode))
  } else {
    switchTab(inst, 'preview')
  }
  updateChecks(inst)
}

function requestFullscreenToggle() {
  if (typeof window === 'undefined' || typeof window.dispatchEvent !== 'function' || typeof CustomEvent !== 'function') return
  window.dispatchEvent(new CustomEvent('thetree-monaco:fullscreen-request', { detail: { toggle: true } }))
}

function clearPendingFullscreen(inst) {
  if (inst.fullscreenRaf && typeof window !== 'undefined' && typeof window.cancelAnimationFrame === 'function') {
    window.cancelAnimationFrame(inst.fullscreenRaf)
  }
  if (inst.fullscreenTimer) clearTimeout(inst.fullscreenTimer)
  inst.fullscreenPending = false
  inst.fullscreenRaf = 0
  inst.fullscreenTimer = 0
}

function requestFullscreenAfterSwitch(inst) {
  if (inst.fullscreenPending) return
  inst.fullscreenPending = true
  const fire = () => {
    inst.fullscreenPending = false
    inst.fullscreenRaf = 0
    inst.fullscreenTimer = 0
    requestFullscreenToggle()
  }
  if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
    inst.fullscreenRaf = window.requestAnimationFrame(() => {
      inst.fullscreenRaf = window.requestAnimationFrame(fire)
    })
  } else {
    inst.fullscreenTimer = setTimeout(fire, 0)
  }
}

function requestFullscreen(inst) {
  // 편집기(모나코) 탭은 v-if가 아니라 탭 컨테이너의 display로만 숨겨진다.
  // 다른 탭에서 누르면 편집기 탭으로 전환한 뒤, DOM이 갱신되고 나서 전체화면을 요청한다.
  if (getActiveTab(inst) === 'editor') {
    clearPendingFullscreen(inst)
    requestFullscreenToggle()
    return
  }
  if (inst.splitActive) setSplitState(inst, false)
  switchTab(inst, 'editor')
  clearPendingFullscreen(inst)
  requestFullscreenAfterSwitch(inst)
}

function handleBarClick(inst, event) {
  const target = event.target
  if (!target || typeof target.closest !== 'function' || !inst.bar.contains(target)) return
  const item = target.closest('[data-choice]')
  if (item) {
    if (item.disabled || item.getAttribute('aria-disabled') === 'true') return
    const dropdown = item.closest('[data-dropdown]')
    const kind = dropdown ? dropdown.getAttribute('data-dropdown') : ''
    if (kind === 'editor') chooseEditor(inst, item.getAttribute('data-choice'))
    else if (kind === 'preview') choosePreview(inst, item.getAttribute('data-choice'))
    return
  }
  const button = target.closest('[data-action]')
  if (!button) return
  const action = button.getAttribute('data-action')
  if (action === 'editor-menu') toggleMenu(inst, 'editor')
  else if (action === 'preview-menu') toggleMenu(inst, 'preview')
  else if (action === 'preview') {
    closeMenus(inst)
    togglePreview(inst)
  } else if (action === 'fullscreen') {
    closeMenus(inst)
    requestFullscreen(inst)
  }
}

function teardown() {
  if (!instance) return
  const inst = instance
  instance = null
  try {
    if (inst.form) inst.form.classList.remove('laurel-plain-split')
    inst.bar.removeEventListener('click', inst.onBarClick)
    inst.doc.removeEventListener('pointerdown', inst.onDocumentPointerDown, true)
    inst.doc.removeEventListener('keydown', inst.onDocumentKeydown)
    clearPendingFullscreen(inst)
    if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
      window.removeEventListener('thetree-monaco:fullscreen-change', inst.onFullscreenChange)
      window.removeEventListener(DEFAULT_EDITOR_CHANGE_EVENT, inst.onEditorSettingChange)
    }
    if (inst.buttonObserver) inst.buttonObserver.disconnect()
    inst.bar.remove()
  } catch {
    /* 이미 정리된 노드 */
  }
}

function createInstance(doc, form, parts) {
  const bar = doc.createElement('div')
  bar.className = 'laurel-modebar'
  bar.setAttribute('role', 'toolbar')
  bar.setAttribute('aria-label', '편집 모드')
  bar.innerHTML = BAR_HTML
  const parent = form.parentNode
  if (!parent) return null
  parent.insertBefore(bar, form)

  const editorMode = currentEditorSetting()
  const editorButton = bar.querySelector('[data-action="editor-menu"]')
  const inst = {
    doc,
    form,
    parts,
    bar,
    menus: {
      editor: bar.querySelector('[data-dropdown="editor"]'),
      preview: bar.querySelector('[data-dropdown="preview"]')
    },
    editorButton,
    editorLabel: editorButton ? editorButton.querySelector('.laurel-modebar-label') : null,
    previewButton: bar.querySelector('[data-action="preview"]'),
    previewArrow: bar.querySelector('[data-action="preview-menu"]'),
    editorMode,
    previewMode: 'preview-auto',
    splitActive: false,
    lastEditorTab: (() => {
      const active = () => {
        if (parts.raw && parts.raw.classList.contains('active')) return 'raw'
        if (parts.editor && parts.editor.classList.contains('active')) return 'editor'
        return null
      }
      return active() || editorTabFor(editorMode)
    })(),
    openMenu: null,
    buttonObserver: null,
    fullscreenPending: false,
    fullscreenRaf: 0,
    fullscreenTimer: 0,
    onBarClick: null,
    onDocumentPointerDown: null,
    onDocumentKeydown: null,
    onFullscreenChange: null,
    onEditorSettingChange: null
  }

  inst.onBarClick = event => handleBarClick(inst, event)
  bar.addEventListener('click', inst.onBarClick)

  inst.onDocumentPointerDown = event => {
    if (!inst.openMenu) return
    if (inst.bar.contains(event.target)) return
    closeMenus(inst)
  }
  doc.addEventListener('pointerdown', inst.onDocumentPointerDown, true)

  inst.onDocumentKeydown = event => {
    if (event.key !== 'Escape' || !inst.openMenu) return
    if (event.isComposing || event.defaultPrevented) return
    if (doc.querySelector('.thetree-monaco.fullscreen')) return
    closeMenus(inst)
  }
  doc.addEventListener('keydown', inst.onDocumentKeydown)

  inst.onFullscreenChange = event => {
    const value = event && event.detail ? event.detail.fullscreen : undefined
    if (typeof value === 'boolean') setFullscreenState(inst, value)
  }
  if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
    window.addEventListener('thetree-monaco:fullscreen-change', inst.onFullscreenChange)
  }

  inst.onEditorSettingChange = event => {
    const detail = event && event.detail ? event.detail : null
    if (!detail || typeof detail.value !== 'string') return
    const value = normalizeDefaultEditor(detail.value)
    if (value === inst.editorMode) return
    inst.editorMode = value
    updateChecks(inst)
    switchTab(inst, editorTabFor(value))
  }
  if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
    window.addEventListener(DEFAULT_EDITOR_CHANGE_EVENT, inst.onEditorSettingChange)
  }

  if (typeof MutationObserver !== 'undefined' && parts.ul) {
    inst.buttonObserver = new MutationObserver(() => updateChecks(inst))
    inst.buttonObserver.observe(parts.ul, { subtree: true, attributes: true, attributeFilter: ['class'] })
  }

  updateChecks(inst)
  setFullscreenState(inst, Boolean(doc.querySelector('.thetree-monaco.fullscreen')))
  return inst
}

export function sync() {
  const doc = getDocument()
  if (!doc) return
  const form = findEditForm(doc)
  const parts = form ? findEngineButtons(form) : null
  if (!form || !parts || !parts.editor || !parts.raw || !parts.preview) {
    teardown()
    return
  }
  if (instance && instance.form === form && instance.bar.isConnected && instance.parts && instance.parts.ul === parts.ul) {
    instance.parts = parts
    updateChecks(instance)
    setFullscreenState(instance, Boolean(doc.querySelector('.thetree-monaco.fullscreen')))
    return
  }
  teardown()
  instance = createInstance(doc, form, parts)
}

export function initEditModeBar(options = {}) {
  if (initialized) return
  const doc = getDocument()
  if (!doc || !doc.body || typeof MutationObserver === 'undefined') return
  initialized = true
  settingBridge = {
    getEditorSetting: options && typeof options.getEditorSetting === 'function' ? options.getEditorSetting : null,
    setEditorSetting: options && typeof options.setEditorSetting === 'function' ? options.setEditorSetting : null
  }
  observer = new MutationObserver(scheduleSync)
  observer.observe(doc.body, { childList: true, subtree: true })
  sync()
}

export function destroyEditModeBar() {
  if (observer) observer.disconnect()
  observer = null
  initialized = false
  settingBridge = null
  teardown()
}
