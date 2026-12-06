# sekron

Site institucional do **Grupo Sekron**, de segurança patrimonial, portaria e eventos.

No ar em: https://sekron.pedroprendim.com

## Páginas

| Arquivo | Página |
| --- | --- |
| `index.html` | Home |
| `quem-somos.html` | Quem somos |
| `servicos.html` | Serviços (cartões 3D com rolagem) |
| `eventos.html` | Eventos |
| `contato.html` | Contato |
| `404.html` | Página não encontrada |

## Tecnologia

- HTML, CSS e JavaScript puros, sem etapa de build
- [GSAP 3.12.5](https://gsap.com/) + ScrollTrigger para as animações de rolagem
- [Lenis](https://lenis.darkroom.engineering/) para a rolagem suave
- `.htaccess` com URLs limpas (sem `.html`) para hospedagem Apache/Hostinger

## Estrutura

```
assets/   imagens e logo
css/      style.css (todo o estilo do site)
js/       main.js (animações e interações), morph-card.js, edges-shader.js
```

## Rodando localmente

Qualquer servidor estático serve, por exemplo:

```bash
npx serve .
```

## Publicação

O site é estático: basta enviar o conteúdo desta pasta (incluindo o `.htaccess`) para a raiz do domínio.
Depois de alterar CSS ou JS, atualize o parâmetro `?v=` nas 5 páginas para limpar o cache dos visitantes.
