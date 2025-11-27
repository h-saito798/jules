document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('entry-form');
    const dataListContainer = document.getElementById('data-list-container');

    // --- Dynamic Item Management ---

    // Function to add a new key-value item to a section
    const createItemElement = () => {
        const itemWrapper = document.createElement('div');
        itemWrapper.className = 'item-pair';
        itemWrapper.innerHTML = `
            <input type="text" placeholder="項目名 (例: 家賃)" class="item-key" required>
            <input type="number" placeholder="金額" class="item-value" required>
            <button type="button" class="remove-item-btn">削除</button>
        `;
        return itemWrapper;
    };

    // Event listener for adding and removing items (using event delegation)
    form.addEventListener('click', (e) => {
        // Add item
        if (e.target.classList.contains('add-item-btn')) {
            const targetId = e.target.dataset.target;
            const container = document.getElementById(targetId);
            if (container) {
                container.appendChild(createItemElement());
            }
        }
        // Remove item
        if (e.target.classList.contains('remove-item-btn')) {
            e.target.closest('.item-pair').remove();
        }
    });

    // --- Data Persistence ---

    // Handle form submission to save all data
    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const entryData = {
            fixedCosts: [],
            variableCosts: [],
            sales: [],
        };

        // Helper function to gather items from a container
        const gatherItems = (containerId) => {
            const items = [];
            document.querySelectorAll(`#${containerId} .item-pair`).forEach(item => {
                const key = item.querySelector('.item-key').value.trim();
                const value = parseFloat(item.querySelector('.item-value').value);
                if (key && !isNaN(value)) {
                    items.push({ key, value });
                }
            });
            return items;
        };

        // Gather data from each section using the helper
        entryData.fixedCosts = gatherItems('fixed-costs-items');
        entryData.variableCosts = gatherItems('variable-costs-items');
        entryData.sales = gatherItems('sales-items');

        // Save to localStorage with a timestamp key
        const timestamp = Date.now().toString();
        localStorage.setItem(`entry-${timestamp}`, JSON.stringify(entryData));

        // Reset the form by removing all dynamic items
        document.querySelectorAll('.items-container').forEach(container => {
            container.innerHTML = '';
        });
        form.reset();

        // Refresh the displayed data
        loadData();
    });

    // --- Data Display ---

    // Function to load and display all data from localStorage
    const loadData = () => {
        dataListContainer.innerHTML = ''; // Clear the list
        const keys = Object.keys(localStorage)
            .filter(key => key.startsWith('entry-'))
            .sort()
            .reverse();

        for (const key of keys) {
            try {
                const data = JSON.parse(localStorage.getItem(key));
                if (data && typeof data === 'object') {
                    const entryCard = createEntryCard(key, data);
                    dataListContainer.appendChild(entryCard);
                }
            } catch (error) {
                console.error('Error parsing localStorage data:', error);
            }
        }
    };

    // Function to create a display card for a single entry
    const createEntryCard = (key, data) => {
        const card = document.createElement('div');
        card.className = 'entry-card';

        const timestamp = parseInt(key.replace('entry-', ''));
        const date = new Date(timestamp).toLocaleString('ja-JP');

        const renderSection = (title, items) => {
            if (!items || items.length === 0) return '';
            const total = items.reduce((sum, item) => sum + item.value, 0);
            const itemsHtml = items.map(item => `<li><span class="item-key-display">${item.key}</span><span class="item-value-display">${item.value.toLocaleString()}</span></li>`).join('');
            return `
                <div class="card-section">
                    <h4>${title} (合計: ${total.toLocaleString()})</h4>
                    <ul>${itemsHtml}</ul>
                </div>
            `;
        };

        card.innerHTML = `
            <h3>${date}</h3>
            ${renderSection('固定費', data.fixedCosts)}
            ${renderSection('変動費', data.variableCosts)}
            ${renderSection('売上', data.sales)}
        `;
        return card;
    };

    // Initial data load on page start
    loadData();
});
