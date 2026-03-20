# Central de Serviços - SaaS

Uma plataforma moderna para venda de serviços digitais com envio de pedidos diretamente para o WhatsApp.

## 🚀 Tecnologias

- **Next.js 14 (App Router)**
- **TypeScript**
- **TailwindCSS**
- **Framer Motion**
- **Firebase (Auth, Firestore, Storage)**

## 📦 Funcionalidades

- **Autenticação:** Login via Telefone (SMS) com Firebase Auth.
- **Serviços:** Listagem dinâmica de serviços (Logos, Sites, Edições, etc).
- **Pedidos:** Modal com formulário e upload de arquivos (PNG, JPG, PDF até 5MB).
- **WhatsApp:** Redirecionamento automático com mensagem formatada após o pedido.
- **Dashboard Usuário:** Acompanhamento de pedidos e status.
- **Dashboard Admin:** Gerenciamento de serviços, pedidos e feedbacks.
- **Feedback:** Sistema de depoimentos exibidos na Home.

## 🛠️ Instalação

1. **Clone o repositório:**
   ```bash
   git clone <repo-url>
   cd central-de-servicos
   ```

2. **Instale as dependências:**
   ```bash
   npm install
   ```

3. **Configure as Variáveis de Ambiente:**
   Crie um arquivo `.env.local` na raiz e adicione suas credenciais do Firebase:
   ```env
   NEXT_PUBLIC_FIREBASE_API_KEY=
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=
   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
   NEXT_PUBLIC_FIREBASE_APP_ID=
   
   NEXT_PUBLIC_WHATSAPP_NUMBER=5592SEUNUMERO
   ```

4. **Regras do Firebase:**
   - Copie o conteúdo de `firestore.rules` para o seu console do Firebase Firestore.
   - Copie o conteúdo de `storage.rules` para o seu console do Firebase Storage.

5. **Execute o projeto:**
   ```bash
   npm run dev
   ```

## 🔐 Configuração do Admin

Para tornar um usuário administrador:
1. Faça login na aplicação pela primeira vez.
2. Acesse o console do **Firestore**.
3. Localize o documento do seu usuário na coleção `users`.
4. Altere o campo `role` de `"user"` para `"admin"`.

## 🚀 Deploy

O projeto está pronto para ser implantado na **Vercel**.
Certifique-se de configurar as mesmas variáveis de ambiente no painel da Vercel.

---
Desenvolvido por Central de Serviços.
