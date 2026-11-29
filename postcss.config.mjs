/** Webpack/production CSS pipeline — Turbopack uses its own loader in next.config. */
const config = {
  plugins: {
    "@tailwindcss/postcss": {},
  },
};

export default config;
