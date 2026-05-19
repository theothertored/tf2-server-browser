import { Plugin } from 'vite';
import fs from 'node:fs';
import path from 'node:path';
import { AppCSSVariables } from '../src/styles/vars';

export function generateStyleVars(): Plugin
{
    const inputPath = path.resolve('src/styles/vars.ts');
    const outputPath = path.resolve('src/styles/generated/vars.scss');

    const generate = () =>
    {
        let content = `// GENERATED - ${new Date().toISOString()}\n\n`;
        content += ':root {\n';
        for (const { name, value } of AppCSSVariables)
        {
            content += `  --${name}: ${value};\n`;
        }
        content += '}\n\n';
        for (const { name } of AppCSSVariables)
        {
            content += `$${name}: var(--${name});\n`;
        }
        fs.mkdirSync(path.dirname(outputPath), { recursive: true });
        fs.writeFileSync(outputPath, content);
    };

    return {
        name: 'generate-tokens',
        buildStart()
        {
            generate();
        },
        configureServer(server)
        {
            generate();
            server.watcher.add(inputPath);
            server.watcher.on('change', (file) =>
            {
                if (file.includes('vars.ts'))
                {
                    generate();
                }
            });
        }
    };
}