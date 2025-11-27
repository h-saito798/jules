document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('costs-sales-form');
    const fixedCostInput = document.getElementById('fixed-cost');
    const variableCostInput = document.getElementById('variable-cost');
    const salesInput = document.getElementById('sales');
    const dataList = document.getElementById('data-list');

    // Function to load and display data from localStorage
    const loadData = () => {
        dataList.innerHTML = ''; // Clear the list first
        const keys = Object.keys(localStorage).sort().reverse(); // Sort keys to show newest first

        for (const key of keys) {
            // We can add a simple check to only parse keys that are timestamps (or our data prefix)
            // For now, we assume all keys are for this app.
            try {
                const data = JSON.parse(localStorage.getItem(key));
                if (data && typeof data === 'object' && 'fixedCost' in data) {
                    const li = document.createElement('li');
                    const date = new Date(parseInt(key)).toLocaleString();
                    li.innerHTML = `
                        <strong>${date}</strong><br>
                        固定費: ${data.fixedCost.toLocaleString()}<br>
                        変動費: ${data.variableCost.toLocaleString()}<br>
                        売上: ${data.sales.toLocaleString()}
                    `;
                    dataList.appendChild(li);
                }
            } catch (error) {
                console.error('Error parsing localStorage data:', error);
                // Could be old data from the previous version, so we skip it.
            }
        }
    };

    // Handle form submission
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const fixedCost = fixedCostInput.value;
        const variableCost = variableCostInput.value;
        const sales = salesInput.value;

        if (fixedCost && variableCost && sales) {
            const timestamp = Date.now().toString();
            const data = {
                fixedCost: Number(fixedCost),
                variableCost: Number(variableCost),
                sales: Number(sales),
            };

            localStorage.setItem(timestamp, JSON.stringify(data));

            // Clear the form
            form.reset();

            // Reload the list to show the new item
            loadData();
        }
    });

    // Initial data load
    loadData();
});
