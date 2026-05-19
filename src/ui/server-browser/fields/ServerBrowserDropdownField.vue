<script setup lang="ts" generic="T extends string | number">
import FieldWrapper from '@/components/inputs/FieldWrapper.vue';
import SvgIcon from '@/components/misc/SvgIcon.vue';
import { Enum_getValues } from '@/utils/enum-utils';
import { mdiMenuDown } from '@mdi/js';

const selectedValue = defineModel<T | undefined>();

const props = withDefaults(
    defineProps<{
        defaultOptionText?: string,
        enumObj: { [key: string]: T | string; };
        nameMap: Record<T, string>;
        filter?: (value: T) => boolean;
    }>(),
    {
        defaultOptionText: '<All>',
    }
)

</script>

<template>
    <FieldWrapper>
        <template #label>
            <slot></slot>
        </template>
        <template #default>
            <SvgIcon :path="mdiMenuDown" class="suffix" />
            <select v-model="selectedValue" :class="{ 'empty': selectedValue === undefined }">
                <option v-if="defaultOptionText" :value="undefined">{{ defaultOptionText }}</option>
                <template v-for="value in Enum_getValues(enumObj)">
                    <option v-if="filter ? filter(value) : true"
                        :value="value">
                        {{ nameMap[value] }}
                    </option>
                </template>
            </select>
        </template>
    </FieldWrapper>
</template>

<style scoped lang="scss"></style>