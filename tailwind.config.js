/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                primary: {
                    DEFAULT: '#31E1F7',
                    dark: '#00D1E8',
                },
                dark: {
                    950: '#050505',
                    900: '#0B0B0B',
                    850: '#111111',
                    800: '#1A1A1A',
                    750: '#222222',
                    700: '#2A2A2A',
                    600: '#333333',
                }
            },
            backgroundImage: {
                'grid-pattern': "url(\"data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 40L40 0H20L0 20M40 40V20L20 40' fill='%2331E1F7' fill-opacity='0.05'/%3E%3C/svg%3E\")",
            }
        },
    },
    plugins: [],
}
