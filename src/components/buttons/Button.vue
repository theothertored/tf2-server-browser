<script setup lang="ts">
import SvgIcon from '@/components/misc/SvgIcon.vue';

const props = withDefaults(
    defineProps<{
        variant?: 'strong' | 'weak' | 'outlined';
        rightIcon?: string;
    }>(),
    {
        variant: 'strong',
    }
);

</script>

<template>

    <button class="btn use-hover-overlay-pseudos" :class="variant">
        <slot></slot>
        <SvgIcon v-if="rightIcon" :path="rightIcon" />
    </button>

</template>

<style scoped lang="scss">
.btn {
    display: inline-flex;
    flex-direction: row;
    justify-content: center;
    align-items: center;
    text-align: right;
    gap: 6px;
    min-height: 24px;
    padding: 3px 8px;
    position: relative;

    &.strong {
        background: $btn-strong-bg;
        border: $btn-strong-border;
        color: $btn-strong-fg;
    }

    &.weak {
        background: $btn-weak-bg;
        border: $btn-weak-border;
        color: $btn-weak-fg;
    }

    &.outlined {
        background: $btn-outlined-bg;
        border: $btn-outlined-border;
        color: $btn-outlined-fg;
    }

    &:disabled {
        opacity: 0.5;
        cursor: not-allowed;
    }
}
</style>