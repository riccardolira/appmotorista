# 🚀 Guia de Integração Git & Deploy Automático na Hostinger

Este repositório (**`https://github.com/riccardolira/appmotorista`**) foi configurado para **Deploy Automático na Hostinger**. Toda vez que houver um `git push`, a Hostinger pode atualizar seu site automaticamente.

---

## ⚡ Passo a Passo: Configurar Git Automático no hPanel da Hostinger

### 1. Conectar o Git no hPanel da Hostinger
1. Acesse o seu **hPanel da Hostinger** ([hpanel.hostinger.com](https://hpanel.hostinger.com)).
2. Acesse a área do seu domínio ➔ no menu lateral esquerdo, procure por **Avançado** ➔ **Git**.
3. Preencha os campos para criar o repositório Git na Hostinger:
   - **Repositório**: `https://github.com/riccardolira/appmotorista.git`
   - **Branch**: `main`
   - **Diretório de Destino**: `/public_html` (ou se usar subdomínio `app`, a pasta do subdomínio).
4. Clique em **Criar**.

---

### 2. Ativar Deploy Automático via Webhook (Instantâneo)
1. Após criar a conexão Git na Hostinger, clique no botão **Auto Deploy / Webhook**.
2. A Hostinger gerará uma **URL de Webhook** (exemplo: `https://hpanel.hostinger.com/api/v1/git/deploy/...`).
3. Copie essa URL de Webhook.
4. Vá no seu repositório no GitHub: **`https://github.com/riccardolira/appmotorista/settings/hooks`**.
5. Clique em **Add webhook** (Adicionar Webhook):
   - **Payload URL**: Cole a URL gerada pela Hostinger.
   - **Content type**: Escolha `application/json`.
   - Clique em **Add webhook**.

🎉 **Pronto!** Agora, qualquer atualização feita no Git será implantada **automaticamente** no seu site da Hostinger em poucos segundos!

---

## 📂 Estrutura de Arquivos no Servidor

O repositório envia diretamente:
- **`dist/`**: Aplicativo React compilado em alta performance para celulares (carregado diretamente pelo `dist/index.html` ou movido para a raiz de `public_html`).
- **`api/`**: Servidor Backend PHP (`api/index.php` e `api/db.php`) com Banco de Dados SQLite/MySQL.

---

## 🔑 Credenciais Padrão do Sistema

- **Administrador (Ricardo Lira)**:
  - Usuário: `admin`
  - Senha: `admin123`

- **Motorista Exemplo**:
  - Usuário: `motorista1`
  - Senha: `123`
