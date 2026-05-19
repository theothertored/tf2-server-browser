<script setup lang="ts">
import SvgIcon from '@/components/misc/SvgIcon.vue';

const props = defineProps<{
    icon?: string;
    suffixIcon?: string;
}>();

</script>

<template>

    <button class="sb-context-menu-item">
        <SvgIcon v-if="icon" :path="icon" />
        <SvgIcon v-if="suffixIcon" :path="suffixIcon" class="suffix" />
        <main>
            <slot></slot>
        </main>
    </button>

</template>

<style scoped lang="scss">
.sb-context-menu-item {
    display: flex;
    flex-direction: row;
    gap: 4px;
    padding: 4px;
    text-align: left;
    word-break: break-word; 
    position: relative;

    > .suffix {
        position: absolute;
        right: 4px;

        ~ main {
            padding-right: calc($size-icon + 4px);
        }
    }
}
</style>