import { fileURLToPath, URL } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import vue from '@vitejs/plugin-vue';
import vueDevTools from 'vite-plugin-vue-devtools';
import { VitePWA } from 'vite-plugin-pwa';
import { generateStyleVars } from './plugins/generate-scss-vars';

// https://vite.dev/config/
export default defineConfig(({ mode }) =>
{
    const env = loadEnv(mode, process.cwd(), 'APP_');

    return {
        plugins: [
            generateStyleVars(),
            vue(),
            vueDevTools(),
            VitePWA({    
                includeAssets: ['favicon.ico'],
                manifest: {
                    scope: env.APP_BASE_URL,

                    name: env.APP_NAME,
                    short_name: env.APP_NAME,
                    description: env.APP_DESCRIPTION,

                    display: 'standalone',
                    background_color: '#221F1C',
                    theme_color: '#393532',

                    icons: [72, 96, 128, 144, 152, 192, 384, 512].map(size => ({
                        src: `favicon_${size}x${size}.png`,
                        sizes: `${size}x${size}`,
                        type: 'image/png',
                        purpose: 'any',
                    })),
                },
                workbox: {
                    runtimeCaching: [
                        {
                            handler: 'NetworkFirst',
                            urlPattern: '/.*',
                            method: 'GET',
                        },
                    ],
                    globPatterns: [
                        './**/*.{js,css,html,ico,png,svg,webmanifest,ttf}',
                    ],
                    clientsClaim: true,
                    cleanupOutdatedCaches: true,
                },
                devOptions: {
                    enabled: true,
                }
            }),
        ],
        base: env.APP_BASE_URL,
        resolve: {
            alias: {
                '@': fileURLToPath(new URL('./src', import.meta.url))
            },
        },
        css: {
            preprocessorOptions: {
                scss: {
                    additionalData: `@use "@/styles/shared.scss" as *;`,
                }
            }
        },
        envPrefix: 'APP_',
        build: {
            outDir: 'docs',
        }
    };
});
