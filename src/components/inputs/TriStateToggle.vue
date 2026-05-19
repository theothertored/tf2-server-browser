<script setup lang="ts">
import SvgIcon from '@/components/misc/SvgIcon.vue';
import { mdiCheck, mdiCircleOutline, mdiClose } from '@mdi/js';


const state = defineModel<boolean | undefined>({
    default: undefined,
});

const props = defineProps<{
    twoState?: boolean;
    disabled?: boolean;
}>();

</script>

<template>
    <div class="sb-tri-state-toggle">
        <template v-for="btnState in [false, undefined, true]">
            <button v-if="!twoState || btnState !== undefined"
                :disabled="disabled"
                class="use-hover-overlay-pseudos"
                :class="{
                    checked: btnState === state,
                    [`${btnState}`]: true,
                }"
                @click="state = btnState">
                <SvgIcon :path="btnState === false ? mdiClose : btnState === undefined ? mdiCircleOutline : mdiCheck" />
            </button>
        </template>
    </div>
</template>

<style scoped lang="scss">
.sb-tri-state-toggle {
    $size: 18px;
    background-color: $field-bg;
    border: $field-border;
    height: calc($size + 2 * $field-border-width);
    display: flex;
    flex-direction: row;

    > button {
        display: flex;
        flex-direction: row;
        align-items: center;
        justify-content: center;
        width: $size;
        padding: 1px;
        position: relative;
        z-index: 0;

        &:disabled {
            cursor: not-allowed;
            opacity: 0.5;
        }

        > .svg-icon {
            width: 12px;
            height: 12px;
        }

        &.checked {

            &.false {
                color: $fg-error;
            }

            &.true {
                color: $fg-success;
            }

            &:after {
                content: "";
                position: absolute;
                top: 0;
                left: 0;
                bottom: 0;
                right: 0;
                z-index: -1;
                background-color: currentColor;
                opacity: 0.15;
            }
        }
    }
}
</style>