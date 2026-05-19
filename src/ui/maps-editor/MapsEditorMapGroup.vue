<script setup lang="ts">
import { useMapsEditorDialogStore, type MapsEditorStateMapGroup } from '@/ui/maps-editor/useMapsEditorDialogStore';
import { pluralize } from '@/utils/misc-utils';
import { mdiChevronDown, mdiFileExcel } from '@mdi/js';
import TriStateToggle from '@/components/inputs/TriStateToggle.vue';
import SvgIcon from '@/components/misc/SvgIcon.vue';
import MapsEditorMapListItem from '@/ui/maps-editor/MapsEditorMapListItem.vue';
import { computed } from 'vue';

const store = useMapsEditorDialogStore();

const props = defineProps<{
    group: MapsEditorStateMapGroup;
}>();

const exceptions = computed(() =>
{
    return props.group.mapsSorted
        .filter(m => m.state !== undefined && m.state !== (props.group.state ?? store.defaultState));
});

const matchesSearch = computed(() =>
{
    if (!store.searchStringLowercase) return true;

    return props.group.prefixLowercase.includes(store.searchStringLowercase)
        || props.group.mapsSorted.some(m => m.mapNameLowercase.includes(store.searchStringLowercase));
});

const isExpanded = computed(() => store.searchStringLowercase || store.state?.expandedPrefix === props.group.prefix);

</script>

<template>
    <section v-if="store.state && matchesSearch">
        <header
            class="list-item column"
            :class="`state-${group.state ?? store.defaultState}`">
            <div class="row">
                <div class="state">
                    <TriStateToggle v-model="group.state" :disabled="!group.prefix" />
                </div>
                <div class="content" @click="store.state.expandedPrefix = store.state.expandedPrefix === group.prefix ? undefined : group.prefix">
                    <div class="name">
                        <b>{{ group.prefix }}</b>
                    </div>
                    <div class="counts">
                        <span>{{ pluralize(group.mapsSorted.length, 'map') }}</span>
                        <span class="bullet"></span>
                        <span>{{pluralize(group.mapsSorted.reduce((c, m) => c + m.serverCount, 0), 'server')}}</span>
                    </div>
                    <div class="expand">
                        <SvgIcon :path="mdiChevronDown" />
                    </div>
                </div>
            </div>
            <div class="row sec" v-if="!isExpanded && exceptions.length > 0">
                except {{exceptions.map(m => m.mapName).join(', ')}}
            </div>
        </header>
        <main v-if="isExpanded">
            <template v-for="m in group.mapsSorted">
                <MapsEditorMapListItem v-if="m.mapNameLowercase.includes(store.searchStringLowercase)"
                    :map="m"
                    :default-state="group.state ?? store.defaultState" />
            </template>
        </main>
    </section>
</template>

<style scoped lang="scss"></style>