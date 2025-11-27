document.addEventListener('DOMContentLoaded', () => {
    const chartCanvas = document.getElementById('entries-chart');
    const analysisContainer = document.getElementById('overall-analysis-container');

    // --- Data Retrieval and Processing ---
    const getEntries = () => {
        return Object.keys(localStorage)
            .filter(key => key.startsWith('entry-'))
            .map(key => ({ id: key, ...JSON.parse(localStorage.getItem(key)) }))
            .sort((a, b) => a.id.localeCompare(b.id)); // Sort chronologically
    };

    const processDataForDashboard = (entries) => {
        const labels = [];
        const fixedCostsData = [];
        const variableCostsData = [];
        const salesData = [];

        let totalFixedCosts = 0;
        let totalVariableCosts = 0;
        let totalSales = 0;

        entries.forEach(entry => {
            labels.push(entry.title);

            const entryFixed = entry.fixedCosts.reduce((sum, item) => sum + item.value, 0);
            const entryVariable = entry.variableCosts.reduce((sum, item) => sum + item.value, 0);
            const entrySales = entry.sales.reduce((sum, item) => sum + item.value, 0);

            fixedCostsData.push(entryFixed);
            variableCostsData.push(entryVariable);
            salesData.push(entrySales);

            totalFixedCosts += entryFixed;
            totalVariableCosts += entryVariable;
            totalSales += entrySales;
        });

        return {
            chartData: { labels, fixedCostsData, variableCostsData, salesData },
            analysisData: { totalFixedCosts, totalVariableCosts, totalSales }
        };
    };

    // --- Chart Rendering ---
    const renderChart = (chartData) => {
        const ctx = chartCanvas.getContext('2d');
        new Chart(ctx, {
            type: 'bar',
            data: {
                labels: chartData.labels,
                datasets: [
                    {
                        label: '固定費',
                        data: chartData.fixedCostsData,
                        backgroundColor: 'rgba(255, 99, 132, 0.7)',
                    },
                    {
                        label: '変動費',
                        data: chartData.variableCostsData,
                        backgroundColor: 'rgba(54, 162, 235, 0.7)',
                    },
                    {
                        label: '売上',
                        data: chartData.salesData,
                        backgroundColor: 'rgba(75, 192, 192, 0.7)',
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: (value) => value.toLocaleString()
                        }
                    }
                }
            }
        });
    };

    // --- Analysis Rendering ---
    const renderAnalysis = (analysisData) => {
        const { totalFixedCosts, totalVariableCosts, totalSales } = analysisData;

        if (totalSales === 0) {
            analysisContainer.innerHTML = '<p>売上が0のため、損益分析を計算できません。</p>';
            return;
        }

        const contributionMargin = totalSales - totalVariableCosts;
        const contributionMarginRatio = (contributionMargin / totalSales);
        const breakEvenPoint = contributionMarginRatio > 0 ? totalFixedCosts / contributionMarginRatio : Infinity;

        analysisContainer.innerHTML = `
            <ul>
                <li><strong>総固定費 合計:</strong> ${totalFixedCosts.toLocaleString()}</li>
                <li><strong>総変動費 合計:</strong> ${totalVariableCosts.toLocaleString()}</li>
                <li><strong>総売上 合計:</strong> ${totalSales.toLocaleString()}</li>
                <hr>
                <li><strong>限界利益 (全体):</strong> ${contributionMargin.toLocaleString()}</li>
                <li><strong>限界利益率 (全体):</strong> ${(contributionMarginRatio * 100).toFixed(2)}%</li>
                <hr>
                <li><strong>損益分岐点売上高 (全体):</strong> ${isFinite(breakEvenPoint) ? Math.ceil(breakEvenPoint).toLocaleString() : '計算不能'}</li>
            </ul>
        `;
    };

    // --- Initial Load ---
    const entries = getEntries();
    if (entries.length > 0) {
        const { chartData, analysisData } = processDataForDashboard(entries);
        renderChart(chartData);
        renderAnalysis(analysisData);
    } else {
        chartCanvas.parentElement.innerHTML = '<p>表示するデータがありません。入力ページからデータを追加してください。</p>';
        analysisContainer.innerHTML = '<p>分析するデータがありません。</p>';
    }
});
