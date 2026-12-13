
// ======================================
// PERSONAL EXPENSE TRACKER
// ======================================

// 1. Get HTML Elements

const transactionForm = document.getElementById("transactionForm");

const typeInput = document.getElementById("type");
const amountInput = document.getElementById("amount");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");
const descriptionInput = document.getElementById("description");

const balanceElement = document.getElementById("balance");
const incomeElement = document.getElementById("income");
const expenseElement = document.getElementById("expense");

const transactionList = document.getElementById("transactionList");
const transactionCount = document.getElementById("transactionCount");

const addTransactionBtn = document.getElementById("addTransactionBtn");

// Monthly Summary Elements

const monthFilter = document.getElementById("monthFilter");

const monthlyIncomeElement =
    document.getElementById("monthlyIncome");

const monthlyExpenseElement =
    document.getElementById("monthlyExpense");

const monthlySavingsElement =
    document.getElementById("monthlySavings");

const savingsRateElement =
    document.getElementById("savingsRate");

const categoryBreakdown =
    document.getElementById("categoryBreakdown");

// Transaction Filter Elements

const transactionMonth =
    document.getElementById("transactionMonth");

const clearFilter =
    document.getElementById("clearFilter");

// 2. Load Transactions from Local Storage

let transactions = JSON.parse(
    localStorage.getItem("transactions")
) || [];


// 3. Create Chart Variables

let incomeExpenseChart;
let categoryChart;


// 4. Set Today's Date

dateInput.value = new Date().toLocaleDateString("en-CA");


// 5. Format Currency

function formatCurrency(amount) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2
    }).format(amount);
}


// 6. Save Data to Local Storage

function saveTransactions() {
    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );
}


// 7. Calculate Financial Summary

function updateSummary() {

    let totalIncome = 0;
    let totalExpenses = 0;

    transactions.forEach(function (transaction) {

        if (transaction.type === "income") {
            totalIncome += transaction.amount;
        } else {
            totalExpenses += transaction.amount;
        }

    });

    const balance = totalIncome - totalExpenses;

    balanceElement.textContent = formatCurrency(balance);
    incomeElement.textContent = formatCurrency(totalIncome);
    expenseElement.textContent = formatCurrency(totalExpenses);
}

// 8. Display Transactions

function displayTransactions() {

    transactionList.innerHTML = "";

    transactionCount.textContent =
        `${transactions.length} Transactions`;

    if (transactions.length === 0) {

        const emptyMessage = document.createElement("p");
        emptyMessage.textContent = "No transactions yet.";

        transactionList.appendChild(emptyMessage);
        return;
    }

    // Filter transactions by selected month

    const selectedMonth = transactionMonth.value;

    const filteredTransactions = transactions
        .filter(function (transaction) {

            if (!selectedMonth) {
                return true;
            }

            return transaction.date.startsWith(selectedMonth);

        })
        .sort(function (a, b) {

            return b.date.localeCompare(a.date) || b.id - a.id;

        });

    filteredTransactions.forEach(function (transaction) {

        const item = document.createElement("div");
        item.className = "transaction-item";

        const info = document.createElement("div");
        info.className = "transaction-info";

        const title = document.createElement("h4");
        title.textContent = transaction.description;

        const details = document.createElement("p");
        details.textContent =
            `${transaction.category} • ${transaction.date}`;

        info.appendChild(title);
        info.appendChild(details);

        const actions = document.createElement("div");
        actions.className = "transaction-actions";

        const amount = document.createElement("span");

        amount.className = transaction.type === "income"
            ? "transaction-amount income-text"
            : "transaction-amount expense-text";

        const sign = transaction.type === "income" ? "+" : "-";

        amount.textContent =
            sign + formatCurrency(transaction.amount);

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", function () {
            deleteTransaction(transaction.id);
        });

        actions.appendChild(amount);
        actions.appendChild(deleteButton);

        item.appendChild(info);
        item.appendChild(actions);

        transactionList.appendChild(item);

    });
}


// 9. Add New Transaction

transactionForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const amount = Number(amountInput.value);

    if (!Number.isFinite(amount) || amount <= 0) {
        alert("Please enter a valid amount.");
        return;
    }

    const transaction = {

        id: Date.now(),

        type: typeInput.value,

        amount: amount,

        category: categoryInput.value,

        date: dateInput.value,

        description: descriptionInput.value.trim()

    };

    if (!transaction.description || !transaction.date) {
        alert("Please complete all fields.");
        return;
    }

    transactions.push(transaction);
    localStorage.setItem("transactions", JSON.stringify(transactions));

    saveTransactions();

    refreshDashboard();

    transactionForm.reset();

    dateInput.value = new Date().toLocaleDateString("en-CA");

    alert("Transaction added successfully!");

});


