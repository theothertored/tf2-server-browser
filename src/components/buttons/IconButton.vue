<script setup lang="ts">
import SvgIcon from '@/components/misc/SvgIcon.vue';


const props = defineProps<{
    icon: string;
}>();

</script>

<template>
    <button class="btn-icon use-hover-overlay-pseudos">
        <SvgIcon :path="icon" />
    </button>
</template>

<style scoped lang="scss">
.btn-icon {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    width: 24px;
    height: 24px;

    &:disabled {
        cursor: not-allowed;
        opacity: 0.5;
    }
}
</style>