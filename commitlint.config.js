/** @type {import('@commitlint/types').UserConfig} */
module.exports = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'scope-enum': [
      2,
      'always',
      [
        'recruit', 'onboard', 'rota', 'hr', 'payroll',
        'auth', 'ui', 'shell', 'middleware',
        'deps', 'config', 'ci',
      ],
    ],
  },
}
