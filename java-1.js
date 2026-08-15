"use strict";

const STORAGE_KEY = "exper-transactions";
const LEGACY_STORAGE_KEY = "transactions";
const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

const elements = {
  balance: document.getElementById("balance"),
  income: document.getElementById("income-amount"),
  expenses: document.getElementById("expense-amount"),
  form: document.getElementById("transaction-form"),
  description: document.getElementById("description"),
  amount: document.getElementById("amount"),
  category: document.getElementById("category"),
  message: document.getElementById("form-message"),
  list: document.getElementById("transaction-list"),
  empty: document.getElementById("empty-state"),
  count: document.getElementById("transaction-count"),
  search: document.getElementById("search-transactions"),
  typeFilter: document.getElementById("type-filter"),
  clear: document.getElementById("clear-button"),
  export: document.getElementById("export-button")
};

let transactions = loadTransactions();

function loadTransactions() {
  try {
    const savedValue = localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem(LEGACY_STORAGE_KEY) ?? "[]";
    const saved = JSON.parse(savedValue);
    if (!Array.isArray(saved)) throw new Error("Saved data is not a list");
    return saved.filter(isValidTransaction).map(normalizeTransaction);
  } catch (error) {
    showMessage("Saved transactions could not be read. Start with a new entry.");
    return [];
  }
}

function isValidTransaction(item) {
  return item && (typeof item.id === "string" || typeof item.id === "number") && typeof item.description === "string" && Number.isFinite(Number(item.amount));
}

function normalizeTransaction(item) {
  return {
    id: String(item.id),
    description: item.description.slice(0, 80),
    amount: Number(item.amount),
    category: typeof item.category === "string" && item.category ? item.category.slice(0, 40) : "General"
  };
}

function saveTransactions() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
    return true;
  } catch (error) {
    showMessage("Your browser could not save this transaction. Check available storage.");
    return false;
  }
}

function formatCurrency(amount) {
  return currency.format(amount);
}

function showMessage(message) {
  elements.message.textContent = message;
}

function updateSummary() {
  const totals = transactions.reduce((summary, transaction) => {
    summary.balance += transaction.amount;
    if (transaction.amount > 0) summary.income += transaction.amount;
    if (transaction.amount < 0) summary.expenses += transaction.amount;
    return summary;
  }, { balance: 0, income: 0, expenses: 0 });

  elements.balance.textContent = formatCurrency(totals.balance);
  elements.income.textContent = formatCurrency(totals.income);
  elements.expenses.textContent = formatCurrency(Math.abs(totals.expenses));
}

function getVisibleTransactions() {
  const query = elements.search.value.trim().toLocaleLowerCase();
  const type = elements.typeFilter.value;
  return transactions.filter((transaction) => {
    const matchesType = type === "all" || (type === "income" ? transaction.amount > 0 : transaction.amount < 0);
    const searchable = `${transaction.description} ${transaction.category}`.toLocaleLowerCase();
    return matchesType && searchable.includes(query);
  }).slice().reverse();
}

function createTransactionElement(transaction) {
  const item = document.createElement("li");
  const type = transaction.amount > 0 ? "income" : "expense";
  item.className = `transaction ${type}`;

  const main = document.createElement("div");
  main.className = "transaction-main";
  const description = document.createElement("span");
  description.className = "transaction-description";
  description.textContent = transaction.description;
  const category = document.createElement("span");
  category.className = "transaction-category";
  category.textContent = transaction.category;
  main.append(description, category);

  const side = document.createElement("div");
  side.className = "transaction-side";
  const amount = document.createElement("span");
  amount.className = "transaction-amount";
  amount.textContent = formatCurrency(transaction.amount);
  const remove = document.createElement("button");
  remove.className = "delete-button";
  remove.type = "button";
  remove.textContent = "×";
  remove.setAttribute("aria-label", `Delete ${transaction.description}`);
  remove.addEventListener("click", () => removeTransaction(transaction.id));
  side.append(amount, remove);
  item.append(main, side);
  return item;
}

function renderTransactions() {
  const visible = getVisibleTransactions();
  elements.list.replaceChildren(...visible.map(createTransactionElement));
  const hasTransactions = transactions.length > 0;
  elements.empty.hidden = visible.length > 0;
  elements.empty.textContent = hasTransactions ? "No transactions match your search or filter." : "Add your first income or expense to see it here.";
  elements.count.textContent = `${transactions.length} transaction${transactions.length === 1 ? "" : "s"} saved`;
  elements.clear.hidden = !hasTransactions;
  elements.export.disabled = !hasTransactions;
}

function addTransaction(event) {
  event.preventDefault();
  showMessage("");
  const description = elements.description.value.trim();
  const amount = Number(elements.amount.value);
  if (!description) return showMessage("Enter a description for this transaction.");
  if (!Number.isFinite(amount) || amount === 0) return showMessage("Enter an amount other than zero.");

  const transaction = { id: window.crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}`, description, amount, category: elements.category.value };
  transactions.push(transaction);
  if (!saveTransactions()) {
    transactions.pop();
    return;
  }
  elements.form.reset();
  updateSummary();
  renderTransactions();
  elements.description.focus();
}

function removeTransaction(id) {
  const nextTransactions = transactions.filter((transaction) => transaction.id !== id);
  if (nextTransactions.length === transactions.length) return;
  const original = transactions;
  transactions = nextTransactions;
  if (!saveTransactions()) {
    transactions = original;
    return;
  }
  updateSummary();
  renderTransactions();
}

function clearTransactions() {
  if (!transactions.length || !window.confirm("Clear all saved transactions? This cannot be undone.")) return;
  const original = transactions;
  transactions = [];
  if (!saveTransactions()) {
    transactions = original;
    return;
  }
  updateSummary();
  renderTransactions();
}

function exportTransactions() {
  const file = new Blob([JSON.stringify(transactions, null, 2)], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = "exper-transactions.json";
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(link.href);
}

elements.form.addEventListener("submit", addTransaction);
elements.search.addEventListener("input", renderTransactions);
elements.typeFilter.addEventListener("change", renderTransactions);
elements.clear.addEventListener("click", clearTransactions);
elements.export.addEventListener("click", exportTransactions);
updateSummary();
renderTransactions();
