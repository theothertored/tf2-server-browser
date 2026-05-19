import type { MapFilterPredefinedPreset } from "@/state/filters/presets/FilterPreset";

export const MapFilterSet_Predefined: MapFilterPredefinedPreset[] = [
    {
        name: 'Vanilla gamemodes',
        filter: {
            maps: 'ctf_,cp_,tc_,pl_,arena_,plr_,koth_,sd_,rd_,pd_',
        }
    },
    {
        name: 'MvM',
        filter: {
            maps: 'mvm_',
        }
    },
    {
        name: 'Trade/Idle',
        filter: {
            maps: 'trade_,idle_,achievement_,achieve_,ach_',
        }
    },
]