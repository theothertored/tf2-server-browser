<script setup lang="ts">
import AboutDialog from '@/ui/misc-dialogs/AboutDialog.vue';
import HowToUseDialog from '@/ui/misc-dialogs/HowToUseDialog.vue';
import LatencySetupDialog from '@/ui/misc-dialogs/LatencySetupDialog.vue';
import SettingsDialog from '@/ui/misc-dialogs/SettingsDialog.vue';
import MapsEditorDialog from '@/ui/maps-editor/MapsEditorDialog.vue';
import PresetsEditorDialog from '@/ui/presets-editor/PresetsEditorDialog.vue';
import UpdateDialog from '@/ui/misc-dialogs/UpdateDialog.vue';
import ServerStatisticsDialog from '@/ui/server-statistics/ServerStatisticsDialog.vue';

</script>

<template>
    <SettingsDialog />
    <AboutDialog />
    <HowToUseDialog />
    <LatencySetupDialog />
    <MapsEditorDialog />
    <PresetsEditorDialog />
    <UpdateDialog />
    <ServerStatisticsDialog />
</template>

<style scoped lang="scss"></style>