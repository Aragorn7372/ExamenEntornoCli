import daisyui from "daisyui";

/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./src/**/*.{html,ts}",
    ],
    theme: {
        extend: {
            fontFamily: {
                sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
            },
        },
    },
    plugins: [daisyui],
    daisyui: {
        themes: ["light"],
        darkTheme: "light",
        base: true,
        styled: true,
        utils: true,
        logs: true,
    },
};
