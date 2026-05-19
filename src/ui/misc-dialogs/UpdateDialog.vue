<script setup lang="ts">
import Button from '@/components/buttons/Button.vue';
import DialogWindow from '@/components/dialogs/DialogWindow.vue';
import { mdiRefresh } from '@mdi/js';
import { useEventListener } from '@vueuse/core';
import { useRegisterSW } from 'virtual:pwa-register/vue';
import { ref } from 'vue';

const {
    offlineReady,
    needRefresh,
    updateServiceWorker,
} = useRegisterSW();

function close()
{
    offlineReady.value = false;
    needRefresh.value = false;
}

</script>

<template>

    <DialogWindow v-if="needRefresh"
        @dismiss="close()">
        <template #title>
            Update ready
        </template>
        <template #default>
            <p v-if="offlineReady">
                App ready to run standalone.
            </p>
            <p v-else>
                Update downloaded, reload to apply.
            </p>
        </template>
        <template #footer="{ dismiss, positiveDisabled }">
            <Button variant="outlined"
                @click="dismiss()">
                Dismiss
            </Button>
            <Button variant="weak"
                :right-icon="mdiRefresh"
                :disabled="positiveDisabled"
                @click="updateServiceWorker()">
                Reload
            </Button>
        </template>
    </DialogWindow>

</template>

<style scoped lang="scss"></style>