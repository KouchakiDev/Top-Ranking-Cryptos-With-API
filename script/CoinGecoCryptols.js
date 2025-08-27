let coinsData = [];
let sortConfig = { key: null, direction: 'asc' }; // وضعیت مرتب‌سازی

async function getTopCoinsByVolume() {
    const url = "https://api.coingecko.com/api/v3/coins/markets" +
        "?vs_currency=usd" +
        "&order=market_cap_rank" +
        "&per_page=100" +
        "&page=1" +
        "&sparkline=false";

    try {
        const response = await fetch(url);
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

        coinsData = await response.json();
        renderTable(coinsData);

    } catch (error) {
        console.error("Error fetching data from CoinGecko:", error);
        document.querySelector("#coinsTable tbody").innerHTML =
            `<tr><td colspan="7"> Error to get Data  </td></tr>`;
    }
}

function renderTable(data) {
    const tbody = document.querySelector("#coinsTable tbody");
    tbody.innerHTML = "";

    data.forEach((coin) => {
        const change = coin.price_change_percentage_24h;
        let changeColor = "gray";
        if (change > 0) changeColor = "green";
        else if (change < 0) changeColor = "red";

        const row = document.createElement("tr");
        row.innerHTML = `
            <td>${coin.market_cap_rank}</td>
            <td><img src="${coin.image}" alt="${coin.name}" width="24" height="24"></td>
            <td>${coin.name}</td>
            <td>${coin.symbol.toUpperCase()}</td>
            <td>$${coin.current_price < 1 ? coin.current_price.toFixed(6) : coin.current_price.toLocaleString()}</td>
            <td style="color:${changeColor}; font-weight:bold;">
                ${(change > 0 ? "+" : "") + change.toFixed(2)}%
            </td>
            <td>$${coin.total_volume.toLocaleString()}</td>
        `;
        tbody.appendChild(row);
    });
}

// فیلتر کردن جدول با سرچ
document.querySelector("#searchBox").addEventListener("input", (e) => {
    const searchText = e.target.value.toLowerCase();
    const filtered = coinsData.filter(coin =>
        coin.name.toLowerCase().includes(searchText) ||
        coin.symbol.toLowerCase().includes(searchText)
    );
    renderTable(filtered);
});

// رویداد کلیک روی سرستون‌ها
document.querySelectorAll("#coinsTable th").forEach((th, index) => {
    th.addEventListener("click", () => {
        let key;
        switch (index) {
            case 0: key = "rank"; break; // رتبه
            case 2: key = "name"; break;
            case 3: key = "symbol"; break;
            case 4: key = "current_price"; break;
            case 5: key = "price_change_percentage_24h"; break;
            case 6: key = "total_volume"; break;
            default: return;
        }

        // تعیین جهت مرتب‌سازی
        if (sortConfig.key === key) {
            sortConfig.direction = sortConfig.direction === 'asc' ? 'desc' : 'asc';
        } else {
            sortConfig.key = key;
            sortConfig.direction = 'asc';
        }

        // مرتب‌سازی
        const sortedData = [...coinsData].sort((a, b) => {
            let valA = key === "rank" ? coinsData.indexOf(a) : a[key];
            let valB = key === "rank" ? coinsData.indexOf(b) : b[key];

            if (typeof valA === "string") {
                valA = valA.toLowerCase();
                valB = valB.toLowerCase();
            }

            if (valA < valB) return sortConfig.direction === 'asc' ? -1 : 1;
            if (valA > valB) return sortConfig.direction === 'asc' ? 1 : -1;
            return 0;
        });

        renderTable(sortedData);
    });
});

// اجرای اولیه
getTopCoinsByVolume();
setInterval(getTopCoinsByVolume, 300000);
