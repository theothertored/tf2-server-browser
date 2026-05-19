<script setup lang="ts">
import Button from '@/components/buttons/Button.vue';
import DialogWindow from '@/components/dialogs/DialogWindow.vue';
import type { DialogWindow_Result } from '@/components/dialogs/DialogWindow_utils';
import { mdiCheck } from '@mdi/js';

const emit = defineEmits<{
    'dismiss': [result: DialogWindow_Result];
}>();

</script>

<template>
    <DialogWindow @dismiss="result => emit('dismiss', result)">
        <template #title>
            <slot name="title"></slot>
        </template>
        <template #default><slot></slot></template>
        <template #footer="{ dismiss, positiveDisabled }">
            <Button variant="outlined"
                @click="dismiss(false)">
                Cancel
            </Button>
            <Button variant="weak"
                :right-icon="mdiCheck"
                :disabled="positiveDisabled"
                @click="dismiss(true)">
                Confirm
            </Button>
        </template>
    </DialogWindow>
</template>

<style scoped lang="scss"></style>