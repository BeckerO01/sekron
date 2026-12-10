# React da área do funcionário

- `src/ui/vigilante-login.tsx`: tela de login com o vigilante (olhos seguem o ponteiro, tapa os olhos na senha, preocupado no erro, comemora no sucesso). O CPF é conferido no banco (`api.php?acao=checar_cpf`) antes de liberar a senha.
- `src/ui/confete.tsx`: botão de confete (cadastro do e-mail no 1º acesso).
- `src/entrada.tsx`: liga os dois às páginas HTML (`window.SekronReact`).

Depois de mudar algo em `src/`: `npm install` e `npm run build` nesta pasta. Isso gera `sekron-react.js`, que é o único arquivo que o site usa. Se ele não carregar, a página cai no login antigo.
