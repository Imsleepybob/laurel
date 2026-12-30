<template>
    <div class="laurel laurel-skin" :class="rootClasses" :style="skinConfig">
        <div id="top"></div>

        <div class="nav-wrapper" :class="{ 'navbar-fixed-top': fixedNavbar }">
            <nav class="navbar navbar-dark">
                <nuxt-link class="navbar-brand" to="/">
                    <template v-if="navbarLogoShow">
                        <i v-if="logoIcon && logoIcon.length" class="navbar-logo-icon" :class="['fa-' + logoIcon[0], 'fa-' + logoIcon[1]]" :style="logoImageStyle"></i>
                        <img v-else-if="navbarLogo" class="navbar-logo-img" :src="navbarLogo" :style="logoImageStyle" alt="logo">
                    </template>
                    <span v-if="navbarBrandTextShow" class="navbar-brand-text">{{ navbarBrandText }}</span>
                </nuxt-link>

                <ul class="nav navbar-nav">
                    <li class="nav-item">
                        <nuxt-link class="nav-link" to="/RecentChanges">
                            <span class="fa-solid fa-pen"></span><span class="hide-title">최근 변경</span>
                        </nuxt-link>
                    </li>
                    <li class="nav-item">
                        <nuxt-link class="nav-link" to="/RecentDiscuss">
                            <span class="fa-solid fa-comments"></span><span class="hide-title">최근 토론</span>
                        </nuxt-link>
                    </li>
                    <li class="nav-item">
                        <dropdown>
                            <template #toggle>
                                <a class="nav-link dropdown-toggle dropdown-toggle-fix" href="#" @click.prevent>
                                    <span class="fa-solid fa-wrench"></span><span class="hide-title">특수 기능</span>
                                    <i class="fa-solid fa-caret-down"></i>
                                </a>
                            </template>
                            <div class="dropdown-menu nav-dropdown-menu" role="menu">
                                <a href="/b/" class="dropdown-item"><i class="fa-solid fa-list"></i> 게시판</a>
                                <div class="dropdown-divider"></div>
                                <nuxt-link to="/Upload" class="dropdown-item"><i class="fa-solid fa-upload"></i> 파일 올리기</nuxt-link>
                                <div class="dropdown-divider"></div>
                                <nuxt-link to="/NeededPages" class="dropdown-item"><i class="fa-solid fa-file-circle-exclamation"></i> 작성이 필요한 문서</nuxt-link>
                                <nuxt-link to="/OrphanedPages" class="dropdown-item"><i class="fa-solid fa-file-circle-xmark"></i> 고립된 문서</nuxt-link>
                                <nuxt-link to="/OrphanedCategories" class="dropdown-item"><i class="fa-solid fa-filter-circle-xmark"></i> 고립된 분류</nuxt-link>
                                <nuxt-link to="/UncategorizedPages" class="dropdown-item"><i class="fa-solid fa-folder-open"></i> 분류가 되지 않은 문서</nuxt-link>
                                <nuxt-link to="/OldPages" class="dropdown-item"><i class="fa-solid fa-file-circle-question"></i> 편집된 지 오래된 문서</nuxt-link>
                                <nuxt-link to="/ShortestPages" class="dropdown-item"><i class="fa-solid fa-magnifying-glass-minus"></i> 내용이 짧은 문서</nuxt-link>
                                <nuxt-link to="/LongestPages" class="dropdown-item"><i class="fa-solid fa-magnifying-glass-plus"></i> 내용이 긴 문서</nuxt-link>
                                <nuxt-link to="/BlockHistory" class="dropdown-item"><i class="fa-solid fa-ban"></i> 차단 내역</nuxt-link>
                                <nuxt-link to="/random" class="dropdown-item"><i class="fa-solid fa-shuffle"></i> RandomPage</nuxt-link>
                                <nuxt-link to="/License" class="dropdown-item"><i class="fa-solid fa-copyright"></i> 라이선스</nuxt-link>
                            </div>
                        </dropdown>
                    </li>
                    <li class="nav-item" v-if="customMenus.length">
                        <dropdown>
                            <template #toggle>
                                <a class="nav-link dropdown-toggle dropdown-toggle-fix" href="#" @click.prevent>
                                    <span class="fa-solid fa-hammer"></span><span class="hide-title">관리 기능</span>
                                    <i class="fa-solid fa-caret-down"></i>
                                </a>
                            </template>
                            <div class="dropdown-menu dropdown-menu-right nav-dropdown-menu" role="menu">
                                <nuxt-link v-for="menu in customMenus" :key="menu.to" :to="menu.to" class="dropdown-item">
                                    <i :class="menu.icon"></i> {{ menu.title }}
                                </nuxt-link>
                            </div>
                        </dropdown>
                    </li>
                </ul>

                <div class="navbar-login">
                    <dropdown class="login-menu">
                        <template #toggle>
                            <a id="login-menu" class="dropdown-toggle" type="button">
                                <img v-if="gravatarUrl" class="profile-img" :src="gravatarUrl" alt="profile">
                                <span v-else class="fa-solid fa-user-large"></span>
                            </a>
                        </template>
                        <div class="dropdown-menu dropdown-menu-right login-dropdown-menu">
                            <div class="login-dropdown-name">
                                <div class="login-dropdown-name2">{{ accountLabel }}</div>
                                <div class="login-dropdown-name1">{{ accountName }}</div>
                            </div>
                            <div class="dropdown-divider"></div>
                            <button class="dropdown-item" type="button" @click.prevent="openSettingModal">
                                <i class="fa-solid fa-gear"></i><span>설정</span>
                            </button>
                            <button v-if="isDarkMode" class="dropdown-item" type="button" @click.prevent="setTheme('light')">
                                <i class="fa-solid fa-sun"></i><span>밝은 화면으로</span>
                            </button>
                            <button v-else class="dropdown-item" type="button" @click.prevent="setTheme('dark')">
                                <i class="fa-solid fa-moon"></i><span>어두운 화면으로</span>
                            </button>
                            <template v-if="isLoggedIn">
                                <div class="dropdown-divider"></div>
                                <button class="dropdown-item" @click="$router.push('/member/mypage')"><i class="fa-solid fa-circle-user"></i> 내 정보</button>
                                <button class="dropdown-item" @click="$router.push(doc_action_link(user_doc(accountName), 'w'))"><i class="fa-solid fa-file-lines"></i> 내 사용자 문서</button>
                                <button class="dropdown-item" @click="$router.push('/member/starred_documents')"><i class="fa-solid fa-star"></i> 내 문서함</button>
                            </template>
                            <template v-if="accountUuid">
                                <div class="dropdown-divider"></div>
                                <button class="dropdown-item" @click="$router.push(accountContributionDocumentLink)"><i class="fa-solid fa-rectangle-list"></i> 내 기여 목록</button>
                            </template>
                            <template v-if="isLoggedIn">
                                <div class="dropdown-divider"></div>
                                <template v-if="secondaryAccounts.length">
                                    <div v-for="(account, index) in secondaryAccounts" :key="account.uuid || account.name || index" class="dropdown-item account-switch-item">
                                        <nuxt-link :to="switchAccountRoute(account)" class="account-switch-link">
                                            <img v-if="account.avatar" class="account-switch-avatar" :src="account.avatar" :alt="account.name || 'account'">
                                            <span v-else class="account-switch-avatar account-switch-avatar--fallback">{{ (account.name || '?').charAt(0).toUpperCase() }}</span>
                                            <span class="account-switch-name">{{ account.name }}</span>
                                        </nuxt-link>
                                        <button type="button" class="account-switch-logout" @click.stop.prevent="logoutOtherAccount(account.uuid)">
                                            <i class="fa-solid fa-xmark"></i>
                                        </button>
                                    </div>
                                </template>
                                <button class="dropdown-item" @click="$router.push('/member/login')"><i class="fa-solid fa-user-plus"></i> 계정 추가</button>
                                <div class="dropdown-divider"></div>
                                <button class="dropdown-item" @click="$router.push('/member/logout')"><i class="fa-solid fa-arrow-right-from-bracket"></i> 로그아웃</button>
                            </template>
                            <template v-else>
                                <div class="dropdown-divider"></div>
                                <button class="dropdown-item" @click="$router.push('/member/login')"><i class="fa-solid fa-arrow-right-to-bracket"></i> 로그인</button>
                                <button class="dropdown-item" @click="$router.push('/member/signup')"><i class="fa-solid fa-user-plus"></i> 회원가입</button>
                            </template>
                        </div>
                    </dropdown>
                </div>

                <div class="navbar-alarm">
                    <nuxt-link class="navbar-alarm-item" :class="{ 'navbar-alarm-item--unread': alarmCount !== '0' }" to="/member/notifications">
                        <i class="fa-solid fa-bell"></i>
                    </nuxt-link>
                </div>

                <search-form />
            </nav>
        </div>

        <div class="menu-buttons">
            <a class="scroll-menu" href="#sidebar"><i class="fa-solid fa-bars"></i></a>
        </div>

        <div class="scroll-buttons">
            <ul v-if="hasToc" class="scroll-group scroll-group-toc">
                <li><a class="scroll-toc" href="#toc" id="scroll-button-toc" data-tooltip="목차" aria-label="목차"><i class="fa-solid fa-list-ul" aria-hidden="true"></i></a></li>
            </ul>
            <ul class="scroll-group scroll-group-scroll">
                <li><a class="scroll-button" href="#top" id="scroll-button-left" data-tooltip="맨 위로" aria-label="맨 위로"><i class="fa-solid fa-arrow-up" aria-hidden="true"></i></a></li>
                <li><a class="scroll-bottom" href="#bottom" id="scroll-button-right" data-tooltip="맨 아래로" aria-label="맨 아래로"><i class="fa-solid fa-arrow-down" aria-hidden="true"></i></a></li>
            </ul>
        </div>

        <div class="content-wrapper">
            <div class="container-fluid laurel-content">

                <div v-if="siteNotice" class="laurel-top-notice-bg">
                    <div class="laurel-top-notice" v-html="siteNotice"></div>
                </div>

                <div class="laurel-content-header">
                    <div class="title">
                        <h1 id="main_title">
                            <nuxt-link v-if="pageDocument && !missingView" class="main_title_a" :to="doc_action_link(pageDocument, 'w')">
                                <template v-if="pageTitleNamespace">
                                    <span class="page-title_namespace">{{ pageTitleNamespace }}</span><span class="page-title_text">{{ pageTitleText }}</span>
                                </template>
                                <template v-else>
                                    {{ pageTitle }}
                                </template>
                            </nuxt-link>
                            <span v-else class="main_title_a">
                                <template v-if="pageTitleNamespace">
                                    <span class="page-title_namespace">{{ pageTitleNamespace }}</span><span class="page-title_text">{{ pageTitleText }}</span>
                                </template>
                                <template v-else>
                                    {{ pageTitle }}
                                </template>
                            </span>
                            <sub v-if="PageRevision && !missingView"> r{{ PageRevision }}</sub>
                        </h1>
                        <div v-if="pageDate && !missingView" class="last-edit">최근 수정 시각: {{ pageDate }}</div>
                    </div>

                    <content-tool v-if="!missingView" @onClickEditBtn="showEditMessage" />
                </div>

                <div class="laurel-content-main wiki-article">
                    <alert v-if="!missingView && isShowACLMessage && pageAclMessage" error closable @close="isShowACLMessage = false">
                        <span v-html="pageAclMessage"></span>
                    </alert>
                    <nuxt v-if="!missingView" />
                    <div v-if="missingView" class="laurel-missing-view">
                        <div class="laurel-missing-view-title">페이지를 표시하지 못했습니다</div>
                        <div class="laurel-missing-view-text">사이트가 새 버전으로 바뀌는 중일 수 있습니다. 새로고침한 뒤 다시 시도해 주세요.</div>
                        <button type="button" class="laurel-missing-view-button" @click="reloadPage">새로고침</button>
                    </div>
                    <div v-if="pageViewName === 'license'">
                        <h2>Laurel Skin License</h2>
                        <pre>{{ License }}</pre>
                    </div>
                </div>
            </div>

            <div class="laurel-sidebar" id="sidebar">
                <featured-card v-if="featuredDocuments.length > 0" :title="featuredTitle" :documents="featuredDocuments" />

                <div class="sidebar-1" v-if="sidebarDocument.length > 0">
                    <nuxt-link class="sidebar-1-title" to="/RecentChanges"><i class="fa-solid fa-pen"></i> 최근 변경 <i class="sidebar-angle fa-solid fa-angle-right"></i></nuxt-link>
                    <recent-card :limit="10" :documents="sidebarDocument" />
                </div>

                <div class="sidebar-2" v-if="recentDiscuss.length > 0">
                    <nuxt-link class="sidebar-2-title" to="/RecentDiscuss"><i class="fa-solid fa-comments"></i> 최근 토론 <i class="sidebar-angle fa-solid fa-angle-right"></i></nuxt-link>
                    <ul class="sidebar-2-list">
                        <li v-for="item in recentDiscuss" :key="item.key">
                            <nuxt-link class="recent-item" :to="item.to">
                                <span class="recent-title">{{ item.title }}</span>
                                <span class="recent-time">{{ item.time }}</span>
                            </nuxt-link>
                        </li>
                    </ul>
                </div>

                <div class="sidebar-ad" id="sidebar-ad" v-html="sidebarAdHtml"></div>

                <div class="sidebar-5" v-html="sidebarFooterHtml"></div>
            </div>
        </div>

        <div class="laurel-footer" id="bottom">
            <p class="footer-p" v-html="footerTailHtml"></p>
            <p class="footer-p" v-html="footerText"></p>
            <div v-if="!missingView && pageCopyrightText" class="wiki-copyright" v-html="pageCopyrightText"></div>
            <div class="footer-p" id="powered">
                Engine: <a href="https://github.com/wjdgustn/thetree" target="_blank" rel="noopener noreferrer">the tree</a> | Skin: <a href="https://github.com/Imsleepybob/laurel" target="_blank" rel="noopener noreferrer">laurel</a>
            </div>
        </div>
    </div>