// 10. Delete Transaction

function deleteTransaction(id) {

    const confirmed = confirm(
        "Are you sure you want to delete this transaction?"
    );

    if (!confirmed) return;

    transactions = transactions.filter(function (transaction) {
        return transaction.id !== id;
    });

    saveTransactions();

    refreshDashboard();
}


// 11. Generate Monthly Chart Data

function getMonthlyData() {

    const months = [];

    for (let i = 5; i >= 0; i--) {

        const date = new Date();

        date.setDate(1);
        date.setMonth(date.getMonth() - i);

        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");

        months.push({
            key: `${year}-${month}`,
            label: date.toLocaleString("en-IN", {
                month: "short"
            }),
            income: 0,
            expense: 0
        });
    }

    transactions.forEach(function (transaction) {

        const month = months.find(function (item) {
            return item.key === transaction.date.slice(0, 7);
        });

        if (!month) return;

        if (transaction.type === "income") {
            month.income += transaction.amount;
        } else {
            month.expense += transaction.amount;
        }

    });

    return months;
}


// 12. Initialize and Update Charts

function updateCharts() {

    const monthlyData = getMonthlyData();

    const incomeData = monthlyData.map(item => item.income);
    const expenseData = monthlyData.map(item => item.expense);
    const monthLabels = monthlyData.map(item => item.label);

    // Bar Chart

    if (!incomeExpenseChart) {

        incomeExpenseChart = new Chart(
            document.getElementById("incomeExpenseChart"),
            {
                type: "bar",

                data: {
                    labels: monthLabels,

                    datasets: [
                        {
                            label: "Income",
                            data: incomeData,
                            backgroundColor: "#7c5cff",
                            borderRadius: 5
                        },
                        {
                            label: "Expenses",
                            data: expenseData,
                            backgroundColor: "#ff6384",
                            borderRadius: 5
                        }
                    ]
                },

                options: {
                    responsive: true,
                    maintainAspectRatio: false,

                    plugins: {
                        legend: {
                            labels: {
                                color: "#c5c1d3",
                                usePointStyle: true,
                                pointStyle: "circle",
                                padding: 20,
                                font: {
                                    family: "Inter",
                                    size: 11
                                }
                            }
                        },

                        tooltip: {
                            backgroundColor: "#252332",
                            titleColor: "#ffffff",
                            bodyColor: "#d1cde0",
                            borderColor: "#49445f",
                            borderWidth: 1,
                            padding: 12,
                            cornerRadius: 10
                        }
                    },

                    scales: {
                        x: {
                            ticks: { color: "#a1a5b3" },
                            grid: { display: false }
                        },

                        y: {
                            beginAtZero: true,
                            ticks: { color: "#a1a5b3" },
                            grid: { color: "#292d38" }
                        }
                    }
                }
            }
        );

    } else {

        incomeExpenseChart.data.labels = monthLabels;
        incomeExpenseChart.data.datasets[0].data = incomeData;
        incomeExpenseChart.data.datasets[1].data = expenseData;

        incomeExpenseChart.update();
    }



    // Doughnut Chart

    const categories = {};

    transactions.forEach(function (transaction) {
        if (transaction.type === "expense") {
            categories[transaction.category] =
                (categories[transaction.category] || 0) +
                transaction.amount;
        }
    });

    // Convert object into arrays
    const categoryLabels = Object.keys(categories);
    const categoryAmounts = Object.values(categories);

    if (!categoryChart) {

        categoryChart = new Chart(
            document.getElementById("categoryChart"),
            {
                type: "doughnut",

                data: {
                    labels: categoryLabels,

                    datasets: [{
                        data: categoryAmounts,

                        backgroundColor: [
                            "#a78bfa",
                            "#c4f56a",
                            "#82e6b0",
                            "#ff8295",
                            "#f9b86b",
                            "#70c7ff",
                            "#f08ad5",
                            "#888899"
                        ],

                        borderWidth: 0,
                        hoverOffset: 10,
                        borderRadius: 6,
                        spacing: 4
                    }]
                },

                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    cutout: "72%",

                    plugins: {
                        legend: {
                            position: "bottom",

                            labels: {
                                color: "#c5c1d3",
                                usePointStyle: true,
                                pointStyle: "circle",
                                padding: 18,

                                font: {
                                    family: "Inter",
                                    size: 11
                                }
                            }
                        },

                        tooltip: {
                            backgroundColor: "#252332",
                            titleColor: "#ffffff",
                            bodyColor: "#d1cde0",
                            borderColor: "#49445f",
                            borderWidth: 1,
                            padding: 12,
                            cornerRadius: 10
                        }
                    }
                }
            }
        );

    } else {

        // Update existing chart
        categoryChart.data.labels = categoryLabels;
        categoryChart.data.datasets[0].data = categoryAmounts;
        categoryChart.update();

    }

}




