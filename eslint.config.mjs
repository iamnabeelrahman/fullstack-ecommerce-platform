import nextCoreWebVitals from "eslint-config-next/core-web-vitals";

const config = [
  ...nextCoreWebVitals,
  {
    ignores: [".next/**", "node_modules/**", "coverage/**", "dist/**"],
    rules: {
      // These database-backed external image URLs intentionally bypass Next's image optimizer.
      "@next/next/no-img-element": "off",
    },
  },
];

export default config;
