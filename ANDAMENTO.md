# Andamento do Azuv

O site público fica no ramo `main` e é todo simulado. Cada teste com serviço
externo fica em um ramo próprio e só liga na versão de teste da Vercel.

| Etapa | Ramo | Situação |
| --- | --- | --- |
| Site com dados de exemplo | `main` | No ar |
| Notas pela Notaas | `teste-notaas` | Pausada: o cadastro exige CNPJ de MEI. Testada só com respostas simuladas |
| E-mail pelo Resend | `teste-email` | Funcionou: e-mail entregue |
| DAS pelo Serpro | `teste-serpro` | Funcionou com a guia fictícia da demonstração oficial |
| Declaração anual pelo Serpro | nenhum | Simulada: não achamos exemplo na demonstração |
| Login e banco de dados (Supabase) | nenhum | Próxima etapa: começar pelo plano, sem conectar nada |

## O que falta decidir

- Se os testes de e-mail e DAS entram no `main`.
- Uso real do Serpro: exige contrato e certificado e-CNPJ. A demonstração
  devolve sempre a mesma guia de janeiro de 2019.

## Regras que continuam valendo

- Plano curto antes do código, e uma etapa por vez.
- Perguntar antes de publicar ou apagar.
- Nenhuma chave, senha ou certificado no código.
- Nada de dados reais de clientes antes de existir login e banco de dados.
- Regra fiscal, limite, prazo e valor só com fonte oficial.