</template>

<style>
@import "./css/bootstrap.min.css";
@import url("https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.6.0/css/all.min.css");
@import "./css/default.css";
@import "./css/default_mobile.css";
@import "./css/style.css";
@import "./css/tool.css";
@import "./css/icons.css";
@import "./css/dark.css";

.laurel-skin {
    font-family: var(--laurel-font) !important;
}

.vfm, .vfm__container, .vfm__overlay {
    z-index: 9999 !important;
}

.laurel-missing-view {
    padding: 56px 16px;
    text-align: center;
}

.laurel-missing-view-title {
    margin-bottom: 10px;
    font-size: 22px;
    font-weight: 600;
    color: var(--text-color);
}

.laurel-missing-view-text {
    margin-bottom: 22px;
    font-size: 15px;
    color: var(--text-color-2);
}

.laurel-missing-view-button {
    padding: 10px 24px;
    border: 0;
    border-radius: 4px;
    background: var(--main-color);
    color: #fff;
    font-size: 15px;
    font-weight: 500;
    cursor: pointer;
}

.laurel-missing-view-button:hover {
    filter: brightness(0.92);
}
</style>

<script>
import Common from '~/mixins/common';
import Alert from '~/components/alert';
import Dropdown from './components/dropdown';
import SearchForm from './layouts/searchForm';
import RecentCard from './layouts/recentCard';
import FeaturedCard from './layouts/featuredCard';
import ContentTool from './layouts/contentTool';
import SettingModal from './components/settingModal';
import License from './LICENSE?raw';
import { initEditModeBar } from './js/editModeBar';
import {
    DEFAULT_EDITOR_KEY,
    applyDefaultEditMode,
    dispatchDefaultEditorChange,
    installLocalConfigGuard,
    isIPadDevice,
    normalizeDefaultEditor,
    parseStoredSettings,
    readStoredSettings,
    resolveDefaultEditMode
} from './js/editorSetting';

