
// Get HTML elements
const transactionForm = document.getElementById("transactionForm");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");
const transactionList = document.getElementById("transactionList");
const errorMessage = document.getElementById("errorMessage");

// Get summary elements
const totalIncomeElement = document.getElementById("totalIncome");
const totalExpenseElement = document.getElementById("totalExpense");
const balanceElement = document.getElementById("balance");

// Load saved transactions
let transactions = JSON.parse(
    localStorage.getItem("transactions") || "[]"
);

// Set today's date automatically
dateInput.value = new Date().toLocaleDateString("en-CA");

// Format amount in Indian Rupees
const formatMoney = (amount) => {
    return amount.toLocaleString("en-IN", {
        style: "currency",
        currency: "INR"
    });
};

// Save transactions in localStorage
function saveTransactions() {
    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );
}

// Add a new transaction
transactionForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const description = descriptionInput.value.trim();
    const amount = Number(amountInput.value);
    const type = typeInput.value;
    const category = categoryInput.value;
    const date = dateInput.value;

    // Validate input
    if (
        !description ||
        !amountInput.value ||
        !type ||
        !category ||
        !date
    ) {
        errorMessage.textContent = "Please fill in all fields.";
        return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
        errorMessage.textContent = "Amount must be greater than zero.";
        return;
    }

    // Create transaction object
    const transaction = {
        id: Date.now() + Math.random(),
        description,
        amount,
        type,
        category,
        date
    };

    // Add transaction
    transactions.push(transaction);

    // Save and update
    saveTransactions();
    updateDashboard();

    // Clear form
    transactionForm.reset();
    dateInput.value = new Date().toLocaleDateString("en-CA");
    errorMessage.textContent = "";
});

// Update dashboard
function updateDashboard() {

    let totalIncome = 0;
    let totalExpense = 0;

    transactions.forEach((transaction) => {

        if (transaction.type === "income") {
            totalIncome += transaction.amount;
        } else {
            totalExpense += transaction.amount;
        }

    });

    const balance = totalIncome - totalExpense;

    // Update summary cards
    totalIncomeElement.textContent = formatMoney(totalIncome);
    totalExpenseElement.textContent = formatMoney(totalExpense);
    balanceElement.textContent = formatMoney(balance);

    // Display transactions
    displayTransactions();
}

// Display transaction history
function displayTransactions() {

    transactionList.innerHTML = "";

    // Empty state
    if (transactions.length === 0) {

        transactionList.innerHTML = `
            <p class="empty-message">
                No transactions yet.
                Add your first transaction!
            </p>
        `;

        return;
    }

    // Show newest transaction first
    const sortedTransactions = [...transactions].reverse();

    sortedTransactions.forEach((transaction) => {

        const item = document.createElement("div");
        item.className = "transaction-item";

        const isIncome = transaction.type === "income";

        const amountClass = isIncome
            ? "income-text"
            : "expense-text";

        const sign = isIncome ? "+" : "-";

        item.innerHTML = `
            <div class="transaction-details">
                <h3>${escapeHTML(transaction.description)}</h3>
                <p>
                    ${escapeHTML(transaction.category)}
                    | ${escapeHTML(transaction.date)}
                </p>
            </div>

            <div class="transaction-right">
                <span class="transaction-amount ${amountClass}">
                    ${sign}${formatMoney(transaction.amount)}
                </span>

                <button
                    class="delete-btn"
                    data-id="${transaction.id}"
                    type="button"
                    aria-label="Delete ${escapeHTML(transaction.description)}"
                >
                    Delete
                </button>
            </div>
        `;

        transactionList.appendChild(item);

    });
}

// Protect displayed text from HTML injection
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, (character) => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[character];
    });
}

// Delete transaction
transactionList.addEventListener("click", function(event) {

    if (!event.target.classList.contains("delete-btn")) {
        return;
    }

    const transactionId = Number(event.target.dataset.id);

    transactions = transactions.filter(
        (transaction) => transaction.id !== transactionId
    );

    saveTransactions();
    updateDashboard();

});

// Display saved data when the page opens
updateDashboard();
