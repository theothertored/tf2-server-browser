<script setup lang="ts">

</script>

<template>
    <div class="sb-field-wrapper">
        <div v-if="$slots.label" class="label">
            <slot name="label"></slot>
        </div>
        <div class="main sb-input">
            <slot></slot>
        </div>
        <div v-if="$slots.suffix" class="suffix">
            <slot name="suffix"></slot>
        </div>
    </div>
</template>

<style scoped lang="scss">

</style>