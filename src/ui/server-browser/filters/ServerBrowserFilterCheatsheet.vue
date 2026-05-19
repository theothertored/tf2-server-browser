<script setup lang="ts">
import { useUiStateStore } from '@/useUiStateStore';

const uiState = useUiStateStore();

const props = defineProps<{

}>();

</script>

<template>
    <section>
        <div>, delimiter</div>
        <div>\ escape</div>
    </section>
    <section>
        <div>- negate</div>
        <div>+ unnegate</div>
    </section>
    <section>
        <div>@ case sensitive</div>
        <div>% ignore case</div>
    </section>
    <section>
        <div># insignificant</div>
        <div>! significant</div>
    </section>
    <section>
        <div>= equals (tags default)</div>
        <div>~ contains (name default)</div>
    </section>
    <section>
        <div>? regex</div>
        <div class="clickable" @click="uiState.isHowToUseDialogOpen = true"><u>read more</u></div>
    </section>
</template>

<style scoped lang="scss">

section {
    @include font-sec;
    color: $fg-sec;
}
</style>