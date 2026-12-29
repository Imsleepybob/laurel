<template>
    <form id="searchform" class="form-inline" @submit.prevent="onClickSearch">
        <a class="btn btn-secondary" id="navbar-random" href="/random" @click.prevent="goRandomPage"><i class="fa-solid fa-shuffle"></i></a>
        <div class="input-group">
            <input
                ref="searchInput"
                type="search"
                name="search"
                placeholder="여기에서 검색"
                accesskey="f"
                class="form-control"
                id="searchInput"
                autocomplete="off"
                v-model="searchTextModel"
                @focus="focus"
                @blur="blur"
                @input="searchText = $event.target.value; inputChange()"
                @keydown.enter.prevent="keyEnter"
                @keydown.tab="keyEnter"
                @keydown.esc.prevent="onEsc"
                @keydown.up="keyUp"
                @keydown.down="keyDown"
            >
            <span class="input-group-btn">
                <button type="submit" name="fulltext" value="search" id="searchSearchButton" class="btn btn-secondary"><span class="fa-solid fa-magnifying-glass"></span></button>
                <button type="button" name="fulltext" value="view" id="searchGoButton" class="btn btn-secondary" @click.prevent="onClickMove"><span class="fa-solid fa-arrow-right"></span></button>
            </span>
        </div>
        <ul v-if="show" class="v-autocomplete-list">
            <li
                v-for="(item, i) in internalItems"
                :key="i"
                class="v-autocomplete-list-item"
                :class="{ 'v-autocomplete-item-active': i === cursor }"
                @mouseover="cursor = i"
                @click="onClickItem(item)"
            >{{ item }}</li>
        </ul>
    </form>
</template>

<script>
import AutocompleteMixin from '~/mixins/autocomplete';

export default {
    mixins: [AutocompleteMixin],
    data() {
        return {
            searchText: ''
        };
    },
    methods: {
        onClickSearch() {
            if (!this.searchText) return;
            this.$router.push(`/Search?q=${encodeURIComponent(this.searchText)}`);
        },
        onClickMove() {
            if (!this.searchText) return;
            this.$router.push(`/Go?q=${encodeURIComponent(this.searchText)}`);
        },
        onEsc() {
            this.reset();
            this.showList = false;
        },
        async updateItems() {
            if (this.controller) this.controller.abort();
            const controller = new AbortController();
            this.controller = controller;
            try {
                const result = await this.internalRequest(`/Complete?q=${encodeURIComponent(this.searchText)}`, {
                    signal: controller.signal,
                    noProgress: true
                });
                if (this.controller !== controller) return;
                this.items = Object.values(result);
            } catch (e) {
            } finally {
                if (this.controller === controller) this.controller = null;
            }
        },
        goRandomPage() {
            this.$router.push('/random');
        }
    }
};
</script>
