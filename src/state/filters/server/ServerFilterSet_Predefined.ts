import type { ServerFilterPredefinedPreset } from "@/state/filters/presets/FilterPreset";


export const ServerFilterSet_Predefined: ServerFilterPredefinedPreset[] = [
    {
        name: 'Vanilla-esque',
        filter: {
            name: `-,?^Team Fortress$,?'s server$,mge,dodgeball,sutf,bhop,jailbreak,slender,serveme.tf,+,`,
            tags: `-,mvm,respawntimes,norespawntimes,norespawntime,10x,10,100,100x,allcrits,24/7,jump,surf,randomizer,deathrun,dodgeball,minigames,saxton,increased_maxplayers,gravity,minecraft,trade,trading,infection,slender,idle,mge,passtime,TTT,murder,marioparty,gimmick,csgo,freakfortress,vsh,mariokart,mario,ware,powerup,friendlyfire,highlander,tf2center,zombie,vsp,vspr,6v6,#,cp,ctf,payload,arena,koth,bots,tc,misc,pd,!+,`,
            notPasswordProtected: true,
        },
    },
];