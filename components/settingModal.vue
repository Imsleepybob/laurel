<template>
    <setting>
        <setting-item-select label="폰트" ckey="laurel.font" default="auto">
            <option value="auto">자동 (Pretendard JP)</option>
            <option value="pretendard">Pretendard</option>
            <option value="noto-sans-kr">Noto Sans KR</option>
            <option value="nanum-gothic">나눔고딕</option>
            <option value="nanum-barun-gothic">나눔바른고딕</option>
            <option value="nanum-myeongjo">나눔명조</option>
            <option value="malgun-gothic">맑은 고딕</option>
            <option value="browser">브라우저 기본</option>
        </setting-item-select>
        <setting-item-select :key="'default-editor-' + defaultEditorValue" label="기본 편집기" ckey="laurel.default_editor" default="auto">
            <option value="auto">자동</option>
            <option value="thetree-monaco">편집기</option>
            <option value="raw">Plain 편집기</option>
        </setting-item-select>
    </setting>
</template>

<script>
import Common from '~/mixins/common';

import Setting from '~/components/setting';
import SettingItemCheckbox from '~/components/settingItemCheckbox';
import SettingItemInput from '~/components/settingItemInput';
import SettingItemSelect from '~/components/settingItemSelect';

import { isMobile } from '~/utils';
import { DEFAULT_EDITOR_KEY, normalizeDefaultEditor } from '../js/editorSetting';

export default {
    mixins: [Common],
    components: {
        Setting,
        SettingItemCheckbox,
        SettingItemInput,
        SettingItemSelect,
    },
    computed: {
        sidebar() {
            return isMobile ? "hide" : "right";
        },
        defaultEditorValue() {
            return normalizeDefaultEditor(this.$store.state.localConfig?.[DEFAULT_EDITOR_KEY]);
        }
    }
}
</script>