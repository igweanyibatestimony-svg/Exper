const balanceEl = document.getElementById("balance"); // FIXED
const incomeAmountEl = document.getElementById("income-amount"); // FIXED
const expenseAmountEl = document.getElementById("expense-amount"); // FIXED
const transactionListEl = document.getElementById("transaction-list"); // FIXED
const transactionformEl = document.getElementById("transaction-form"); // FIXED
const descriptionEl = document.getElementById("description"); // FIXED
const amountEl = document.getElementById("amount"); // FIXED

let transactions = JSON.parse(localStorage.getItem("transactions")) || []; // FIXED
transactionformEl.addEventListener("submit", addTransaction); // FIXED

function addTransaction(e) {
    e.preventDefault();

    const description = descriptionEl.value.trim();
    const amount = parseFloat(amountEl.value);

    // FIX: Push a new object into the array
    transactions.push({
        id: Date.now(),
        description,
        amount
    });

    localStorage.setItem("transactions", JSON.stringify(transactions)); // FIXED

    updateTransactionList();
    updateSummary();
    transactionformEl.reset();
}

function updateTransactionList() {
    transactionListEl.innerHTML = '';

    const sortedTransactions = [...transactions].reverse();

    sortedTransactions.forEach((transaction) => {
        // FIX: The variable name here should be 'element', not 'transactionListEl'
        const element = createTransactionElement(transaction);
        // FIX: Append the created element to the actual list element
        transactionListEl.appendChild(element); 
    });
}

function createTransactionElement(transaction) {
    const li = document.createElement("li");
    li.classList.add("transaction");
    li.classList.add(transaction.amount > 0 ? "income" : "expense");
    li.innerHTML = `
        <span>${transaction.description}</span>
        <span>
            ${formatCurrency(transaction.amount)}
            <button class="delete-btn" onclick="removeTransaction('${transaction.id}')">x</button>
        </span>
    `;
    return li;
}

function updateSummary() {
    // FIX: Use parentheses for reduce
    const balance = transactions.reduce((acc, transaction) => acc + transaction.amount, 0); 
    
    // FIX: Filter for income (amount > 0) AND reduce the result
    const income = transactions
        .filter(transaction => transaction.amount > 0)
        .reduce((acc, transaction) => acc + transaction.amount, 0);

    // FIX: Filter for expenses (amount < 0) AND reduce the result
    const expenses = transactions
        .filter(transaction => transaction.amount < 0)
        .reduce((acc, transaction) => acc + transaction.amount, 0); // Note: expenses will be negative here

    balanceEl.textContent = formatCurrency(balance);
    // Display income as positive
    incomeAmountEl.textContent = formatCurrency(income); 
    // Display expenses as positive (using Math.abs)
    expenseAmountEl.textContent = formatCurrency(Math.abs(expenses)); 
}

function formatCurrency(number) {
    // FIX: Use parentheses for Intl.NumberFormat constructor call
    return new Intl.NumberFormat("en-us", 
        {
            style: "currency",
            currency: "USD", // Corrected the typo from "USO" to "USD"
        }
    ).format(number);
}

function removeTransaction(id) { // This function should be 'removeTransaction' (lowercase 't') to match the onclick call
    // FIX: Use parentheses for filter and compare IDs correctly
    transactions = transactions.filter(transaction => transaction.id !== id);
    
    localStorage.setItem("transactions", JSON.stringify(transactions));
    updateTransactionList();
    updateSummary();
}

// Initial calls to populate the list and summary on page load
updateTransactionList();
updateSummary();