export {
    applyDefaultEditMode,
    installLocalConfigGuard,
    isIPadDevice,
    parseStoredSettings,
    readStoredSettings,
    resolveDefaultEditMode
};

const FONT_CONFIG = {
    auto: {
        stack: '"Pretendard JP", Pretendard, -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Noto Sans KR", "Noto Sans CJK KR", "NanumBarunGothic", Roboto, "Segoe UI", "Malgun Gothic", "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", sans-serif',
        href: 'https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard-jp.min.css'
    },
    pretendard: {
        stack: 'Pretendard, -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Noto Sans KR", "Noto Sans CJK KR", "NanumBarunGothic", Roboto, "Segoe UI", "Malgun Gothic", "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", sans-serif',
        href: 'https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css'
    },
    'noto-sans-kr': {
        stack: '"Noto Sans KR", -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "NanumBarunGothic", Roboto, "Malgun Gothic", sans-serif',
        href: 'https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;700&display=swap'
    },
    'nanum-gothic': {
        stack: '"Nanum Gothic", -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif',
        href: 'https://fonts.googleapis.com/css2?family=Nanum+Gothic:wght@400;700;800&display=swap'
    },
    'nanum-barun-gothic': {
        stack: '"Nanum Barun Gothic", "NanumBarunGothic", -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif',
        href: 'https://cdn.jsdelivr.net/npm/typeface-nanum-barun-gothic@1.0.0/nanumbarungothic.css'
    },
    'nanum-myeongjo': {
        stack: '"Nanum Myeongjo", "NanumMyeongjo", Batang, serif',
        href: 'https://fonts.googleapis.com/css2?family=Nanum+Myeongjo:wght@400;700;800&display=swap'
    },
    'malgun-gothic': {
        stack: '"Malgun Gothic", "맑은 고딕", -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", sans-serif',
        href: ''
    },
    browser: {
        stack: 'sans-serif',
        href: ''
    }
};

