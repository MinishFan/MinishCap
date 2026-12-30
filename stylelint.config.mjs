export default {
  extends: ['stylelint-config-recommended'],
  ignoreFiles: ['proof/**', 'src/title-art.css'],
  rules: {
    // Independent HUD and menu components share tag names and state selectors.
    'no-descending-specificity': null,
  },
};
