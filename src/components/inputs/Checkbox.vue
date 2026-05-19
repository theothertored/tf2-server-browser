<script setup lang="ts">
import SvgIcon from '@/components/misc/SvgIcon.vue';
import { mdiCheck } from '@mdi/js';

const checked = defineModel<boolean>();

const props = defineProps<{

}>();

</script>

<template>
    <button class="sb-checkbox" :class="{ checked }" @click="checked = !checked">
        <div class="box">
            <div class="clip">
                <SvgIcon v-if="checked" :path="mdiCheck" />
            </div>
        </div>
        <div class="label">
            <slot></slot>
        </div>
    </button>
</template>

<style scoped lang="scss">
.sb-checkbox {
    display: flex;
    flex-direction: row;
    align-items: center;
    text-align: left;
    gap: 4px;
    cursor: pointer;

    > .box {
        width: 12px;
        height: 12px;
        flex-shrink: 0;
        padding: 1px;
        background-color: $field-bg;
        border: $field-border;

        > .clip {
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            width: 100%;
            height: 100%;
            overflow: hidden;

            > .svg-icon {
                flex-shrink: 0;
                margin-left: 2px;
                margin-bottom: 2px;
            }
        }
    }
}
</style>