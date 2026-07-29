# 🚀 Guia de Publicação na Hostinger (Control App)

Este projeto foi desenvolvido por **Ricardo Lira** e está preparado para rodar em qualquer plano de hospedagem da **Hostinger** (hospedagem compartilhada, Cloud ou VPS) com **suporte nativo a Banco de Dados e Autenticação**.

---

## 📂 Estrutura de Arquivos para Upload

1. **Pasta `dist/`**: Contém o aplicativo React compilado e otimizado para celulares.
2. **Pasta `api/`**: Contém os scripts PHP (`index.php` e `db.php`) que gerenciam o Banco de Dados e as contas de usuário.

---

## 📋 Passo a Passo de Instalação na Hostinger (5 Minutos)

### Passo 1: Fazer Build do Projeto
No terminal do seu computador, execute:
```bash
npm run build
```
Isso gerará a pasta `dist/` atualizada.

---

### Passo 2: Acessar o hPanel da Hostinger
1. Faça login na sua conta da **Hostinger** ([hpanel.hostinger.com](https://hpanel.hostinger.com)).
2. Vá em **Hospedagem** ➔ clique em **Gerenciar** no seu domínio.
3. No menu lateral, acesse **Gerenciador de Arquivos** (File Manager) ➔ abra a pasta `public_html`.

---

### Passo 3: Enviar os Arquivos do App
1. Dentro de `public_html/`:
   - Envie **todo o conteúdo da pasta `dist/`** (arquivos `index.html`, pasta `assets/`, etc.) para a raiz do seu domínio (`public_html/`).
   - Crie uma pasta chamada **`api`** dentro de `public_html/`.
   - Envie os arquivos `db.php` e `index.php` da pasta local `api/` para dentro de `public_html/api/`.

---

### Passo 4: Configurar os Subdomínios na Hostinger (Opcional)

Para separar o acesso do **Administrador** e dos **Motoristas**:

1. No hPanel da Hostinger, vá em **Domínios** ➔ **Subdomínios**.
2. Crie o subdomínio:
   - **`admin`** (ex: `admin.seudominio.com.br`) apontando para `public_html`.
   - **`app`** (ex: `app.seudominio.com.br`) apontando para `public_html`.

> **Nota**: O sistema já detecta automaticamente se o acesso for via `admin.` ou pela chave de alternância no aplicativo!

---

## 🔑 Credenciais Padrão de Acesso

- **Administrador (Ricardo Lira)**:
  - Usuário: `admin`
  - Senha: `admin123`

- **Motorista Exemplo**:
  - Usuário: `motorista1`
  - Senha: `123`

*(Você pode alterar as senhas ou criar novas contas de motorista diretamente no Painel Admin).*
