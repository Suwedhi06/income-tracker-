
// Get HTML elements
const transactionForm = document.getElementById("transactionForm");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");

const transactionList = document.getElementById("transactionList");
const totalIncome = document.getElementById("totalIncome");
const totalExpense = document.getElementById("totalExpense");
const balance = document.getElementById("balance");
const filterInput = document.getElementById("filter");
const emptyMessage = document.getElementById("emptyMessage");

// Display today's date
document.getElementById("todayDate").textContent =
    new Date().toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });

// Set today's date in the form
function getTodayDate() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

dateInput.value = getTodayDate();
dateInput.max = getTodayDate();

// Load saved transactions from Local Storage
let transactions = [];

try {
    const savedTransactions = localStorage.getItem("myTransactions");
    transactions = savedTransactions
        ? JSON.parse(savedTransactions)
        : [];

    if (!Array.isArray(transactions)) {
        transactions = [];
    }
} catch (error) {
    transactions = [];
}

// Save transactions in Local Storage
function saveTransactions() {
    localStorage.setItem(
        "myTransactions",
        JSON.stringify(transactions)
    );
}

// Format amount as Indian currency
function formatCurrency(amount) {
    return Number(amount).toLocaleString("en-IN", {
        style: "currency",
        currency: "INR"
    });
}

// Add new transaction
transactionForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const description = descriptionInput.value.trim();
    const amount = Number(amountInput.value);
    const type = typeInput.value;
    const category = categoryInput.value;
    const date = dateInput.value;

    // Validate input
    if (!description || description.length > 60) {
        alert("Please enter a valid description.");
        return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
        alert("Please enter an amount greater than zero.");
        return;
    }

    if (!date || date > getTodayDate()) {
        alert("Please select a valid date.");
        return;
    }

    // Create transaction object
    const transaction = {
        id: Date.now().toString() + Math.random().toString(16).slice(2),
        description: description,
        amount: amount,
        type: type,
        category: category,
        date: date
    };

    // Add transaction to array
    transactions.push(transaction);

    // Save and update dashboard
    saveTransactions();
    updateDashboard();

    // Clear form
    transactionForm.reset();
    dateInput.value = getTodayDate();

    alert("Transaction added successfully!");
});

// Update dashboard
function updateDashboard() {

    let income = 0;
    let expense = 0;

    // Calculate income and expenses
    transactions.forEach(function(transaction) {

        if (transaction.type === "income") {
            income += Number(transaction.amount);
        } else if (transaction.type === "expense") {
            expense += Number(transaction.amount);
        }

    });

    // Calculate balance
    const currentBalance = income - expense;

    // Display summary
    totalIncome.textContent = formatCurrency(income);
    totalExpense.textContent = formatCurrency(expense);
    balance.textContent = formatCurrency(currentBalance);

    // Display transaction history
    displayTransactions();
}

// Display transactions
function displayTransactions() {

    transactionList.replaceChildren();

    const selectedFilter = filterInput.value;

    // Apply filter
    const filteredTransactions = transactions.filter(function(transaction) {

        return selectedFilter === "all" ||
               transaction.type === selectedFilter;

    });

    // Show empty message
    if (filteredTransactions.length === 0) {
        emptyMessage.style.display = "block";
        emptyMessage.textContent = transactions.length === 0
            ? "No transactions yet. Add your first transaction!"
            : "No transactions found for this filter.";
        return;
    }

    emptyMessage.style.display = "none";

    // Display latest transactions first
    const sortedTransactions = [...filteredTransactions].reverse();

    sortedTransactions.forEach(function(transaction) {

        const row = document.createElement("tr");

        const descriptionCell = document.createElement("td");
        descriptionCell.textContent = transaction.description;

        const categoryCell = document.createElement("td");
        categoryCell.textContent = transaction.category;

        const dateCell = document.createElement("td");
        const dateParts = transaction.date.split("-");
        dateCell.textContent =
            `${dateParts[2]}-${dateParts[1]}-${dateParts[0]}`;

        const typeCell = document.createElement("td");
        typeCell.textContent =
            transaction.type.charAt(0).toUpperCase() +
            transaction.type.slice(1);

        typeCell.className = transaction.type === "income"
            ? "income-text"
            : "expense-text";

        const amountCell = document.createElement("td");
        const sign = transaction.type === "income" ? "+" : "-";

        amountCell.textContent =
            sign + formatCurrency(transaction.amount);

        amountCell.className = typeCell.className;

        // Delete button
        const actionCell = document.createElement("td");
        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";
        deleteButton.type = "button";

        deleteButton.addEventListener("click", function() {
            deleteTransaction(transaction.id);
        });

        actionCell.appendChild(deleteButton);

        // Add cells to row
        row.appendChild(descriptionCell);
        row.appendChild(categoryCell);
        row.appendChild(dateCell);
        row.appendChild(typeCell);
        row.appendChild(amountCell);
        row.appendChild(actionCell);

        transactionList.appendChild(row);

    });
}

// Delete transaction
function deleteTransaction(id) {

    const confirmation = confirm(
        "Are you sure you want to delete this transaction?"
    );

    if (!confirmation) {
        return;
    }

    transactions = transactions.filter(function(transaction) {
        return transaction.id !== id;
    });

    saveTransactions();
    updateDashboard();

}

// Filter transactions
filterInput.addEventListener("change", function() {
    displayTransactions();
});

// Display saved data when page loads
updateDashboard();
