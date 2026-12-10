# sekron-hero-teste (versão de TESTE)

Segunda versão do topo do site com o hero em React (hero-01 + header + slider).
Não mexe no site atual (pasta raiz do repositório).

## Base preparada
- **Vite + React + TypeScript**: o site atual é HTML/CSS/JS puro; componentes shadcn são `.tsx`.
- **Tailwind CSS 3** + `tailwindcss-animate`: os componentes usam classes do Tailwind. Tema preto/dourado em `src/index.css`.
- **Alias `@/`** (tsconfig + vite.config): os imports `@/components/ui/...` e `@/lib/utils` dependem dele.
- **`src/components/ui`** + `components.json`: é a pasta padrão do shadcn. Com ela, `npx shadcn@latest add <componente>` cai no lugar certo e os imports dos componentes funcionam sem ajuste.

## Rodar
    npm install
    npm run dev     # http://localhost:8090
