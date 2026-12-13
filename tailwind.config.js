/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./src/**/*.{js,ts,jsx,tsx}",  // TypeScript 파일 포함
    ],
    theme: {
        extend: {
            animation: {
                'fadeIn': 'fadeIn 0.5s ease-in forwards',
                'scanLine': 'scanLine 2s linear infinite',
                'pulse': 'pulse 2s ease-in-out infinite',
                'bounce': 'bounce 1s ease-in-out infinite',
            },
            keyframes: {
                fadeIn: {
                    '0%': { opacity: '0' },
                    '100%': { opacity: '1' },
                },
                scanLine: {
                    '0%': { transform: 'translateY(0)' },
                    '100%': { transform: 'translateY(100%)' },
                },
                pulse: {
                    '0%, 100%': { transform: 'scale(1)' },
                    '50%': { transform: 'scale(1.05)' },
                },
                bounce: {
                    '0%, 100%': { transform: 'translateY(0)' },
                    '50%': { transform: 'translateY(-10px)' },
                },
            },
            transitionDelay: {
                '200': '200ms',
                '400': '400ms',
                '600': '600ms',
            }
        },
    },
    plugins: [],
}
