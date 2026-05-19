<script setup lang="ts">
import Button from '@/components/buttons/Button.vue';
import DialogWindow from '@/components/dialogs/DialogWindow.vue';
import FieldWrapper from '@/components/inputs/FieldWrapper.vue';
import { mdiCheck } from '@mdi/js';
import { nextTick, onMounted, ref, useTemplateRef } from 'vue';

const props = defineProps<{
    initialValue?: string;
}>();

const emit = defineEmits<{
    'dismiss': [result: string | undefined];
}>();

const value = ref(props.initialValue ?? '');
const input = useTemplateRef('input');

onMounted(() =>
{
    nextTick(() =>
    {
        if (input.value)
        {
            input.value.focus();
            if (props.initialValue)
                input.value.select();
        }
    });
});

</script>

<template>
    <DialogWindow :positive-disabled="!value"
        @dismiss="result => emit('dismiss', result ? value : undefined)">
        <template #title>
            <slot name="title"></slot>
        </template>
        <template #default>
            <FieldWrapper>
                <input v-model="value" ref="input" />
            </FieldWrapper>
        </template>
        <template #footer="{ dismiss, positiveDisabled }">
            <Button variant="outlined"
                @click="dismiss(false)">
                Cancel
            </Button>
            <Button variant="weak"
                :right-icon="mdiCheck"
                :disabled="positiveDisabled"
                @click="dismiss(true)">
                Ok
            </Button>
        </template>
    </DialogWindow>
</template>

<style scoped lang="scss"></style>