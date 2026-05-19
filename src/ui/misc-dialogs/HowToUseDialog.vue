<script setup lang="ts">
import { useUiStateStore } from '@/useUiStateStore';
import DialogWindow from '@/components/dialogs/DialogWindow.vue';

const uiState = useUiStateStore();

</script>

<template>

    <DialogWindow v-if="uiState.isHowToUseDialogOpen"
        @dismiss="uiState.isHowToUseDialogOpen = false">
        <template #title>
            How to use
        </template>
        <template #default>
            <p>
                The basic functionality of this app is a classic server browser. Select your filters, the server list is narrowed down.
                Click on column headers to sort the list.
                Double-click to play, right-click to access more options like favoriting and blacklisting.
                By default, your last filters, sort and selected tab will be stored in the browser and loaded the next time you open the app.
                You can adjust this behaviour in settings.
            </p>
            <p>
                You can save your server or map filters as a preset. Choosing a preset from the dropdown menu restores saved filters.
                The app remembers all saved presets and which one you used last.
            </p>
            <p>
                <b>Name, tags and maps</b>
            </p>
            <p>
                TL;DR: <code>-,things,you,dont,want,+,things,you,want</code>
            </p>
            <ul>
                <li>The text you enter is treated as a list of items, separated by commas</li>
                <li>Start an item with <code>-</code> to negate (blacklist) it:</li>
                <ul>
                    <li>Use <code>-</code> by itself to negate all following items: <code>allow,-,deny1,deny2</code></li>
                    <li>Use <code>+</code> to un-negate after a blanket negation: <code>-,deny1,deny2,+allow</code></li>
                    <li><code>+</code> by itself un-negates all following items: <code>-,deny1,deny2,+,allow1,allow2</code></li>
                </ul>
                <li>Start an item with one of the following modifiers to change how the item is matched:</li>
                <ul>
                    <li><code>~</code> contains item (default for name and maps)</li>
                    <li><code>=</code> equals item (default for tags)</li>
                    <li><code>?</code> regex (invalid items are ignored, check console for errors)</li>
                </ul>
                <li>Use <code>@</code> to make item case-sensitive, <code>%</code> to restore case-insensitivity</li>
                <li>Use <code>\</code> to escape modifiers, commas or leading/trailing whitespace:</li>
                <ul>
                    <li><code>\- dash</code> to match <code>- dash</code> literally</li>
                    <li><code>a\ ,\ b</code> to match <code>a </code> and <code> b</code> with the spaces</li>
                    <li>Modifiers don't need to be escaped after the first non-modifier character: Ex. <code>-negate-with-dashes</code> is a negated item with dashes inside.</li>
                </ul>
            </ul>
            <p>For a server to match the filter:</p>
            <ul>
                <li><b>Name</b> must not match any negative items, and if there are positive items, name must match at least one of them.</li>
                <li><b>Tags</b> cannot contain a tag that matches a negative item, and if there are positive items, tags must match all of them.</li>
                <li>
                    <b>Maps</b>: the longest matching item must not be negative, and if there are positive items, it must match at least one of them.
                </li>
                <ul>
                    <li>
                        <code>-pl_,+pl_upward</code> will filter out maps containing <code>pl_</code>, except <code>pl_upward</code>.
                    </li>
                    <li>
                        <code>+pl_,-pl_upward</code> lets through maps containing <code>pl_</code>, except <code>pl_upward</code>.
                    </li>
                    <li>
                        If there are positive items, only positive maps are allowed through. Otherwise, all maps except negative ones are allowed.
                    </li>
                </ul>
            </ul>
            <p>Insignificant tags:</p>
            <ul>
                <li>In the tags field, use <code>#</code> to mark an item as insignificant:</li>
                <ul>
                    <li>Insignificant items are ignored when filtering.</li>
                    <li>If the filter contains an insignificant tag, servers must contain at least one significant tag.</li>
                    <li>
                        Ex. <code>#payload,#koth</code> will hide servers with tags = <code>payload</code> and <code>payload,koth</code>, but will show <code>payload,koth,alltalk</code>.
                    </li>
                </ul>
            </ul>
            <p>Probably overengineered, but I really wanted to do it :)</p>
        </template>
    </DialogWindow>

</template>

<style scoped lang="scss"></style>