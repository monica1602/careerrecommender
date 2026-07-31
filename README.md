# 🧭 CareerFinder — Recomendador de Áreas Profissionais

Uma aplicação web inteligente que analisa o perfil profissional do usuário (cursos, idiomas e currículo) e sugere as melhores áreas para buscar emprego.

🔗 **Acesse agora:** [https://careerrecommender.onrender.com](https://careerrecommender.onrender.com)

---

## 📋 Sobre o Projeto

O **CareerFinder** ajuda pessoas a descobrir em quais áreas profissionais têm maior compatibilidade, com base em:

- **Cursos e formações** — graduação, pós-graduação, cursos livres, certificações
- **Idiomas** — línguas que domina e nível de proficiência
- **Currículo** — análise automática do conteúdo do arquivo (PDF, DOCX ou TXT)

O sistema cruza essas informações com uma base de **14 áreas profissionais** mapeadas com centenas de palavras-chave e retorna as **top 5 áreas** mais compatíveis com o perfil do usuário.

---

## 🎯 Funcionalidades

- Formulário intuitivo para informar cursos e idiomas
- Upload de currículo com drag-and-drop (PDF, DOCX, TXT)
- Extração automática de texto de documentos
- Algoritmo de matching por palavras-chave e idiomas
- Ranking das 5 melhores áreas com porcentagem de compatibilidade
- Interface responsiva e moderna
- Deploy pronto para produção

---

## 🖥️ Screenshots

### Formulário de Perfil
O usuário preenche seus cursos, idiomas e opcionalmente anexa o currículo.

### Resultados
Cards com as áreas recomendadas, porcentagem de match, barra de compatibilidade e keywords encontradas.

---

## 🏗️ Arquitetura

```
career_recommender/
├── app.py               # Servidor Flask + API de recomendação
├── career_data.py       # Base de 14 áreas com keywords mapeadas
├── requirements.txt     # Dependências Python
├── Procfile             # Comando de start (Render/Heroku)
├── render.yaml          # Configuração de deploy no Render
├── .gitignore
└── static/
    ├── index.html       # Página principal
    ├── styles.css       # Estilos (design moderno, responsivo)
    └── app.js           # Lógica do frontend (fetch API, DOM)
```

---

## 🚀 Tecnologias

| Camada    | Tecnologia                          |
|-----------|-------------------------------------|
| Backend   | Python 3.11, Flask                  |
| Frontend  | HTML5, CSS3, JavaScript (vanilla)   |
| Upload    | PyPDF2 (PDF), python-docx (DOCX)   |
| Deploy    | Render (Web Service)                |
| Servidor  | Gunicorn                            |

---

## 📊 Áreas Profissionais Mapeadas

| # | Área | Ícone |
|---|------|-------|
| 1 | Desenvolvimento de Software | 💻 |
| 2 | Ciência de Dados e IA | 🤖 |
| 3 | Marketing Digital | 📱 |
| 4 | Gestão e Administração | 📊 |
| 5 | Design e UX/UI | 🎨 |
| 6 | Segurança da Informação | 🔒 |
| 7 | Saúde e Biotecnologia | 🏥 |
| 8 | Engenharia e Indústria | ⚙️ |
| 9 | Direito e Compliance | ⚖️ |
| 10 | Educação e Treinamento | 📚 |
| 11 | Finanças e Mercado Financeiro | 💰 |
| 12 | Comércio Exterior | 🌍 |
| 13 | Meio Ambiente e Sustentabilidade | 🌱 |
| 14 | Audiovisual e Produção de Conteúdo | 🎬 |

---

## ⚙️ Como Rodar Localmente

```bash
# Clonar o repositório
git clone https://github.com/monica1602/careerrecommender.git
cd careerrecommender

# Instalar dependências
pip install -r requirements.txt

# Rodar o servidor
python app.py
```

Acesse: [http://localhost:5000](http://localhost:5000)

---

## 🌐 Deploy no Render

A aplicação está hospedada no [Render](https://render.com) com as seguintes configurações:

| Configuração    | Valor                            |
|-----------------|----------------------------------|
| Runtime         | Python                           |
| Build Command   | `pip install -r requirements.txt` |
| Start Command   | `gunicorn app:app`               |
| Plano           | Free                             |
| URL             | https://careerrecommender.onrender.com |

> ⚠️ No plano gratuito, a instância pode adormecer após inatividade. A primeira requisição pode levar ~50 segundos.

---

## 📡 API

### POST `/api/recommend`

Recebe os dados do perfil e retorna recomendações.

**Request (multipart/form-data):**

| Campo     | Tipo   | Descrição                          |
|-----------|--------|------------------------------------|
| courses   | string | Cursos separados por vírgula       |
| languages | string | Idiomas separados por vírgula      |
| resume    | file   | Arquivo PDF, DOCX ou TXT (opcional)|

**Response (JSON):**

```json
{
  "success": true,
  "recommendations": [
    {
      "name": "Desenvolvimento de Software",
      "description": "Criação de aplicações web, mobile e desktop...",
      "score": 12,
      "match_percentage": 46,
      "matched_keywords": ["python", "javascript", "react"],
      "icon": "💻"
    }
  ],
  "profile_summary": {
    "courses_count": 3,
    "languages_count": 2,
    "resume_attached": false
  }
}
```

---

## 👩‍💻 Autora

**Monica** — [@monica1602](https://github.com/monica1602)

---

## 📄 Licença

Este projeto é de uso livre para fins educacionais e pessoais.