const PRELOAD_RELOAD_KEY = 'laurel_preload_reloads';
const PRELOAD_RELOAD_WINDOW = 5 * 60 * 1000;
const PRELOAD_RELOAD_LIMIT = 2;
const SIDEBAR_REFRESH_INTERVAL = 60 * 1000;
const SIDEBAR_STALE_RETRY_DELAY = 5500;

function readPreloadReloads() {
    try {
        const list = JSON.parse(sessionStorage.getItem(PRELOAD_RELOAD_KEY) || '[]');
        return Array.isArray(list) ? list.filter(item => typeof item === 'number') : [];
    } catch {
        return [];
    }
}

function isEditingRoute(pathname) {
    return /^\/edit(\/|$)/.test(pathname)
        || /^\/new_edit_request(\/|$)/.test(pathname)
        || /^\/edit_request\/[^/]+\/edit$/.test(pathname);
}

function hasUnsavedInput() {
    if (typeof document === 'undefined') return false;
    if (isEditingRoute(window.location.pathname || '')) return true;
    const fields = document.querySelectorAll('textarea, [contenteditable="true"], input[type="text"], input[type="search"], input[type="email"], input[type="password"], input[type="url"], input[type="tel"], input[type="number"], input:not([type])');
    for (const el of fields) {
        if (el.disabled || el.readOnly) continue;
        const value = 'value' in el ? el.value : el.textContent;
        if (typeof value === 'string' && value.trim().length > 0) return true;
    }
    return false;
}

function showPreloadNotice() {
    if (document.getElementById('laurel-preload-notice')) return;
    const box = document.createElement('div');
    box.id = 'laurel-preload-notice';
    box.setAttribute('role', 'alert');
    box.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:10000;max-width:calc(100vw - 32px);width:max-content;padding:14px 18px;border-radius:6px;background:#2b2b2b;color:#fff;font-size:14px;line-height:1.5;box-shadow:0 4px 16px rgba(0,0,0,0.3);display:flex;align-items:center;gap:12px;';
    const text = document.createElement('span');
    text.textContent = '새 버전을 불러오지 못했습니다. 저장한 내용이 있다면 저장한 뒤 새로고침해 주세요.';
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = '새로고침';
    button.style.cssText = 'flex-shrink:0;padding:6px 12px;border:0;border-radius:4px;background:#0275d8;color:#fff;font-size:14px;cursor:pointer;';
    button.addEventListener('click', () => window.location.reload());
    box.appendChild(text);
    box.appendChild(button);
    const attach = () => {
        if (document.body && !document.getElementById('laurel-preload-notice')) document.body.appendChild(box);
    };
    if (document.body) attach();
    else document.addEventListener('DOMContentLoaded', attach, { once: true });
}

if (typeof window !== 'undefined' && !window.__laurelPreloadErrorHandler) {
    window.__laurelPreloadErrorHandler = true;
    window.addEventListener('vite:preloadError', event => {
        const now = Date.now();
        const reloads = readPreloadReloads().filter(time => now - time < PRELOAD_RELOAD_WINDOW);
        if (reloads.length >= PRELOAD_RELOAD_LIMIT || hasUnsavedInput()) {
            try { sessionStorage.setItem(PRELOAD_RELOAD_KEY, JSON.stringify(reloads)); } catch {}
            showPreloadNotice();
            return;
        }
        reloads.push(now);
        try { sessionStorage.setItem(PRELOAD_RELOAD_KEY, JSON.stringify(reloads)); } catch {}
        event.preventDefault();
        window.location.reload();
    });
}

