<script setup lang="ts" generic="T">
import Button from '@/components/buttons/Button.vue';
import type { UseFiltersResult } from '@/state/filters/useFiltersStore';
import TextInputDialog from '@/ui/misc-dialogs/TextInputDialog.vue';
import { mdiContentSave, mdiPlus, mdiUndo } from '@mdi/js';
import { createTemplatePromise } from '@vueuse/core';
import { computed } from 'vue';

const props = defineProps<{
    filters: UseFiltersResult;
}>();

const existingDisabled = computed(() => !props.filters.activePreset)
const existingIsModified = computed(() => props.filters.isCurrentModified)

const NameDialog = createTemplatePromise<string | undefined>({
    singleton: true,
});

function startSaveToNew()
{
    NameDialog.start()
        .then(result =>
        {
            if (result)
                props.filters.saveToNew(result);
        });
}

</script>

<template>

    <div class="sb-save-preset">
        <div class="label">
            Save to preset:
        </div>
        <div class="buttons">
            <Button 
                variant="outlined"
                :right-icon="mdiPlus"
                @click="startSaveToNew()">
                New
            </Button>
            <Button v-if="!existingDisabled"
                :variant="existingIsModified ? 'strong' : 'outlined'"
                :right-icon="mdiContentSave"
                :disabled="existingDisabled"
                @click="filters.saveToExisting()">
                Existing
            </Button>
            <Button
                :variant="existingIsModified ? 'weak' : 'outlined'"
                :right-icon="mdiUndo"
                :disabled="!existingIsModified"
                @click="filters.restoreActive()">
            </Button>
        </div>

        <NameDialog v-slot="{ resolve, reject }">
            <TextInputDialog @dismiss="result => resolve(result)">
                <template #title>
                    New preset name
                </template>
            </TextInputDialog>
        </NameDialog>

    </div>

</template>

<style scoped lang="scss">
.sb-save-preset {
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 8px;

    > .buttons {
        display: flex;
        flex-direction: row;
        gap: 2px;
    }
}
</style>