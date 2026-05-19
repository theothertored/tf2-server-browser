
export enum StartupFilterOptions
{
    RememberLastFilter,
    RememberLastPreset,
    Blank,
}

export const StartupFilterOptions_Names: Record<StartupFilterOptions, string> = {
    [StartupFilterOptions.RememberLastFilter]: 'Last used filters',
    [StartupFilterOptions.RememberLastPreset]: 'Last used preset',
    [StartupFilterOptions.Blank]: '<Blank>',
};