// 14. Add Transaction Button

addTransactionBtn.addEventListener("click", function() {

    transactionForm.scrollIntoView({
        behavior: "smooth"
    });

    amountInput.focus();

});


// ======================================
// MONTHLY FINANCIAL SUMMARY
// ======================================

function updateMonthlySummary() {

    // Get selected month
    const selectedMonth = monthFilter.value;

    // Filter transactions by selected month
    const monthlyTransactions = transactions.filter(
        function (transaction) {
            return transaction.date.startsWith(selectedMonth);
        }
    );

    let monthlyIncome = 0;
    let monthlyExpense = 0;

    const categoryTotals = {};

    // Calculate income, expenses and categories
    monthlyTransactions.forEach(function (transaction) {

        if (transaction.type === "income") {

            monthlyIncome += transaction.amount;

        } else {

            monthlyExpense += transaction.amount;

            categoryTotals[transaction.category] =
                (categoryTotals[transaction.category] || 0) +
                transaction.amount;

        }

    });

    // Calculate savings
    const savings = monthlyIncome - monthlyExpense;

    // Calculate savings percentage
    const savingsRate = monthlyIncome > 0
        ? (savings / monthlyIncome) * 100
        : 0;

    // Update HTML
    monthlyIncomeElement.textContent =
        formatCurrency(monthlyIncome);

    monthlyExpenseElement.textContent =
        formatCurrency(monthlyExpense);

    monthlySavingsElement.textContent =
        formatCurrency(savings);

    savingsRateElement.textContent =
        savingsRate.toFixed(1) + "%";

    // Update category breakdown
    displayCategoryBreakdown(categoryTotals, monthlyExpense);

}


// ======================================
// DISPLAY CATEGORY BREAKDOWN
// ======================================

function displayCategoryBreakdown(categories, totalExpense) {

    categoryBreakdown.innerHTML = "";

    const categoryEntries = Object.entries(categories)
        .sort(function (a, b) {
            return b[1] - a[1];
        });

    if (categoryEntries.length === 0) {

        const message = document.createElement("p");

        message.textContent = "No expenses for this month.";

        categoryBreakdown.appendChild(message);

        return;
    }

    categoryEntries.forEach(function (entry) {

        const category = entry[0];
        const amount = entry[1];

        const percentage = totalExpense > 0
            ? (amount / totalExpense) * 100
            : 0;

        const item = document.createElement("div");
        item.className = "category-item";

        const details = document.createElement("div");
        details.className = "category-details";

        const name = document.createElement("span");
        name.textContent = category;

        const value = document.createElement("span");

        value.textContent =
            `${formatCurrency(amount)} (${percentage.toFixed(1)}%)`;

        details.appendChild(name);
        details.appendChild(value);

        const progress = document.createElement("div");
        progress.className = "category-progress";

        const bar = document.createElement("div");
        bar.className = "category-progress-bar";

        bar.style.width = percentage + "%";

        progress.appendChild(bar);

        item.appendChild(details);
        item.appendChild(progress);

        categoryBreakdown.appendChild(item);

    });

}

// Monthly Summary Filter

monthFilter.value = dateInput.value.slice(0, 7);

monthFilter.addEventListener("change", function () {

    updateMonthlySummary();

});


// Transaction Filter

transactionMonth.addEventListener("change", function () {

    displayTransactions();

});


// Clear Transaction Filter

clearFilter.addEventListener("click", function () {

    transactionMonth.value = "";

    displayTransactions();

});

// Sidebar Navigation

const navLinks = document.querySelectorAll(".nav-link");

navLinks.forEach(function(link) {

    link.addEventListener("click", function() {

        navLinks.forEach(function(item) {
            item.classList.remove("active");
        });

        this.classList.add("active");

    });

});

//reset transection button working code

const resetTransactionsBtn = document.getElementById("resetTransactionsBtn");

resetTransactionsBtn.addEventListener("click", function() {

    const confirmReset = confirm(
        "Are you sure you want to delete all transactions?"
    );

    if (confirmReset) {

        transactions = [];

        localStorage.removeItem("transactions");

        refreshDashboard();

        alert("All transactions have been reset!");
    }

});



// Refresh Complete Dashboard

function refreshDashboard() {

    updateSummary();

    displayTransactions();

    updateCharts();

    updateMonthlySummary();

}

refreshDashboard();