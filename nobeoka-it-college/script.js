document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('kv-form');
    const keyInput = document.getElementById('key');
    const valueInput = document.getElementById('value');
    const dataList = document.getElementById('data-list');

    // Function to load and display data from localStorage
    const loadData = () => {
        dataList.innerHTML = ''; // Clear the list first
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            const value = localStorage.getItem(key);
            const li = document.createElement('li');
            li.textContent = `${key}: ${value}`;
            dataList.appendChild(li);
        }
    };

    // Handle form submission
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const key = keyInput.value.trim();
        const value = valueInput.value.trim();

        if (key && value) {
            localStorage.setItem(key, value);
            keyInput.value = '';
            valueInput.value = '';
            loadData(); // Reload the list to show the new item
        }
    });

    // Initial data load
    loadData();
});
