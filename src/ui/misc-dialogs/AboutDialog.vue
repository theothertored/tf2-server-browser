<script setup lang="ts">
import { useUiStateStore } from '@/useUiStateStore';
import DialogWindow from '@/components/dialogs/DialogWindow.vue';

const uiState = useUiStateStore();

</script>

<template>

    <DialogWindow v-if="uiState.isAboutDialogOpen"
        @dismiss="uiState.isAboutDialogOpen = false">
        <template #title>
            About
        </template>
        <template #default>
            <p>
                Made by Tored. Source code available on <a href="https://github.com/theothertored/tf2-server-browser">GitHub</a>.
                Loads data from <a href="https://serverbrowser.tf">serverbrowser.tf</a>. 
                Also try <a href="https://quickplay.tf/">quickplay.tf</a>.
            </p>
            <p>Tech/libraries/assets/resources:</p>
            <ul>
                <li><a href="https://vite.dev/">Vite</a></li>
                <li><a href="https://vite-pwa-org.netlify.app/">Vite PWA</a></li>
                <li><a href="https://vuejs.org/">Vue.js</a> (Typescript & SCSS)</li>
                <li><a href="https://pinia.vuejs.org/">Pinia</a></li>
                <li><a href="https://vueuse.org/">VueUse</a></li>
                <li><a href="https://tanstack.com/virtual/latest">TanStack Virtual</a> (list virtualization)</li>
                <li><a href="https://pictogrammers.com/library/mdi/">Material Design Icons</a></li>
            </ul>
            <p>
                P.S.: All colours use CSS vars to allow colour scheme customization. Enjoy!
            </p>
        </template>
    </DialogWindow>

</template>

<style scoped lang="scss"></style>