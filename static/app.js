document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('profileForm');
    const submitBtn = document.getElementById('submitBtn');
    const btnText = submitBtn.querySelector('.btn-text');
    const btnLoading = submitBtn.querySelector('.btn-loading');
    const resultsSection = document.getElementById('results');
    const recommendationsList = document.getElementById('recommendationsList');
    const resultsSummary = document.getElementById('resultsSummary');
    const errorMessage = document.getElementById('errorMessage');
    const errorText = document.getElementById('errorText');
    const retryBtn = document.getElementById('retryBtn');
    const fileInput = document.getElementById('resume');
    const dropZone = document.getElementById('dropZone');
    const fileSelected = document.getElementById('fileSelected');
    const fileName = document.getElementById('fileName');
    const removeFileBtn = document.getElementById('removeFile');
    const fileUploadContent = dropZone.querySelector('.file-upload-content');

    // File upload handling
    fileInput.addEventListener('change', handleFileSelect);
    removeFileBtn.addEventListener('click', clearFile);

    // Drag and drop
    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.classList.add('drag-over');
    });

    dropZone.addEventListener('dragleave', () => {
        dropZone.classList.remove('drag-over');
    });

    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.classList.remove('drag-over');
        if (e.dataTransfer.files.length > 0) {
            fileInput.files = e.dataTransfer.files;
            handleFileSelect();
        }
    });

    function handleFileSelect() {
        if (fileInput.files.length > 0) {
            const file = fileInput.files[0];
            const maxSize = 5 * 1024 * 1024;

            if (file.size > maxSize) {
                showError('O arquivo é muito grande. O tamanho máximo é 5MB.');
                clearFile();
                return;
            }

            fileName.textContent = file.name;
            fileSelected.hidden = false;
            fileUploadContent.hidden = true;
        }
    }

    function clearFile() {
        fileInput.value = '';
        fileSelected.hidden = true;
        fileUploadContent.hidden = false;
    }

    // Form submission
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        hideError();
        hideResults();

        const courses = document.getElementById('courses').value.trim();
        const languages = document.getElementById('languages').value.trim();
        const hasFile = fileInput.files.length > 0;

        if (!courses && !languages && !hasFile) {
            showError('Por favor, preencha pelo menos seus cursos ou idiomas.');
            return;
        }

        setLoading(true);

        try {
            const formData = new FormData(form);
            const response = await fetch('/api/recommend', {
                method: 'POST',
                body: formData
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                showError(data.error || 'Erro ao processar sua solicitação. Tente novamente.');
                return;
            }

            if (data.recommendations.length === 0) {
                showError(data.message || 'Não encontramos correspondências. Tente adicionar mais detalhes.');
                return;
            }

            displayResults(data.recommendations, data.profile_summary);
        } catch (err) {
            showError('Erro de conexão. Verifique sua internet e tente novamente.');
        } finally {
            setLoading(false);
        }
    });

    // Retry button
    retryBtn.addEventListener('click', () => {
        hideResults();
        hideError();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    function setLoading(loading) {
        submitBtn.disabled = loading;
        btnText.hidden = loading;
        btnLoading.hidden = !loading;
    }

    function showError(message) {
        errorText.textContent = message;
        errorMessage.hidden = false;
    }

    function hideError() {
        errorMessage.hidden = true;
    }

    function hideResults() {
        resultsSection.hidden = true;
    }

    function displayResults(recommendations, summary) {
        recommendationsList.innerHTML = '';

        // Summary text
        let summaryText = `Baseado em ${summary.courses_count} curso(s) e ${summary.languages_count} idioma(s)`;
        if (summary.resume_attached) {
            summaryText += ' + currículo anexado';
        }
        resultsSummary.textContent = summaryText;

        // Render cards
        recommendations.forEach((rec, index) => {
            const card = createRecommendationCard(rec, index + 1);
            recommendationsList.appendChild(card);
        });

        resultsSection.hidden = false;

        // Scroll to results
        setTimeout(() => {
            resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 100);
    }

    function createRecommendationCard(rec, rank) {
        const card = document.createElement('div');
        card.className = 'recommendation-card';
        card.setAttribute('role', 'article');
        card.setAttribute('aria-label', `Recomendação ${rank}: ${rec.name}`);

        const keywordTags = rec.matched_keywords
            .map(kw => `<span class="keyword-tag">${escapeHtml(kw)}</span>`)
            .join('');

        const percentage = Math.min(100, rec.match_percentage);

        card.innerHTML = `
            <span class="rank-number">#${rank}</span>
            <div class="card-header">
                <div class="card-title">
                    <span class="card-icon">${rec.icon}</span>
                    <h3>${escapeHtml(rec.name)}</h3>
                </div>
                <span class="match-badge">${percentage}% match</span>
            </div>
            <p class="card-description">${escapeHtml(rec.description)}</p>
            <div class="card-keywords">${keywordTags}</div>
            <div class="match-bar-container">
                <div class="match-bar">
                    <div class="match-bar-fill" style="width: 0%"></div>
                </div>
                <span class="match-percentage">${percentage}%</span>
            </div>
        `;

        // Animate the bar after render
        setTimeout(() => {
            const bar = card.querySelector('.match-bar-fill');
            bar.style.width = `${percentage}%`;
        }, 100 + rank * 150);

        return card;
    }

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
});
