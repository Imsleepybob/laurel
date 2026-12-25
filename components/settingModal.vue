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
        <setting-item-select label="기본 편집기" ckey="laurel.default_editor" default="auto">
            <option value="auto">자동 (추천)</option>
            <option value="thetree-monaco">편집기</option>
            <option value="raw">RAW 편집</option>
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
        }
    }
}
</script>