export default {
    mixins: [Common],
    components: {
        Alert,
        Dropdown,
        SearchForm,
        RecentCard,
        FeaturedCard,
        ContentTool
    },
    data() {
        return {
            isShowACLMessage: false,
            recentDiscuss: [],
            sidebarDocument: [],
            sidebarDiscuss: [],
            License,
            hasToc: false,
            tocObserver: null,
            defaultEditorApplied: false,
            sidebarLoadedAt: 0,
            sidebarTimer: null,
            sidebarRequestSeq: 0,
            sidebarStaleRetried: false
        };
    },
    head() {
        return {
            htmlAttrs: {
                class: this.isDarkMode ? 'theseed-dark-mode' : ''
            },
            meta: [
                {
                    name: 'theme-color',
                    content: this.isDarkMode ? this.darkBrandColor : this.brandColor
                },
                {
                    name: 'mobile-web-app-capable',
                    content: 'yes'
                },
                {
                    name: 'apple-mobile-web-app-capable',
                    content: 'yes'
                },
                {
                    name: 'apple-mobile-web-app-status-bar-style',
                    content: this.isDarkMode ? 'black-translucent' : 'default'
                },
                {
                    name: 'apple-mobile-web-app-title',
                    content: this.navbarBrandText
                }
            ],
            link: [
                ...(this.fontConfig.href ? [{
                    hid: 'laurel-webfont',
                    id: 'laurel-webfont',
                    rel: 'stylesheet',
                    href: this.fontConfig.href
                }] : []),
                {
                    rel: 'manifest',
                    href: '/manifest.webmanifest'
                },
                {
                    rel: 'icon',
                    type: 'image/svg+xml',
                    href: '/favicon.svg'
                },
                {
                    rel: 'icon',
                    type: 'image/x-icon',
                    href: '/favicon.ico'
                },
                {
                    rel: 'apple-touch-icon',
                    sizes: '180x180',
                    href: '/apple-touch-icon.png'
                }
            ]
        };
    },
    computed: {
        isDarkMode() {
            return this.$store.state.currentTheme === 'dark';
        },
        rootClasses() {
            return {
                'theseed-dark-mode': this.isDarkMode
            };
        },
        fixedNavbar() {
            return this.$store.state.localConfig?.['laurel.fixed_navbar'] === true;
        },
        navbarBrandText() {
            return this.$store.state.config?.['skin.laurel.navbar_logo_text'] || this.$store.state.config?.['wiki.site_name'] || 'laurel';
        },
        navbarLogo() {
            return this.$store.state.config?.['skin.laurel.navbar_logo'] || '';
        },
        navbarLogoShow() {
            return this.$store.state.config?.['skin.laurel.navbar_logo_show'] !== false;
        },
        navbarBrandTextShow() {
            return this.$store.state.config?.['skin.laurel.navbar_logo_text_show'] !== false;
        },
        logoImageStyle() {
            return this.$store.state.config?.['skin.laurel.logo_image_style'] || '';
        },
        logoIcon() {
            const icon = this.$store.state.config?.['skin.laurel.logo_icon'];
            return Array.isArray(icon) && icon.length >= 2 ? icon : null;
        },
        brandColor() {
            return this.$store.state.config?.['skin.laurel.brand_color'] || '#FF8309';
        },
        subColor() {
            return this.$store.state.config?.['skin.laurel.sub_color'] || '#FF8309';
        },
        darkBrandColor() {
            return this.$store.state.config?.['skin.laurel.dark_brand_color'] || '#2d2f34';
        },
        darkSubColor() {
            return this.$store.state.config?.['skin.laurel.dark_sub_color'] || '#383b40';
        },
        navbarLogoPadding() {
            return this.$store.state.config?.['skin.laurel.navbar_logo_padding'] || '0';
        },
        navbarLogoWidth() {
            return this.$store.state.config?.['skin.laurel.navbar_logo_width'] || 'auto';
        },
        gravatarUrl() {
            return this.$store.state.session?.gravatar_url || '';
        },
        isLoggedIn() {
            return this.$store.state.session?.account?.type === 1;
        },
        accountName() {
            return this.$store.state.session?.account?.name || 'IP User';
        },
        accountLabel() {
            if (!this.$store.state.session?.account) return 'IP User';
            return this.$store.state.session.account.type === 1 ? 'Member' : 'IP User';
        },
        alarmCount() {
            return String(this.$store.state.session?.notifications?.length || 0);
        },
        accountUuid() {
            return this.$store.state.session?.account?.uuid || '';
        },
        accountContributionDocumentLink() {
            return this.accountUuid ? this.contribution_link(this.accountUuid) : '/member/mypage';
        },
        accountContributionDiscussLink() {
            return this.accountUuid ? this.contribution_link_discuss(this.accountUuid) : '/member/mypage';
        },
        accountContributionEditRequestLink() {
            return this.accountUuid ? this.contribution_link_edit_request(this.accountUuid) : '/member/mypage';
        },
        accountContributionAcceptedEditRequestLink() {
            return this.accountUuid ? this.contribution_link_accepted_edit_request(this.accountUuid) : '/member/mypage';
        },
        customMenus() {
            const icons = [
                'fa-solid fa-user-check',
                'fa-solid fa-user-gear',
                'fa-solid fa-user-shield',
                'fa-solid fa-user-plus',
                'fa-solid fa-clock-rotate-left',
                'fa-solid fa-user-tag',
                'fa-solid fa-gear',
                'fa-solid fa-code'
            ];
            return this.$store.state.session?.menus?.map((menu, index) => ({
                title: menu.t,
                to: menu.l,
                icon: icons[index] || 'fa-solid fa-hammer'
            })) || [];
        },
        siteNotice() {
            return this.$store.state.config?.['skin.laurel.sitenotice'] || this.$store.state.config?.['wiki.sitenotice'] || '';
        },
        sidebarFooterHtml() {
            return this.$store.state.config?.['wiki.sidebar_html'] || '';
        },
        sidebarAdHtml() {
            return this.$store.state.config?.['skin.laurel.sidebar_ad'] || '';
        },
        featuredTitle() {
            return this.$store.state.config?.['skin.laurel.featured_title'] || '대표 문서';
        },
        featuredDocuments() {
            const raw = this.$store.state.config?.['skin.laurel.featured_documents'];
            let list = [];
            if (Array.isArray(raw)) {
                list = raw;
            } else if (typeof raw === 'string') {
                const text = raw.trim();
                if (text.startsWith('[')) {
                    try {
                        const parsed = JSON.parse(text);
                        list = Array.isArray(parsed) ? parsed : [];
                    } catch {
                        list = [];
                    }
                } else {
                    list = text.split(/[\n,]+/);
                }
            }
            return list
                .map((item) => {
                    if (typeof item === 'string') return item.trim();
                    if (item && typeof item === 'object') return String(item.document || item.title || item.name || '').trim();
                    return '';
                })
                .filter((title) => title.length > 0);
        },
        footerText() {
            return this.$store.state.config?.['wiki.footer_text'] || '';
        },
        footerTailHtml() {
            return this.$store.state.config?.['skin.laurel.footer_html'] || '';
        },
        pageData() {
            return this.$store.state.page?.data || {};
        },
        pageDocument() {
            return this.pageData.document || null;
        },
        pageTitle() {
            return this.$store.state.page?.title || this.pageDocument?.title || 'laurel';
        },
        pageTitleParts() {
            const title = this.pageTitle;
            const doc = this.pageDocument;
            const namespace = doc && typeof doc.namespace === 'string' ? doc.namespace : '';
            if (doc && namespace && doc.forceShowNamespace !== false) {
                const prefix = `${namespace}:`;
                if (title.startsWith(prefix)) {
                    return {
                        namespace: prefix,
                        text: title.substring(prefix.length)
                    };
                }
                if (typeof doc.title === 'string' && doc.title) {
                    return {
                        namespace: prefix,
                        text: doc.title
                    };
                }
            }
            return {
                namespace: '',
                text: title
            };
        },
        pageTitleNamespace() {
            return this.pageTitleParts.namespace;
        },
        pageTitleText() {
            return this.pageTitleParts.text;
        },
        pageViewName() {
            return this.$store.state.page?.viewName || '';
        },
        PageRevision() {
            return this.pageData.rev || '';
        },
        pageDate() {
            return this.formatRelativeTime(this.pageData.date, true) || '';
        },
        missingView() {
            const html = this.$store.state.page?.contentHtml;
            return typeof html === 'string' && html.trim().startsWith('missing view');
        },
        pageViews() {
            if (typeof this.pageData.views === 'number') return this.pageData.views;
            if (typeof this.pageData.view_count === 'number') return this.pageData.view_count;
            return null;
        },
        pageAclMessage() {
            return this.pageData.edit_acl_message || '';
        },
        pageCopyrightText() {
            const pageData = this.$store.state.page && this.$store.state.page.data;
            return pageData && typeof pageData.copyright_text === 'string' && pageData.copyright_text.trim()
                ? pageData.copyright_text
                : '';
        },
        secondaryAccounts() {
            const session = this.$store.state.session || {};
            const currentUuid = session.account && session.account.uuid;
            return (Array.isArray(session.otherAccounts) ? session.otherAccounts : [])
                .filter(account => account && account.uuid && account.uuid !== currentUuid)
                .map(account => ({
                    uuid: account.uuid,
                    name: account.name || account.uuid,
                    avatar: account.gravatar_url || ''
                }));
        },
        fontSetting() {
            const value = this.$store.state.localConfig?.['laurel.font'] || 'auto';
            return Object.prototype.hasOwnProperty.call(FONT_CONFIG, value) ? value : 'auto';
        },
        defaultEditorSetting() {
            return this.$store.state.localConfig?.[DEFAULT_EDITOR_KEY];
        },
        fontConfig() {
            return FONT_CONFIG[this.fontSetting];
        },
        skinConfig() {
            const fontFamily = this.fontConfig.stack;

            const lightVars = {
                '--laurel-font': fontFamily,
                '--main-color': this.brandColor,
                '--laurel-brand-color': this.brandColor,
                '--nav-bg-color': this.$store.state.config?.['skin.laurel.nav_bg_color'] || this.brandColor,
                '--menu-button-color': this.brandColor,
                '--sub-color': this.subColor,
                '--light-sub-color': this.brandColor,
                '--border-color': '#e1e8ed',
                '--sub-border-color': '#ccc',
                '--body-color': '#f3f3f3',
                '--text-color': '#212529',
                '--text-color-1': '#000',
                '--text-color-2': '#666',
                '--a-color': '#0275d8',
                '--nav-color': '#fff',
                '--bg-color-0': 'white',
                '--bg-color-1': '#fbfbfb',
                '--bg-color-2': '#f7f7f7',
                '--bg-color-3': '#f0f0f0',
                '--button-bg-color': '#fff',
                '--topic-color': '#bbeabb',
                '--link-color': '#090',
                '--light-text-secondary-color': 'var(--text-color-2)',
                '--dark-text-secondary-color': 'var(--text-color-2)',
                '--article-background-color': 'var(--bg-color-0)',
                '--light-article-background-color': 'var(--bg-color-0)',
                '--dark-article-background-color': 'var(--bg-color-0)',
                '--brand-bright-color-1': 'var(--main-color)',
                '--brand-bright-color-2': 'var(--laurel-ns-bg-color)',
                '--brand-color-1': 'var(--main-color)',
                '--brand-color-2': 'var(--sub-color)',
                '--light-text-color': 'var(--text-color)',
                '--dark-text-color': 'var(--text-color)',
                '--laurel-ns-bg-color': this.$store.state.config?.['skin.laurel.ns_bg_color'] || '#ffead5',
                '--laurel-ns-text-color': this.$store.state.config?.['skin.laurel.ns_text_color'] || 'inherit',
                '--laurel-ns-size': this.$store.state.config?.['skin.laurel.ns_size'] || '8px',
                '--navbar-logo-size': this.$store.state.config?.['skin.laurel.navbar_logo_size'] || 'auto',
                '--navbar-logo-padding': this.navbarLogoPadding,
                '--navbar-logo-width': this.navbarLogoWidth
            };

            const darkVars = {
                '--laurel-font': fontFamily,
                '--main-color': this.darkBrandColor,
                '--laurel-brand-color': this.darkBrandColor,
                '--nav-bg-color': this.darkBrandColor,
                '--menu-button-color': '#777',
                '--sub-color': this.darkSubColor,
                '--light-sub-color': '#4d5158',
                '--border-color': '#555',
                '--sub-border-color': '#444',
                '--body-color': '#000',
                '--text-color': '#E0E0E0',
                '--text-color-1': '#ddd',
                '--text-color-2': '#bbb',
                '--a-color': '#ec9f19',
                '--nav-color': '#fff',
                '--bg-color-0': '#1c1d1f',
                '--bg-color-1': '#111',
                '--bg-color-2': '#272727',
                '--bg-color-3': '#393939',
                '--button-bg-color': '#000',
                '--topic-color': '#325a56',
                '--link-color': '#0b0',
                '--light-text-secondary-color': 'var(--text-color-2)',
                '--dark-text-secondary-color': 'var(--text-color-2)',
                '--article-background-color': 'var(--bg-color-0)',
                '--light-article-background-color': 'var(--bg-color-0)',
                '--dark-article-background-color': 'var(--bg-color-0)',
                '--brand-bright-color-1': 'var(--main-color)',
                '--brand-bright-color-2': 'var(--laurel-ns-bg-color)',
                '--brand-color-1': 'var(--main-color)',
                '--brand-color-2': 'var(--sub-color)',
                '--light-text-color': 'var(--text-color)',
                '--dark-text-color': 'var(--text-color)',
                '--laurel-ns-bg-color': this.$store.state.config?.['skin.laurel.dark.ns_bg_color'] || '#383b40',
                '--laurel-ns-text-color': this.$store.state.config?.['skin.laurel.dark.ns_text_color'] || 'inherit',
                '--laurel-ns-size': this.$store.state.config?.['skin.laurel.ns_size'] || '8px',
                '--navbar-logo-size': this.$store.state.config?.['skin.laurel.navbar_logo_size'] || 'auto',
                '--navbar-logo-padding': this.navbarLogoPadding,
                '--navbar-logo-width': this.navbarLogoWidth
            };

            return this.isDarkMode ? darkVars : lightVars;
        }
    },
    watch: {
        brandColor() {
            this.syncRootBrandColor();
        },
        darkBrandColor() {
            this.syncRootBrandColor();
        },
        isDarkMode() {
            this.syncRootBrandColor();
        },
        $route(to, from) {
            this.isShowACLMessage = false;
            this.$nextTick(() => {
                setTimeout(() => {
                    this.checkToc();
                }, 100);
            });
            if (to.path !== from.path) this.refreshSidebar();
        },
        '$store.state.page.data': {
            handler() {
                this.$nextTick(() => {
                    setTimeout(() => {
                        this.checkToc();
                    }, 100);
                });
            },
            deep: true
        },
        fontSetting() {
            this.loadWebFont();
        },
        '$store.state.localConfigInitialized'(initialized) {
            if (!initialized || this.defaultEditorApplied) return;
            this.defaultEditorApplied = true;
            this.applyDefaultEditor();
            this.notifyDefaultEditorChange();
        },
        defaultEditorSetting() {
            if (!this.defaultEditorApplied) return;
            this.applyDefaultEditor();
            this.notifyDefaultEditorChange();
        }
    },
    beforeMount() {
        if (typeof window === 'undefined') return;
        installLocalConfigGuard(this.$store.state);
        this.applyDefaultEditor();
        if (this.$store.state.localConfigInitialized) this.defaultEditorApplied = true;
    },
    mounted() {
        this.syncRootBrandColor();
        this.loadWebFont();
        this.loadSidebarData();
        initEditModeBar({
            getEditorSetting: () => normalizeDefaultEditor(this.$store.state.localConfig?.[DEFAULT_EDITOR_KEY]),
            setEditorSetting: value => this.$store.commit('localConfigSetValue', { key: DEFAULT_EDITOR_KEY, value })
        });
        this.checkToc();
        this.tocObserver = new MutationObserver(() => {
            this.checkToc();
        });
        this.tocObserver.observe(document.body, { childList: true, subtree: true });
        if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
            navigator.serviceWorker.register('/sw.js').catch(() => {});
        }
    },
    beforeUnmount() {
        if (this.tocObserver) {
            this.tocObserver.disconnect();
        }
        if (this.sidebarTimer) {
            clearTimeout(this.sidebarTimer);
            this.sidebarTimer = null;
        }
    },
    methods: {
        syncRootBrandColor() {
            if (typeof document === 'undefined') return;
            document.documentElement.style.setProperty('--laurel-brand-color', this.isDarkMode ? this.darkBrandColor : this.brandColor);
        },
        applyDefaultEditor() {
            return applyDefaultEditMode(this.$store.state, isIPadDevice(typeof navigator !== 'undefined' ? navigator : null));
        },
        notifyDefaultEditorChange() {
            dispatchDefaultEditorChange(normalizeDefaultEditor(this.defaultEditorSetting), 'layout');
        },
        loadWebFont() {
            if (typeof document === 'undefined') return;
            const href = this.fontConfig.href;
            let link = document.getElementById('laurel-webfont') || document.querySelector('link[data-hid="laurel-webfont"]');
            if (!href) {
                if (link) link.remove();
                return;
            }
            if (!link) {
                link = document.createElement('link');
                link.id = 'laurel-webfont';
                link.rel = 'stylesheet';
                document.head.appendChild(link);
            }
            if (link.getAttribute('href') !== href) {
                link.setAttribute('href', href);
            }
        },
        checkToc() {
            this.hasToc = !!document.getElementById('toc') || !!document.querySelector('.wiki-macro-toc');
        },
        openSettingModal() {
            this.$vfm.show({ component: SettingModal });
        },
        formatRelativeTime(ts, isAbsolute = false) {
            if (!ts) return '';
            
            const now = Math.floor(Date.now() / 1000);
            const diff = now - ts;
            const date = new Date(ts * 1000);

            const Y = date.getFullYear();
            const M = String(date.getMonth() + 1).padStart(2, '0');
            const D = String(date.getDate()).padStart(2, '0');
            const hh = String(date.getHours()).padStart(2, '0');
            const mm = String(date.getMinutes()).padStart(2, '0');
            const ss = String(date.getSeconds()).padStart(2, '0');
            
            const absolute = `${Y}-${M}-${D} ${hh}:${mm}:${ss}`;

            if (isAbsolute) {
                let relative = '';
                if (diff < 10) relative = '방금 전';
                else if (diff < 60) relative = `${diff}초 전`;
                else if (diff < 3600) relative = `${Math.floor(diff / 60)}분 전`;
                else if (diff < 86400) relative = `${Math.floor(diff / 3600)}시간 전`;
                else if (diff < 2678400) {
                    const day = Math.floor(diff / 86400);
                    relative = day === 1 ? '어제' : `${day}일 전`;
                } else {
                    const months = Math.floor(diff / 2592000);
                    const years = Math.floor(diff / 31536000);
                    if (years > 0) relative = `${years}년 전`;
                    else if (months > 0) relative = `${months}개월 전`;
                    else relative = `${Math.floor(diff / 86400)}일 전`;
                }
                return `${absolute} (${relative})`;
            }

            if (diff < 10) return '방금 전';
            if (diff < 60) return `${diff}초 전`;
            
            const min = Math.floor(diff / 60);
            if (min < 60) return `${min}분 전`;
            
            const hour = Math.floor(min / 60);
            if (hour < 24) return `${hour}시간 전`;
            
            const day = Math.floor(hour / 24);
            if (day === 1) return '어제';
            if (day < 31) return `${day}일 전`;
            
            return `${Y}-${M}-${D}`;
        },
        setTheme(theme) {
            this.$store.commit('localConfigSetValue', { key: 'wiki.theme', value: theme });
        },
        formatSidebarDate(dateValue) {
            if (dateValue == null) return '';

            const date = new Date(Number(dateValue) * 1000);
            if (Number.isNaN(date.getTime())) return '';

            const now = Date.now();
            const isRecent = (now - date.getTime()) < 1000 * 60 * 60 * 24;
            if (isRecent) {
                return date.toLocaleTimeString('ko-KR', {
                    hour: '2-digit',
                    minute: '2-digit'
                });
            }

            return date.toLocaleDateString('ko-KR', {
                year: '2-digit',
                month: '2-digit',
                day: '2-digit'
            });
        },
        showEditMessage() {
            if (this.isShowACLMessage) {
                return;
            }

            if (this.pageAclMessage) {
                this.isShowACLMessage = true;
            }
        },
        reloadPage() {
            window.location.reload();
        },
        async loadSidebarData() {
            if (this.sidebarTimer) {
                clearTimeout(this.sidebarTimer);
                this.sidebarTimer = null;
            }
            this.sidebarLoadedAt = Date.now();
            const seq = ++this.sidebarRequestSeq;
            try {
                const json = await this.internalRequest('/sidebar', { noProgress: true, cache: 'no-store' });
                if (seq !== this.sidebarRequestSeq) return;
                const documents = Array.isArray(json?.document) ? json.document : [];
                const discuss = Array.isArray(json?.discuss) ? json.discuss : [];
                this.sidebarDocument = documents;
                this.sidebarDiscuss = discuss;
                this.recentDiscuss = discuss.slice(0, 10).map((item, index) => ({
                    key: `${index}-${item.url}`,
                    to: `/thread/${encodeURIComponent(item.url)}`,
                    time: this.formatSidebarDate(item.date),
                    title: item.topic || ''
                }));
                this.retrySidebarIfStale(documents);
            } catch {
            }
        },
        refreshSidebar() {
            this.sidebarStaleRetried = false;
            const elapsed = Date.now() - this.sidebarLoadedAt;
            if (elapsed >= SIDEBAR_REFRESH_INTERVAL) {
                this.loadSidebarData();
                return;
            }
            if (!this.sidebarTimer) {
                this.scheduleSidebarLoad(SIDEBAR_REFRESH_INTERVAL - elapsed + 50);
            }
        },
        retrySidebarIfStale(documents) {
            if (this.sidebarStaleRetried) return;
            const newest = documents.reduce((latest, item) => Math.max(latest, Number(item?.date) || 0), 0);
            const pageDate = Number(this.pageData?.date) || 0;
            if (pageDate <= newest) return;
            this.sidebarStaleRetried = true;
            this.scheduleSidebarLoad(SIDEBAR_STALE_RETRY_DELAY);
        },
        scheduleSidebarLoad(delay) {
            if (this.sidebarTimer) clearTimeout(this.sidebarTimer);
            this.sidebarTimer = setTimeout(() => {
                this.sidebarTimer = null;
                this.loadSidebarData();
            }, delay);
        },
        switchAccountRoute(account) {
            const uuid = account && account.uuid;
            return uuid ? `/member/switch_account/${encodeURIComponent(uuid)}` : '/member/login';
        },
        async logoutOtherAccount(uuid) {
            if (!uuid) return;
            await this.internalRequestAndProcess(`/member/logout_other/${encodeURIComponent(uuid)}`, { method: 'POST' });
            if (typeof window !== 'undefined') window.location.reload();
        }
    }
};
</script>
