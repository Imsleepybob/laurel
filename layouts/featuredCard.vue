<template>
    <div class="sidebar-featured" v-if="items.length > 0">
        <div class="sidebar-featured-card">
            <div class="sidebar-featured-header">
                <span class="sidebar-featured-icon"><i class="fa-solid fa-magnifying-glass"></i></span>
                <span class="sidebar-featured-title">{{ title }}</span>
            </div>
            <div class="sidebar-featured-window">
                <ul class="sidebar-featured-list" :style="listStyle">
                    <li v-for="item in items" :key="item.key" class="sidebar-featured-item" :class="{ 'sidebar-featured-item--clone': item.clone }">
                        <nuxt-link class="sidebar-featured-link" :to="doc_action_link(item.document, 'w')">
                            <span class="sidebar-featured-name">{{ item.document }}</span>
                        </nuxt-link>
                    </li>
                </ul>
            </div>
        </div>
    </div>
</template>

<script>
import Common from '~/mixins/common';

export default {
    mixins: [Common],
    props: {
        title: {
            type: String,
            default: '대표 문서'
        },
        documents: {
            type: Array,
            default: () => []
        }
    },
    data() {
        return {
            index: 0,
            animate: true,
            timer: null,
            resetTimer: null
        };
    },
    computed: {
        items() {
            const list = this.documents.map((document, index) => ({
                key: `${index}-${document}`,
                document,
                clone: false
            }));
            if (list.length > 1) {
                list.push({
                    key: 'clone-0',
                    document: list[0].document,
                    clone: true
                });
            }
            return list;
        },
        listStyle() {
            return {
                transform: `translateY(-${this.index * 32}px)`,
                transition: this.animate ? 'transform 0.6s ease-in-out' : 'none'
            };
        }
    },
    watch: {
        documents() {
            this.index = 0;
            this.animate = false;
            this.startRotation();
        }
    },
    mounted() {
        this.startRotation();
    },
    beforeDestroy() {
        this.stopRotation();
    },
    methods: {
        startRotation() {
            this.stopRotation();
            if (this.documents.length < 2) return;
            this.timer = setInterval(() => {
                this.animate = true;
                this.index += 1;
                if (this.index >= this.documents.length) {
                    this.resetTimer = setTimeout(() => {
                        this.animate = false;
                        this.index = 0;
                    }, 650);
                }
            }, 3000);
        },
        stopRotation() {
            if (this.timer) {
                clearInterval(this.timer);
                this.timer = null;
            }
            if (this.resetTimer) {
                clearTimeout(this.resetTimer);
                this.resetTimer = null;
            }
        }
    }
};
</script>
