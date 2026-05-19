<script setup lang="ts">
import Button from '@/components/buttons/Button.vue';
import FieldWrapper from '@/components/inputs/FieldWrapper.vue';
import SvgIcon from '@/components/misc/SvgIcon.vue';
import type { FilterPreset } from '@/state/filters/presets/FilterPreset';
import { mdiMenuDown } from '@mdi/js';
import { triggerRef } from 'vue';

const activePresetId = defineModel<string>();

const props = defineProps<{
    presets: FilterPreset[];
}>();

const emit = defineEmits<{
    'manage': [],
}>();

</script>

<template>

    <FieldWrapper>
        <template #label>
            <slot></slot>
        </template>
        <template #default>
            <SvgIcon :path="mdiMenuDown" class="suffix" />
            <select v-model="activePresetId" 
                :class="{ 'empty': !activePresetId }">
                <option :value="undefined">&lt;Blank&gt;</option>
                <option v-for="preset in presets"
                    :value="preset.id">
                    {{ preset.name }}
                </option>
            </select>
        </template>
        <template #suffix>
            <Button variant="outlined" @click="emit('manage')">
                ...
            </Button>
        </template>
    </FieldWrapper>

</template>

<style scoped lang="scss"></style>