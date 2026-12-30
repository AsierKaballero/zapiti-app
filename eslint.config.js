import hooks from 'eslint-plugin-react-hooks'
import tseslint from 'typescript-eslint'

export default tseslint.config(
  { ignores: ['dist', 'node_modules'] },
  ...tseslint.configs.recommended,
  { files: ['src/**/*.{ts,tsx}'], plugins: { 'react-hooks': hooks }, rules: { 'react-hooks/rules-of-hooks': 'error', 'react-hooks/exhaustive-deps': 'warn' } },
  // El motor y la IA no pueden depender de la interfaz ni del navegador.
  {
    files: ['src/engine/**/*.ts', 'src/ai/**/*.ts', 'src/table/**/*.ts', 'src/history/**/*.ts'],
    rules: { 'no-restricted-imports': ['error', { patterns: ['react', 'react-dom', '**/ui/*', '**/screens/*', '**/storage/*', '**/app/*'] }], 'no-restricted-globals': ['error', 'window', 'document', 'localStorage'] },
  },
)
