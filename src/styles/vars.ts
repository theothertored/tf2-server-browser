
type StyleVariableValue = string;
type StyleVariable = { name: string; value: StyleVariableValue; };
type StyleVariableInit = Record<string, StyleVariableValue>;

function group(name: string, variables: StyleVariable[]): StyleVariable[];
function group(name: string, variables: StyleVariableInit): StyleVariable[];
function group(name: string, variables: StyleVariableInit | StyleVariable[]): StyleVariable[] 
{
    if (!Array.isArray(variables))
        variables = vars(variables);

    return variables.map(v => ({
        name: name + (v.name ? '-' : '') + v.name,
        value: v.value,
    }));
}

function vars(obj: StyleVariableInit): StyleVariable[]
{
    const result: StyleVariable[] = [];

    for (const name in obj)
    {
        result.push({
            name,
            value: obj[name]!,
        });
    }

    return result;
}

function groupBorder(name: string, width: string, style: string, color: string): StyleVariable[]
{
    return group(name, {
        width,
        style,
        color,
    });
}

function groupBtn(name: string, colors: { bg: string, fg: string, border: string; })
{
    return group(name, Array.prototype.concat(
        vars({
            bg: colors.bg,
            fg: colors.fg
        }),
        groupBorder('border', '1px', 'solid', colors.border),
    ));
}

export const AppCSSVariables: StyleVariable[] = Array.prototype.concat(
    group('fg', {
        'pri': '#C7BBA2',
        'sec': '#968A73',
        'placeholder': '#766e5e',
        'error': '#f65644',
        'success': '#33ec68',
    }),
    group('bg', {
        'surface': '#393532',
        'row-alternate': '#{rgba(#fff, 0.03)}',
        'scrim': '#{rgba(#000, 0.6)}',
        'overlay-hover': '#{rgba(#fff, 0.05)}',
        'overlay-active': '#{rgba(#000, 0.2)}',
    }),
    group('field', Array.prototype.concat(
        vars({ 'bg': '#221F1C' }),
        groupBorder('border', '1px', 'solid', '#423E36'),
    )),
    group('border', Array.prototype.concat(
        groupBorder('soft', '1px', 'solid', '#585247'),
        groupBorder('hard', '1px', 'solid', '#6B6359'),
    )),
    group('size', {
        'font-pri': '12px',
        'font-sec': '10px',
        'icon': '16px',
        'tabs-underline-width': '2px',
        'range-labels-width': '64px',
        'range-prefix-width': '9px',
        'text-labels-width': '40px',
        'label-field-spacing': '8px',
        'range-prefix-spacing': '4px',
    }),
    group('context-menu', {
        'shadow': '0px 0px 8px 1px #{rgba(#000, .8)}',
    }),
    group('btn', Array.prototype.concat(
        groupBtn('strong', { bg: '#A39884', fg: '#393532', border: '#908674' }),
        groupBtn('weak', { bg: '#504B43', fg: '#B7A99F', border: '#706654' }),
        groupBtn('outlined', { bg: 'none', fg: '#A39884', border: '#605644' }),
    )),
    group('tab', Array.prototype.concat(
        groupBtn('active', { bg: '#A39884', fg: '#FFFFFF', border: '#393532' }),
        groupBtn('inactive', { bg: '#8F8675', fg: '#DEDEDE', border: '#817767' }),
    )),
);
