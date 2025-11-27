document.addEventListener('DOMContentLoaded', () => {
    // --- DOM Elements ---
    const form = document.getElementById('entry-form');
    const titleInput = document.getElementById('entry-title');
    const unitsSoldInput = document.getElementById('units-sold');
    const editEntryIdInput = document.getElementById('edit-entry-id');
    const entriesList = document.getElementById('entries-list');
    const saveButton = document.getElementById('save-all-btn');

    // Modals
    const detailsModal = document.getElementById('details-modal');
    const analysisModal = document.getElementById('analysis-modal');
    const detailsTitle = document.getElementById('details-title');
    const detailsBody = document.getElementById('details-body');
    const analysisBody = document.getElementById('analysis-body');
    const analyzeBtn = document.getElementById('analyze-btn');

    let currentEntryForAnalysis = null; // To store data for the analysis modal

    // --- Dynamic Item Management ---
    const createItemElement = (key = '', value = '') => {
        const itemWrapper = document.createElement('div');
        itemWrapper.className = 'item-pair';
        itemWrapper.innerHTML = `
            <input type="text" placeholder="項目名" class="item-key" value="${key}" required>
            <input type="number" placeholder="金額" class="item-value" value="${value}" required>
            <button type="button" class="remove-item-btn">削除</button>
        `;
        return itemWrapper;
    };

    form.addEventListener('click', (e) => {
        if (e.target.classList.contains('add-item-btn')) {
            const container = document.getElementById(e.target.dataset.target);
            if (container) container.appendChild(createItemElement());
        }
        if (e.target.classList.contains('remove-item-btn')) {
            e.target.closest('.item-pair').remove();
        }
    });

    // --- Core Functions (CRUD) ---
    const getEntries = () => {
        return Object.keys(localStorage)
            .filter(key => key.startsWith('entry-'))
            .map(key => ({ id: key, ...JSON.parse(localStorage.getItem(key)) }))
            .sort((a, b) => b.id.replace('entry-', '') - a.id.replace('entry-', ''));
    };

    const clearForm = () => {
        titleInput.value = '';
        unitsSoldInput.value = '';
        editEntryIdInput.value = '';
        document.querySelectorAll('.items-container').forEach(c => c.innerHTML = '');
        saveButton.textContent = 'データを保存';
    };

    const saveEntry = (e) => {
        e.preventDefault();
        const id = editEntryIdInput.value || `entry-${Date.now()}`;

        const gatherItems = (containerId) => {
            const items = [];
            document.querySelectorAll(`#${containerId} .item-pair`).forEach(item => {
                const key = item.querySelector('.item-key').value.trim();
                const value = parseFloat(item.querySelector('.item-value').value);
                if (key && !isNaN(value)) items.push({ key, value });
            });
            return items;
        };

        const entryData = {
            title: titleInput.value.trim(),
            unitsSold: parseInt(unitsSoldInput.value, 10),
            fixedCosts: gatherItems('fixed-costs-items'),
            variableCosts: gatherItems('variable-costs-items'),
            sales: gatherItems('sales-items'),
        };

        localStorage.setItem(id, JSON.stringify(entryData));
        clearForm();
        renderEntriesList();
    };

    const populateFormForEdit = (entry) => {
        clearForm();
        titleInput.value = entry.title;
        unitsSoldInput.value = entry.unitsSold || '';
        editEntryIdInput.value = entry.id;

        const populateSection = (containerId, items) => {
            const container = document.getElementById(containerId);
            items.forEach(item => container.appendChild(createItemElement(item.key, item.value)));
        };

        populateSection('fixed-costs-items', entry.fixedCosts);
        populateSection('variable-costs-items', entry.variableCosts);
        populateSection('sales-items', entry.sales);

        saveButton.textContent = 'データを更新';
        window.scrollTo(0, 0); // Scroll to top to see the form
    };

    const deleteEntry = (id) => {
        if (confirm('本当にこのデータを削除しますか？')) {
            localStorage.removeItem(id);
            renderEntriesList();
        }
    };

    const renderEntriesList = () => {
        entriesList.innerHTML = '';
        const entries = getEntries();
        entries.forEach(entry => {
            const li = document.createElement('li');
            li.className = 'entry-list-item';
            li.innerHTML = `
                <span class="entry-title">${entry.title}</span>
                <div class="entry-actions">
                    <button class="details-btn" data-id="${entry.id}">詳細</button>
                    <button class="edit-btn" data-id="${entry.id}">編集</button>
                    <button class="delete-btn" data-id="${entry.id}">削除</button>
                </div>
            `;
            entriesList.appendChild(li);
        });
    };

    // --- Modal & Analysis Functions ---
    const showDetailsModal = (entry) => {
        currentEntryForAnalysis = entry; // Store for analysis
        detailsTitle.textContent = entry.title;

        const renderSection = (title, items) => {
            if (!items || items.length === 0) return '';
            const total = items.reduce((sum, item) => sum + item.value, 0);
            const itemsHtml = items.map(item => `<li><span>${item.key}</span><span>${item.value.toLocaleString()}</span></li>`).join('');
            return `<div class="card-section"><h4>${title} (合計: ${total.toLocaleString()})</h4><ul>${itemsHtml}</ul></div>`;
        };

        detailsBody.innerHTML = `
            ${renderSection('固定費', entry.fixedCosts)}
            ${renderSection('変動費', entry.variableCosts)}
            ${renderSection('売上', entry.sales)}
        `;
        detailsModal.style.display = 'flex';
    };

    const showAnalysisModal = () => {
        if (!currentEntryForAnalysis) return;

        const totalFixedCosts = currentEntryForAnalysis.fixedCosts.reduce((s, i) => s + i.value, 0);
        const totalVariableCosts = currentEntryForAnalysis.variableCosts.reduce((s, i) => s + i.value, 0);
        const totalSales = currentEntryForAnalysis.sales.reduce((s, i) => s + i.value, 0);

        if (totalSales === 0) {
            analysisBody.innerHTML = '<p>売上が0のため、損益分析を計算できません。</p>';
            analysisModal.style.display = 'flex';
            return;
        }

        const contributionMargin = totalSales - totalVariableCosts;
        const contributionMarginRatio = (contributionMargin / totalSales);
        const breakEvenPoint = contributionMarginRatio > 0 ? totalFixedCosts / contributionMarginRatio : Infinity;

        analysisBody.innerHTML = `
            <ul>
                <li><strong>総固定費:</strong> ${totalFixedCosts.toLocaleString()}</li>
                <li><strong>総変動費:</strong> ${totalVariableCosts.toLocaleString()}</li>
                <li><strong>総売上:</strong> ${totalSales.toLocaleString()}</li>
                <hr>
                <li><strong>限界利益:</strong> ${contributionMargin.toLocaleString()}</li>
                <li><strong>限界利益率:</strong> ${(contributionMarginRatio * 100).toFixed(2)}%</li>
                <hr>
                <li><strong>損益分岐点売上高:</strong> ${isFinite(breakEvenPoint) ? Math.ceil(breakEvenPoint).toLocaleString() : '計算不能'}</li>
            </ul>
        `;
        analysisModal.style.display = 'flex';
    };

    const closeModal = () => {
        detailsModal.style.display = 'none';
        analysisModal.style.display = 'none';
    };

    // --- Event Listeners ---
    form.addEventListener('submit', saveEntry);

    entriesList.addEventListener('click', (e) => {
        const id = e.target.dataset.id;
        if (!id) return;
        const entry = getEntries().find(item => item.id === id);

        if (e.target.classList.contains('details-btn')) showDetailsModal(entry);
        if (e.target.classList.contains('edit-btn')) populateFormForEdit(entry);
        if (e.target.classList.contains('delete-btn')) deleteEntry(id);
    });

    analyzeBtn.addEventListener('click', () => {
        showAnalysisModal();
    });

    [detailsModal, analysisModal].forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal-overlay') || e.target.classList.contains('close-modal-btn')) {
                closeModal();
            }
        });
    });

    // --- Initial Load ---
    renderEntriesList();
});
