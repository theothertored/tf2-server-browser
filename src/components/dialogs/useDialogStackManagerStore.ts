import type DialogWindow from '@/components/dialogs/DialogWindow.vue';
import type { DialogWindow_DismissFunc } from '@/components/dialogs/DialogWindow_utils';
import { Array_last } from '@/utils/array-utils';
import { useMagicKeys, whenever } from '@vueuse/core';
import { defineStore, acceptHMRUpdate } from 'pinia';
import { onMounted, onUnmounted, ref, type ComponentInstance } from 'vue';

export const useDialogStackManagerStore = defineStore('dialogs', () =>
{
    type Dialog = {
        id: number;
        dismiss: DialogWindow_DismissFunc;
    };

    const stack = ref<Dialog[]>([]);

    let nextId = 0;
    function getNextId(): number
    {
        return nextId++;
    }

    function register(dismiss: DialogWindow_DismissFunc): number
    {
        const id = getNextId();
        onMounted(() => stack.value.push({ id, dismiss }));
        onUnmounted(() =>
        {
            if (isTopMost(id)) stack.value.pop();
        });
        return id;
    }

    function isTopMost(id: number)
    {
        return Array_last(stack.value)?.id === id;
    }

    const { enter, escape } = useMagicKeys();

    whenever(enter!, () => Array_last(stack.value)?.dismiss(true));
    whenever(escape!, () => Array_last(stack.value)?.dismiss());

    return {
        stack,
        register,
        isTopMost,
    };
});

if (import.meta.hot) import.meta.hot.accept(acceptHMRUpdate(useDialogStackManagerStore, import.meta.hot));
