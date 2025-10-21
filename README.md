# Weather Companion 🌤️

Um aplicativo de clima moderno e elegante construído com Next.js, TypeScript, TailwindCSS e shadcn/ui. O Weather Companion oferece previsões precisas do tempo, notificações inteligentes e uma interface acessível seguindo os princípios de Clean Architecture.

## ✨ Funcionalidades

### 🌍 **Busca de Clima**
- Busca por nome da cidade
- Localização automática via GPS
- Previsão atual e próximos 5 dias
- Dados detalhados (temperatura, umidade, vento, pressão, visibilidade)

### 🔔 **Notificações Inteligentes**
- Alertas contextuais baseados no clima
- Notificações push para mudanças importantes
- Mensagens personalizadas:
  - ☔ "Vai chover hoje! Não se esqueça do guarda-chuva."
  - 🧥 "A manhã está fria, leve um casaco."
  - ☀️ "Dia ensolarado, aproveite."

### 📱 **PWA (Progressive Web App)**
- Funcionalidade offline
- Instalação em dispositivos móveis
- Service Worker para cache inteligente
- Notificações push nativas

### 🎨 **Interface Moderna**
- Design responsivo e acessível
- Animações sutis com Framer Motion
- Modo escuro/claro
- Tipografia moderna (Inter + Manrope)
- Gradientes dinâmicos baseados no clima

### ♿ **Acessibilidade**
- Conformidade WCAG 2.1 AA
- Suporte a leitores de tela
- Navegação por teclado
- Alto contraste
- Redução de movimento

## 🏗️ Arquitetura

O projeto segue os princípios de **Clean Architecture** com uma estrutura bem organizada:

```
src/
├── app/                      # Camada de UI (Next.js App Router)
│   ├── layout.tsx
│   ├── page.tsx
│   ├── api/weather/route.ts  # Proxy para OpenWeather API
│   └── globals.css
│
├── domain/                   # Regras de negócio e lógica pura
│   ├── entities/Weather.ts
│   ├── services/generateWeatherMessage.ts
│   └── usecases/GetWeatherForecast.ts
│
├── infrastructure/           # APIs, clients e storage
│   ├── api/weatherClient.ts
│   ├── notifications/
│   └── persistence/
│
├── application/              # Camada de coordenação
│   ├── context/WeatherContext.tsx
│   ├── hooks/useWeather.ts
│   └── adapters/WeatherMapper.ts
│
└── components/               # Componentes reutilizáveis
    └── ui/
```

## 🚀 Tecnologias

- **Framework**: Next.js 15 (App Router)
- **Linguagem**: TypeScript
- **Estilização**: TailwindCSS + shadcn/ui
- **Animações**: Framer Motion
- **Ícones**: Lucide React
- **Estado**: React Context + useReducer
- **API**: OpenWeather API (via proxy serverless)
- **PWA**: Service Worker + Web Push API
- **Testes**: Jest + Cypress
- **Documentação**: Storybook

## 📦 Instalação

1. **Clone o repositório**
   ```bash
   git clone https://github.com/jgoncalves8080/weather-companion.git
   cd weather-companion
   ```

2. **Instale as dependências**
   ```bash
   npm install
   ```

3. **Configure as variáveis de ambiente**
   ```bash
   cp .env.example .env.local
   ```
   
   Edite `.env.local` e adicione sua chave da OpenWeather API:
   ```
   OPENWEATHER_KEY=sua_chave_aqui
   ```

4. **Execute o projeto**
   ```bash
   npm run dev
   ```

5. **Acesse no navegador**
   ```
   http://localhost:3000
   ```

## 🔧 Scripts Disponíveis

```bash
# Desenvolvimento
npm run dev          # Inicia o servidor de desenvolvimento
npm run build        # Gera build de produção
npm run start        # Inicia o servidor de produção

# Testes
npm run test         # Executa testes unitários
npm run test:watch   # Executa testes em modo watch
npm run test:e2e     # Executa testes e2e com Cypress

# Qualidade de código
npm run lint         # Executa ESLint
npm run type-check   # Verifica tipos TypeScript

# Documentação
npm run storybook    # Inicia Storybook
npm run build-storybook # Gera build do Storybook
```

## 🌐 API Keys Necessárias

### OpenWeather API
1. Acesse [OpenWeatherMap](https://openweathermap.org/api)
2. Crie uma conta gratuita
3. Gere uma API key
4. Adicione no arquivo `.env.local`

### VAPID Keys (Opcional - para notificações push)
1. Use a ferramenta [web-push](https://github.com/web-push-libs/web-push) para gerar as chaves
2. Adicione as chaves no arquivo `.env.local`

## 🧪 Testes

O projeto inclui testes abrangentes:

### Testes Unitários (Jest)
```bash
npm run test
```

### Testes E2E (Cypress)
```bash
npm run test:e2e
```

### Acessibilidade (axe-core)
```bash
npm run test:a11y
```

## 📚 Documentação

### Storybook
```bash
npm run storybook
```

Acesse `http://localhost:6006` para visualizar a documentação dos componentes.

## 🚀 Deploy

### Vercel (Recomendado)
1. Conecte seu repositório ao Vercel
2. Configure as variáveis de ambiente
3. Deploy automático a cada push

### Outras Plataformas
O projeto é compatível com qualquer plataforma que suporte Next.js:
- Netlify
- AWS Amplify
- Railway
- Render

## 🤝 Contribuição

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m altoAdd some AmazingFeature`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está licenciado sob a Licença MIT - veja o arquivo [LICENSE](LICENSE) para detalhes.

## 🙏 Agradecimentos

- [OpenWeatherMap](https://openweathermap.org/) pela API de clima
- [Next.js](https://nextjs.org/) pelo framework
- [TailwindCSS](https://tailwindcss.com/) pela estilização
- [shadcn/ui](https://ui.shadcn.com/) pelos componentes
- [Framer Motion](https://www.framer.com/motion/) pelas animações

## 📞 Suporte

Se você encontrar algum problema ou tiver sugestões:

1. Abra uma [issue](https://github.com/jgoncalves8080/weather-companion/issues)
2. Entre em contato via email
3. Siga-me nas redes sociais

---

Feito com ❤️ por José Gonçalves# weather-companion
