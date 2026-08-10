# SOUNDPAD PRO - Guia de Instalação e Uso Local

Este projeto é um Soundboard de alta performance e ultra-baixa latência (<8ms) desenvolvido para jogadores de **Call of Duty: Warzone**, criadores de conteúdo e usuários de **Discord** e chamadas de voz.

---

## 🚀 Opção 1: Instalar como Aplicativo PWA (Sem precisar instalar nada via linha de comando)

Você pode rodar este aplicativo diretamente no seu Windows/Mac como um **App Nativo de Área de Trabalho**:

1. Abra o Soundpad Pro em uma janela dedicada no **Google Chrome** ou **Microsoft Edge**.
2. Clique no ícone de **Instalar Aplicativo** localizado na barra de endereços (ou acesse o menu de 3 pontos `...` > *Salvar e compartilhar* > *Instalar Soundpad Pro*).
3. Um atalho será criado na sua **Área de Trabalho** e no **Menu Iniciar do Windows**.
4. O app será executado em uma janela própria, sem barras de navegador.

---

## 💻 Opção 2: Rodar Localmente no Seu Computador (Node.js)

Se você baixou o código em arquivo `.zip` ou clonou via GitHub:

### Requisitos Prévios
- **Node.js** (versão 18 ou superior): [Baixar Node.js](https://nodejs.org/)

### Passos de Instalação
1. Extraia o arquivo `.zip` na pasta de sua preferência.
2. Abra o Terminal / PowerShell / Prompt de Comando na pasta descompactada.
3. Instale as dependências executando:
   ```bash
   npm install
   ```
4. Inicie o servidor de desenvolvimento:
   ```bash
   npm run dev
   ```
5. Acesse no seu navegador:
   ```
   http://localhost:3000
   ```

---

## 🎙️ Configuração de Áudio para Warzone / Discord / Chamadas

Para que os seus amigos do jogo ouçam os efeitos sonoros transmitidos pelo Soundpad Pro junto com o som da sua voz:

1. **Instale um Cabo de Áudio Virtual**:
   - Baixe o driver gratuito **VB-Audio Virtual Cable (VB-Cable)** ou ative a **Mixagem Estéreo (Stereo Mix)** nas configurações de som do Windows.
2. **Ative o Monitoramento do Microfone**:
   - No painel superior do **Soundpad Pro**, clique no botão **`OUVIR MIC`**.
3. **Selecione o Dispositivo no Jogo**:
   - No **Warzone / CoD** ou **Discord**, vá nas *Configurações de Áudio > Dispositivo de Entrada de Microfone* e selecione **`CABLE Output`** (ou *Stereo Mix*).
4. **Atalhos Rápidos**:
   - Configure teclas no Numpad (`1` a `9`), teclas de função (`F1` a `F12`) ou combinações como `Ctrl+Alt+Tecla` para acionar os efeitos sonoros instantaneamente com um toque.
