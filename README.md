# Portfólio de desenvolvimento | Diego Salzmann

Coleção de demonstrações educacionais que representam problemas de software e qualidade nos quais trabalhei: calibrações, acompanhamento de demandas, organização de agenda, amostragem e extensões.

> **Transparência:** estas são reimplementações independentes para portfólio, preparadas com auxílio de IA e dados fictícios. Não são os sistemas de produção nem contêm código, credenciais, políticas, dados ou infraestrutura de empregadores.

## Visite o portfólio

**[Abrir site e demonstrações interativas](https://diegosalzmann.github.io/portfolio-dev/)**

## Projetos

| Projeto | O que demonstra | Tecnologias |
|---|---|---|
| [Calibration Lab](./app.js) | Quiz, avaliação, feedback e revisão | JavaScript, HTML, CSS |
| [Queue Monitor](./app.js) | Ritmo de trabalho, filtros e estimativa de conclusão | JavaScript |
| [Agenda](./react-calendar) | Cadastro, exclusão e persistência local de compromissos | React, TypeScript, Vite |
| [Quality Sampler](./app.js) | Amostragem sem repetição e filtro por categoria | JavaScript, testes unitários |
| [Browser Companion](./extension) | Popup de extensão com cálculo de demandas | Chrome Manifest V3 |
| [Automação de planilha](./apps-script) | Resumo de ocorrências agrupadas por categoria | Google Apps Script |

## Executar a demonstração web

Pré-requisito: Node.js 18+ e Python 3.

```bash
python -m http.server 8000
```

Acesse http://localhost:8000. A demo web não precisa instalar dependências. Testes da lógica:

```bash
npm test
```

## Estrutura

- `index.html`, `style.css`, `app.js`: interface e interações.
- `core.js`: funções puras, sem dependência da interface.
- `tests/`: testes das regras de negócio.
- `react-calendar/`: aplicação React/TypeScript independente; veja o README local.
- `extension/`: extensão demonstrativa para Chrome, sem acesso a sites externos.
- `apps-script/`: exemplo executável em uma planilha nova.

## Limitações e próximos passos

A suíte de testes da lógica JavaScript passou com 6 testes. A aplicação React está preparada para instalação local; o build ainda não foi validado neste ambiente.

As interfaces são protótipos locais; não incluem login, backend de produção, sincronização em tempo real ou banco remoto. Próximos estudos: API REST com NestJS, persistência em PostgreSQL/Supabase, testes de integração e CI/CD.

Contato profissional: [LinkedIn](https://www.linkedin.com/in/diego-salzmann/).
