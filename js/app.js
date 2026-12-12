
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
