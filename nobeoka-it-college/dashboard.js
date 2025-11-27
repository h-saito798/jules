document.addEventListener('DOMContentLoaded', () => {
    // --- DOM Elements ---
    const entriesNav = document.getElementById('entries-nav');
    const chartTitle = document.getElementById('chart-title');
    const chartCanvas = document.getElementById('breakeven-chart');
    const chartAnalysis = document.getElementById('chart-analysis');
    let chartInstance = null; // To hold the chart object

    // --- Data Retrieval ---
    const getEntries = () => {
        return Object.keys(localStorage)
            .filter(key => key.startsWith('entry-'))
            .map(key => ({ id: key, ...JSON.parse(localStorage.getItem(key)) }))
            .sort((a, b) => a.id.localeCompare(b.id));
    };

    // --- Chart and Analysis Rendering ---
    const renderChartForEntry = (entry) => {
        if (!entry || !entry.unitsSold || entry.unitsSold === 0) {
            chartTitle.textContent = entry ? entry.title : 'データを選択';
            chartAnalysis.innerHTML = '<p>販売台数が0または未入力のため、グラフを描画できません。</p>';
            if (chartInstance) chartInstance.destroy();
            return;
        }

        chartTitle.textContent = entry.title;

        // Calculate totals and per-unit values
        const totalFixedCosts = entry.fixedCosts.reduce((sum, item) => sum + item.value, 0);
        const totalVariableCosts = entry.variableCosts.reduce((sum, item) => sum + item.value, 0);
        const totalSales = entry.sales.reduce((sum, item) => sum + item.value, 0);

        const pricePerUnit = totalSales / entry.unitsSold;
        const variableCostPerUnit = totalVariableCosts / entry.unitsSold;

        // Generate data points for the line chart
        const maxUnits = entry.unitsSold * 2; // Extend x-axis to show future trends
        const labels = [];
        const salesLineData = [];
        const totalCostsLineData = [];
        for (let n = 0; n <= maxUnits; n += Math.ceil(maxUnits / 20)) { // ~20 data points
            labels.push(n);
            salesLineData.push(pricePerUnit * n);
            totalCostsLineData.push(totalFixedCosts + (variableCostPerUnit * n));
        }

        // Destroy previous chart instance if it exists
        if (chartInstance) {
            chartInstance.destroy();
        }

        // Render new chart
        const ctx = chartCanvas.getContext('2d');
        chartInstance = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [
                    {
                        label: '売上線',
                        data: salesLineData,
                        borderColor: 'rgba(75, 192, 192, 1)',
                        backgroundColor: 'rgba(75, 192, 192, 0.2)',
                        fill: false,
                        tension: 0.1
                    },
                    {
                        label: '総費用線',
                        data: totalCostsLineData,
                        borderColor: 'rgba(255, 99, 132, 1)',
                        backgroundColor: 'rgba(255, 99, 132, 0.2)',
                        fill: false,
                        tension: 0.1
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: {
                        title: { display: true, text: '販売台数 (n)' }
                    },
                    y: {
                        beginAtZero: true,
                        title: { display: true, text: '金額' },
                        ticks: { callback: (value) => value.toLocaleString() }
                    }
                },
                plugins: {
                    tooltip: {
                        callbacks: {
                            label: (context) => `${context.dataset.label}: ${context.parsed.y.toLocaleString()}`
                        }
                    }
                }
            }
        });

        // Render analysis text
        const contributionMarginPerUnit = pricePerUnit - variableCostPerUnit;
        const breakEvenUnits = contributionMarginPerUnit > 0 ? totalFixedCosts / contributionMarginPerUnit : Infinity;
        chartAnalysis.innerHTML = `
            <ul>
                <li><strong>単価:</strong> ${pricePerUnit.toLocaleString(undefined, { maximumFractionDigits: 2 })}</li>
                <li><strong>1台あたり変動費:</strong> ${variableCostPerUnit.toLocaleString(undefined, { maximumFractionDigits: 2 })}</li>
                <li><strong>損益分岐点 (販売台数):</strong> ${isFinite(breakEvenUnits) ? Math.ceil(breakEvenUnits).toLocaleString() : '計算不能'} 台</li>
            </ul>
        `;
    };

    // --- Sidebar Navigation ---
    const renderSidebar = (entries) => {
        entriesNav.innerHTML = '';
        const ul = document.createElement('ul');
        entries.forEach(entry => {
            const li = document.createElement('li');
            const a = document.createElement('a');
            a.href = '#';
            a.textContent = entry.title;
            a.dataset.entryId = entry.id;
            li.appendChild(a);
            ul.appendChild(li);
        });
        entriesNav.appendChild(ul);

        // Add click listener
        entriesNav.addEventListener('click', (e) => {
            e.preventDefault();
            if (e.target.tagName === 'A') {
                const entryId = e.target.dataset.entryId;
                const selectedEntry = entries.find(entry => entry.id === entryId);
                // Highlight active link
                document.querySelectorAll('#entries-nav a').forEach(link => link.classList.remove('active'));
                e.target.classList.add('active');
                renderChartForEntry(selectedEntry);
            }
        });
    };

    // --- Initial Load ---
    const entries = getEntries();
    if (entries.length > 0) {
        renderSidebar(entries);
        // Render the first entry by default
        const firstLink = document.querySelector('#entries-nav a');
        if (firstLink) {
            firstLink.classList.add('active');
            renderChartForEntry(entries[0]);
        }
    } else {
        const mainContent = document.querySelector('.main-content');
        mainContent.innerHTML = '<h1>データがありません</h1><p>入力ページからデータを追加してください。</p><a href="index.html" class="nav-link">入力ページに戻る</a>';
    }
});
