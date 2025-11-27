document.addEventListener('DOMContentLoaded', () => {
    // --- DOM Elements ---
    const entriesNav = document.getElementById('entries-nav');
    const chartTitle = document.getElementById('chart-title');
    const chartCanvas = document.getElementById('breakeven-chart');
    const chartAnalysis = document.getElementById('chart-analysis');
    const simMaxSalesInput = document.getElementById('sim-max-sales');
    const simFixedCostsInput = document.getElementById('sim-fixed-costs');
    const simVariableCostsRatioInput = document.getElementById('sim-variable-costs-ratio');

    let chartInstance = null;
    let allEntries = [];

    // --- Data Retrieval ---
    const getEntries = () => {
        return Object.keys(localStorage)
            .filter(key => key.startsWith('entry-'))
            .map(key => ({ id: key, ...JSON.parse(localStorage.getItem(key)) }))
            .sort((a, b) => a.id.localeCompare(b.id));
    };

    // --- Core Chart and Simulation Logic ---
    const updateChartAndAnalysis = () => {
        const maxSales = parseFloat(simMaxSalesInput.value);
        const fixedCosts = parseFloat(simFixedCostsInput.value);
        const variableCostsRatio = parseFloat(simVariableCostsRatioInput.value) / 100;

        if (isNaN(maxSales) || isNaN(fixedCosts) || isNaN(variableCostsRatio)) {
            chartAnalysis.innerHTML = "<p>有効な数値を入力してください。</p>";
            if (chartInstance) chartInstance.destroy();
            return;
        }

        const labels = [];
        const salesLineData = [];
        const totalCostsLineData = [];
        const profitLineData = [];

        const step = maxSales / 10;
        for (let sales = 0; sales <= maxSales; sales += step) {
            labels.push(sales);
            salesLineData.push(sales); // Y = X
            const currentTotalCosts = fixedCosts + (sales * variableCostsRatio);
            totalCostsLineData.push(currentTotalCosts);
            profitLineData.push(sales - currentTotalCosts);
        }

        // --- Chart Rendering ---
        if (chartInstance) {
            chartInstance.destroy();
        }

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
                        fill: false,
                    },
                    {
                        label: '総費用線',
                        data: totalCostsLineData,
                        borderColor: 'rgba(255, 99, 132, 1)',
                        fill: false,
                    },
                     {
                        label: '利益線',
                        data: profitLineData,
                        borderColor: 'rgba(255, 206, 86, 1)',
                        fill: false,
                        borderDash: [5, 5],
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: {
                        title: { display: true, text: '売上高' },
                        ticks: { callback: value => value.toLocaleString() }
                    },
                    y: {
                        title: { display: true, text: '金額' },
                        ticks: { callback: value => value.toLocaleString() }
                    }
                },
                plugins: {
                    tooltip: {
                        callbacks: {
                            label: ctx => `${ctx.dataset.label}: ${ctx.parsed.y.toLocaleString()}`
                        }
                    }
                }
            }
        });

        // --- Analysis Calculation & Rendering ---
        const contributionMarginRatio = 1 - variableCostsRatio;
        const breakEvenPointSales = contributionMarginRatio > 0 ? fixedCosts / contributionMarginRatio : Infinity;

        chartAnalysis.innerHTML = `
            <ul>
                <li><strong>総固定費:</strong> ${fixedCosts.toLocaleString()}</li>
                <li><strong>変動費率:</strong> ${(variableCostsRatio * 100).toFixed(2)}%</li>
                <li><strong>限界利益率:</strong> ${(contributionMarginRatio * 100).toFixed(2)}%</li>
                <hr>
                <li><strong>損益分岐点売上高:</strong> ${isFinite(breakEvenPointSales) ? Math.ceil(breakEvenPointSales).toLocaleString() : '計算不能'}</li>
            </ul>
        `;
    };

    // --- Event Listeners and Sidebar ---
    const setupEventListeners = () => {
        [simMaxSalesInput, simFixedCostsInput, simVariableCostsRatioInput].forEach(input => {
            input.addEventListener('input', updateChartAndAnalysis);
        });
    };

    const populateSimulationFields = (entry) => {
        const totalFixedCosts = entry.fixedCosts.reduce((sum, item) => sum + item.value, 0);
        const totalVariableCosts = entry.variableCosts.reduce((sum, item) => sum + item.value, 0);
        const totalSales = entry.sales.reduce((sum, item) => sum + item.value, 0);

        const variableCostsRatio = totalSales > 0 ? (totalVariableCosts / totalSales) * 100 : 0;

        simFixedCostsInput.value = totalFixedCosts;
        simVariableCostsRatioInput.value = variableCostsRatio.toFixed(2);

        // Update chart title and trigger re-render
        chartTitle.textContent = entry.title;
        updateChartAndAnalysis();
    };

    const renderSidebar = () => {
        entriesNav.innerHTML = '';
        if (allEntries.length === 0) return;

        const ul = document.createElement('ul');
        allEntries.forEach(entry => {
            const li = document.createElement('li');
            const a = document.createElement('a');
            a.href = '#';
            a.textContent = entry.title;
            a.dataset.entryId = entry.id;
            li.appendChild(a);
            ul.appendChild(li);
        });
        entriesNav.appendChild(ul);

        entriesNav.addEventListener('click', (e) => {
            e.preventDefault();
            if (e.target.tagName !== 'A') return;

            document.querySelectorAll('#entries-nav a').forEach(link => link.classList.remove('active'));
            e.target.classList.add('active');

            const selectedEntry = allEntries.find(entry => entry.id === e.target.dataset.entryId);
            if (selectedEntry) {
                populateSimulationFields(selectedEntry);
            }
        });
    };

    // --- Initial Load ---
    const initialize = () => {
        allEntries = getEntries();
        if (allEntries.length > 0) {
            renderSidebar();
            setupEventListeners();
            // Load the first entry by default
            const firstLink = document.querySelector('#entries-nav a');
            if (firstLink) {
                firstLink.classList.add('active');
                populateSimulationFields(allEntries[0]);
            }
        } else {
            const mainContent = document.querySelector('.main-content');
            mainContent.innerHTML = '<h1>データがありません</h1><p>入力ページからデータを追加してください。</p><a href="index.html" class="nav-link">入力ページに戻る</a>';
        }
    };

    initialize();
});
