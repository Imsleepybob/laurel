/* laurel 기본 편집기 설정 공용 모듈
   스킨 설정 모달(components/settingModal.vue), 레이아웃 초기화(layout.vue),
   편집 모드 행(js/editModeBar.js)이 하나의 localConfig 키(laurel.default_editor)와
   같은 값(auto / thetree-monaco / raw)을 공유한다. */

export const SETTINGS_STORAGE_KEY = 'thetree_settings';
export const EDIT_MODE_KEY = 'wiki.default_edit_mode';
export const DEFAULT_EDITOR_KEY = 'laurel.default_editor';

export const DEFAULT_EDITOR_AUTO = 'auto';
export const DEFAULT_EDITOR_MONACO = 'thetree-monaco';
export const DEFAULT_EDITOR_RAW = 'raw';
export const DEFAULT_EDITOR_VALUES = [DEFAULT_EDITOR_AUTO, DEFAULT_EDITOR_MONACO, DEFAULT_EDITOR_RAW];

export const VALID_EDIT_MODES = [DEFAULT_EDITOR_MONACO, DEFAULT_EDITOR_RAW, 'preview'];
export const DEFAULT_EDITOR_CHANGE_EVENT = 'laurel:default-editor-change';

// 예전 모드 행이 쓰던 data-choice="editor" 값을 저장값으로 받아도 편집기로 이어 준다.
const LEGACY_DEFAULT_EDITOR_VALUES = { editor: DEFAULT_EDITOR_MONACO };

export function normalizeDefaultEditor(value) {
    if (Object.prototype.hasOwnProperty.call(LEGACY_DEFAULT_EDITOR_VALUES, value)) return LEGACY_DEFAULT_EDITOR_VALUES[value];
    return DEFAULT_EDITOR_VALUES.includes(value) ? value : DEFAULT_EDITOR_AUTO;
}

export function isIPadDevice(nav) {
    if (!nav) return false;
    const platform = typeof nav.platform === 'string' ? nav.platform : '';
    const maxTouchPoints = typeof nav.maxTouchPoints === 'number' ? nav.maxTouchPoints : 0;
    const userAgent = typeof nav.userAgent === 'string' ? nav.userAgent : '';
    return (platform === 'MacIntel' && maxTouchPoints > 1) || /iPad/.test(userAgent);
}

export function isMobileDevice(nav) {
    if (!nav) return false;
    if (nav.userAgentData && nav.userAgentData.mobile != null) return Boolean(nav.userAgentData.mobile);
    const userAgent = typeof nav.userAgent === 'string' ? nav.userAgent : '';
    return /android|iphone|ipod|ipad|mobile/i.test(userAgent);
}

export function autoEditorTab(nav) {
    return isIPadDevice(nav) || isMobileDevice(nav) ? DEFAULT_EDITOR_RAW : DEFAULT_EDITOR_MONACO;
}

export function resolveEditorTab(value, nav) {
    const editor = normalizeDefaultEditor(value);
    return editor === DEFAULT_EDITOR_AUTO ? autoEditorTab(nav) : editor;
}

export function parseStoredSettings(raw) {
    if (typeof raw !== 'string' || !raw) return {};
    try {
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
        return parsed;
    } catch {
        return {};
    }
}

export function readStoredSettings() {
    if (typeof localStorage === 'undefined') return {};
    try {
        return parseStoredSettings(localStorage.getItem(SETTINGS_STORAGE_KEY));
    } catch {
        return {};
    }
}

export function readDefaultEditorSetting(settings) {
    const source = settings && typeof settings === 'object' ? settings : readStoredSettings();
    return normalizeDefaultEditor(source[DEFAULT_EDITOR_KEY]);
}

export function writeDefaultEditorSetting(value) {
    const normalized = normalizeDefaultEditor(value);
    if (typeof localStorage === 'undefined') return normalized;
    try {
        const settings = readStoredSettings();
        settings[DEFAULT_EDITOR_KEY] = normalized;
        localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {
        /* 저장소를 쓸 수 없는 환경 */
    }
    return normalized;
}

export function resolveDefaultEditMode(settings, isIPad) {
    const source = settings && typeof settings === 'object' ? settings : {};
    const storedMode = source[EDIT_MODE_KEY];
    if (VALID_EDIT_MODES.includes(storedMode)) {
        return { mode: storedMode, injected: false };
    }
    const editor = DEFAULT_EDITOR_VALUES.includes(source[DEFAULT_EDITOR_KEY]) ? source[DEFAULT_EDITOR_KEY] : DEFAULT_EDITOR_AUTO;
    if (editor === DEFAULT_EDITOR_RAW || editor === DEFAULT_EDITOR_MONACO) {
        return { mode: editor, injected: true };
    }
    if (isIPad) {
        return { mode: DEFAULT_EDITOR_RAW, injected: true };
    }
    return { mode: null, injected: false };
}

export function dispatchDefaultEditorChange(value, source) {
    if (typeof window === 'undefined' || typeof window.dispatchEvent !== 'function' || typeof CustomEvent !== 'function') return;
    window.dispatchEvent(new CustomEvent(DEFAULT_EDITOR_CHANGE_EVENT, {
        detail: { value: normalizeDefaultEditor(value), source: source || 'unknown' }
    }));
}

const localConfigGuards = new WeakMap();

function getLocalConfigGuard(store) {
    let guard = localConfigGuards.get(store);
    if (!guard) {
        guard = { injected: null, installed: false };
        localConfigGuards.set(store, guard);
    }
    return guard;
}

// localConfigSetValue는 localConfig 전체를 localStorage에 다시 쓰므로,
// 스킨이 주입한 wiki.default_edit_mode가 저장소로 새지 않게 이 store 인스턴스에서만 감싼다.
export function installLocalConfigGuard(store) {
    if (!store || typeof store !== 'object') return;
    const guard = getLocalConfigGuard(store);
    if (guard.installed) return;
    guard.installed = true;

    store.localConfigSetValue = function(key, value) {
        if (key === EDIT_MODE_KEY) guard.injected = null;
        store.localConfig[key] = value;
        const data = { ...store.localConfig };
        if (guard.injected !== null && data[EDIT_MODE_KEY] === guard.injected) delete data[EDIT_MODE_KEY];
        localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(data));
    };

    store.loadLocalConfig = function() {
        const wasInitialized = store.localConfigInitialized;
        store.localConfig = readStoredSettings();
        store.localConfigInitialized = true;
        if (wasInitialized) applyDefaultEditMode(store, isIPadDevice(typeof navigator !== 'undefined' ? navigator : null));
    };
}

export function applyDefaultEditMode(store, isIPad) {
    const guard = getLocalConfigGuard(store);
    const localConfig = store.localConfig;
    if (!localConfig || typeof localConfig !== 'object') return false;
    const { mode, injected } = resolveDefaultEditMode(readStoredSettings(), isIPad);
    if (!mode) {
        if (guard.injected !== null && localConfig[EDIT_MODE_KEY] === guard.injected) delete localConfig[EDIT_MODE_KEY];
        guard.injected = null;
        return false;
    }
    let changed = false;
    if (localConfig[EDIT_MODE_KEY] !== mode) {
        localConfig[EDIT_MODE_KEY] = mode;
        changed = true;
    }
    guard.injected = injected ? mode : null;
    return changed;
}
