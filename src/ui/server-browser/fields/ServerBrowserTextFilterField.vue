<script setup lang="ts">
import FieldWrapper from '@/components/inputs/FieldWrapper.vue';
import { useTextareaAutosize } from '@vueuse/core';
import { computed, triggerRef, useTemplateRef } from 'vue';

const filterString = defineModel<string>();

const { input: textareaValue } = useTextareaAutosize({
    element: useTemplateRef('textarea'),
    input: computed({
        get: () => filterString.value ?? '',
        set: v => filterString.value = v.replaceAll(/\r\n|\r|\n/g, ','),
    }),
});

</script>

<template>

    <FieldWrapper>
        <template #label>
            <slot></slot>
        </template>
        <template #default>
            <textarea ref="textarea"
                v-model="textareaValue"
                spellcheck="false"
                @keydown.enter.prevent=""></textarea>
        </template>
    </FieldWrapper>

</template>

<style scoped lang="scss"></style>