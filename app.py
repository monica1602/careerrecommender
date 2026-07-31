from flask import Flask, request, jsonify, send_from_directory
import os
from career_data import analyze_profile

app = Flask(__name__, static_folder='static')

# Configuração para upload de arquivos
UPLOAD_FOLDER = os.path.join(os.path.dirname(__file__), 'uploads')
ALLOWED_EXTENSIONS = {'pdf', 'doc', 'docx', 'txt'}
MAX_CONTENT_LENGTH = 5 * 1024 * 1024  # 5MB max

os.makedirs(UPLOAD_FOLDER, exist_ok=True)
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['MAX_CONTENT_LENGTH'] = MAX_CONTENT_LENGTH


def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS


def extract_text_from_file(file):
    """Extrai texto básico de arquivos enviados."""
    filename = file.filename.lower()
    text = ""

    try:
        if filename.endswith('.txt'):
            text = file.read().decode('utf-8', errors='ignore')
        elif filename.endswith('.pdf'):
            try:
                import PyPDF2
                import io
                pdf_reader = PyPDF2.PdfReader(io.BytesIO(file.read()))
                for page in pdf_reader.pages:
                    page_text = page.extract_text()
                    if page_text:
                        text += page_text + " "
            except ImportError:
                # Se PyPDF2 não estiver disponível, apenas registrar o nome do arquivo
                text = filename.replace('.pdf', '').replace('_', ' ').replace('-', ' ')
        elif filename.endswith('.docx'):
            try:
                import docx
                import io
                doc = docx.Document(io.BytesIO(file.read()))
                for paragraph in doc.paragraphs:
                    text += paragraph.text + " "
            except ImportError:
                text = filename.replace('.docx', '').replace('_', ' ').replace('-', ' ')
        elif filename.endswith('.doc'):
            text = filename.replace('.doc', '').replace('_', ' ').replace('-', ' ')
    except Exception:
        text = ""

    return text.strip()


@app.route('/')
def index():
    return send_from_directory('static', 'index.html')


@app.route('/static/<path:filename>')
def serve_static(filename):
    return send_from_directory('static', filename)


@app.route('/api/recommend', methods=['POST'])
def recommend():
    """Endpoint para receber dados do usuário e retornar recomendações."""
    try:
        # Obter dados do formulário
        courses_raw = request.form.get('courses', '')
        languages_raw = request.form.get('languages', '')

        # Processar cursos (separados por vírgula ou quebra de linha)
        courses = [c.strip() for c in courses_raw.replace('\n', ',').split(',') if c.strip()]
        
        # Processar idiomas
        languages = [l.strip() for l in languages_raw.replace('\n', ',').split(',') if l.strip()]

        # Processar arquivo de currículo se enviado
        resume_text = ""
        if 'resume' in request.files:
            file = request.files['resume']
            if file and file.filename and allowed_file(file.filename):
                resume_text = extract_text_from_file(file)

        # Validar que pelo menos cursos ou idiomas foram informados
        if not courses and not languages and not resume_text:
            return jsonify({
                'success': False,
                'error': 'Por favor, informe pelo menos seus cursos ou idiomas.'
            }), 400

        # Analisar perfil e gerar recomendações
        recommendations = analyze_profile(courses, languages, resume_text)

        if not recommendations:
            return jsonify({
                'success': True,
                'recommendations': [],
                'message': 'Não encontramos correspondências fortes. Tente adicionar mais detalhes sobre seus cursos e habilidades.'
            })

        return jsonify({
            'success': True,
            'recommendations': recommendations,
            'profile_summary': {
                'courses_count': len(courses),
                'languages_count': len(languages),
                'resume_attached': bool(resume_text)
            }
        })

    except Exception as e:
        return jsonify({
            'success': False,
            'error': f'Erro ao processar sua solicitação: {str(e)}'
        }), 500


if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    app.run(host='0.0.0.0', port=port, debug=True)
