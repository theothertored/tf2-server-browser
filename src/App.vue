<script setup lang="ts">
import AppDialogs from '@/ui/AppDialogs.vue';
import ServerBrowserWindow from '@/ui/server-browser/ServerBrowserWindow.vue';
import { useServersLoaderStore } from '@/state/servers/loading/useServersLoaderStore';

const serversStore = useServersLoaderStore()

</script>

<template>
    <div class="app-root">
        <ServerBrowserWindow />
        <AppDialogs />
    </div>
</template>

<style scoped>
.app-root {
    width: 100%;
    height: 100%;
}
</style>
