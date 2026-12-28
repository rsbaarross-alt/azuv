# Azuv

Sistema web de gestão para MEI. **Versão de demonstração:** a emissão de notas é simulada e não tem valor fiscal.

## Rodar no computador

```bash
npm install
```

```bash
npm run dev
```

Depois, abra http://localhost:3000.

## Organização

- `src/app`: telas
- `src/components`: peças visuais (botões, menus, estados)
- `src/servidor`: emissão e e-mail, que rodam só no servidor. Hoje são simulados
- `src/servidor/das-de-teste.ts`: guia fictícia da demonstração oficial do Serpro. Só liga em versão de teste (Preview) com a variável `SERPRO_CHAVE_DEMONSTRACAO`, que recebe a chave publicada na documentação do Serpro, nunca no site público
- `src/lib/tabelas`: cidades e códigos de serviço, copiados dos anexos oficiais da NFS-e (origem e versões em `src/lib/dados/tabelas.ts`)
- `src/lib/regras`: contas e validações (dinheiro, CPF, CNPJ, limite), com testes em `npm test`
- `src/lib/dados`: acesso aos dados. As telas só usam `@/lib/dados`, com funções assíncronas. Hoje os dados ficam no navegador; no futuro, no Supabase.

## Segurança

Nunca coloque chaves, senhas ou certificado digital no código. Use variáveis de ambiente (arquivos `.env*` não vão para o GitHub).

## Publicar na Vercel

O projeto não precisa de configuração nem de variáveis de ambiente nesta versão. Na Vercel, importe este repositório e clique em Deploy. Depois disso, cada envio para o ramo `main` publica uma nova versão.
