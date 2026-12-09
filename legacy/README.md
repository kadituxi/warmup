# Toolshop — HTML, CSS e JavaScript

Versão Vanilla JavaScript do projecto visual Toolshop. Mantém as páginas, o estilo geral e os dados demonstrativos do projecto anterior, sem React, TypeScript, Vite ou Material UI.

## Executar
Basta abrir `index.html` num navegador moderno. Para uma experiência de navegação local mais consistente, pode iniciar um servidor simples:

```bash
python -m http.server 5500
```

Depois abra `http://localhost:5500`.

## Páginas
- Dashboard
- Produtos (pesquisa, filtros, ordenação e detalhe)
- Criar/editar produto (dados mantidos apenas em memória durante a sessão)
- Utilizadores (pesquisa e adição local)
- Perfil
- Login e registo demonstrativos

## Nota
A API Toolshop ainda não está ligada. Login, registo e alterações são demonstrativos; os produtos/utilizadores adicionados não ficam persistidos depois de actualizar a página.
