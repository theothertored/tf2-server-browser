<script setup lang="ts">
import { ServerBrowserTabOptions, ServerBrowserTabOptions_Names } from '@/ui/server-browser/ServerBrowserTabOptions';
import { useServerBrowserStore } from '@/ui/server-browser/useServerBrowserStore';
import { Enum_getValues } from '@/utils/enum-utils';
import { useServersLoaderStore } from '@/state/servers/loading/useServersLoaderStore';
import { useUiStateStore } from '@/useUiStateStore';
import { mdiOpenInNew, mdiTrayArrowDown } from '@mdi/js';
import Tab from '@/components/buttons/Tab.vue';
import Button from '@/components/buttons/Button.vue';
import SvgIcon from '@/components/misc/SvgIcon.vue';
import ServerBrowserMain from '@/ui/server-browser/ServerBrowserMain.vue';
import type { BeforeInstallPromptEvent } from '@/utils/extra-types';
import { ref } from 'vue';
import { useEventListener } from '@vueuse/core';

const settings = useServerBrowserStore();
const uiState = useUiStateStore();
const serversLoader = useServersLoaderStore();
serversLoader.execute();

const installPrompt = ref<BeforeInstallPromptEvent>();
useEventListener('beforeinstallprompt', ev => installPrompt.value = ev);

</script>

<template>

    <div class="sb-window">
        <header>
            <div class="tabs">
                <Tab v-for="tab in Enum_getValues(ServerBrowserTabOptions)"
                    :active="settings.activeTab === tab"
                    @click="settings.activeTab = tab">
                    {{ ServerBrowserTabOptions_Names[tab] }}
                </Tab>
            </div>
            <div class="close-area">
                <div class="links">
                    <a href="https://serverbrowser.tf" target="_blank" rel="noreferrer noopener" class="source-link">
                        data from
                        <u>serverbrowser.tf</u>
                        <span class="inline-icon">
                            <SvgIcon :path="mdiOpenInNew" />
                        </span>
                    </a>
                    <a href="https://quickplay.tf/" target="_blank" rel="noreferrer noopener" class="source-link">
                        also try
                        <u>quickplay.tf</u>
                        <span class="inline-icon">
                            <SvgIcon :path="mdiOpenInNew" />
                        </span>
                    </a>
                </div>
                <div class="buttons">
                    <Button v-if="installPrompt"
                        variant="outlined"
                        class="hide-in-standalone"
                        :right-icon="mdiTrayArrowDown"
                        @click="installPrompt.prompt()">
                        Install
                    </Button>
                    <Button variant="outlined"
                        @click="uiState.isSettingsDialogOpen = true">
                        Settings
                    </Button>
                    <Button variant="outlined"
                        @click="uiState.isAboutDialogOpen = true">
                        About
                    </Button>
                    <Button variant="outlined"
                        @click="uiState.isHowToUseDialogOpen = true">
                        How to use?
                    </Button>
                </div>
            </div>
        </header>
        <main>
            <ServerBrowserMain class="flex-1" />
        </main>
    </div>

</template>

<style scoped lang="scss">
.sb-window {
    background-color: $bg-surface;
    width: 100%;
    height: 100%;
    overflow-y: auto;
    padding: 8px;
    display: flex;
    flex-direction: column;
    min-height: min-content;
    gap: 8px;

    > header {
        display: flex;
        flex-direction: row;
        flex-wrap: wrap-reverse;
        align-items: center;
        gap: 16px;
        position: relative;

        &:after {
            content: "";
            position: absolute;
            bottom: $tab-active-border-width;
            left: 0;
            right: 0;
            height: $size-tabs-underline-width;
            background: $tab-active-bg;
            transform: translateY(100%);
        }

        > .tabs {
            display: flex;
            flex-direction: row;
            gap: 1px;
            align-items: flex-end;
        }
        
        > .buttons {
            display: flex;
            flex-direction: row;
        }
        
        > .close-area {
            display: flex;
            flex-direction: row;
            flex-wrap: wrap;
            align-items: center;
            justify-content: flex-end;
            gap: 2px;
            row-gap: 8px;
            margin-left: auto;
            
            > .links, > .buttons {
                display: flex;
                flex-direction: row;
                flex-wrap: wrap;
                justify-content: flex-end;
                gap: 2px;
            }
        }
    }

    > main {
        display: flex;
        flex-direction: column;
        flex: 1;
        gap: 8px;
        min-height: min-content;
    }
}

.source-link {
    margin-right: 8px;
    color: $fg-placeholder;
    text-decoration: none;

    &:hover {
        color: $fg-pri;
    }
}
</style>
