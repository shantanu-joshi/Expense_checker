
// 1. Get HTML elements
const itemInput = document.getElementById("item");
const amountInput = document.getElementById("amount");
const dateInput = document.getElementById("expenseDate");

const addButton = document.getElementById("addExpense");
const expenseList = document.getElementById("expenseList");
const totalAmount = document.getElementById("totalAmount");

const copyButton = document.getElementById("copyExpenses");
const exportButton = document.getElementById("exportExpenses");
const clearButton = document.getElementById("clearExpenses");

// 2. Store expenses in an array
let expenses = [];

// 3. Set today's date
function setTodayDate() {
    const today = new Date();
    const localDate = new Date(
        today.getTime() - today.getTimezoneOffset() * 60000
    ).toISOString().split("T")[0];

    dateInput.value = localDate;
}

setTodayDate();

// 4. Load saved expenses from Local Storage
function loadExpenses() {
    const savedExpenses = localStorage.getItem("myExpenses");

    if (savedExpenses) {
        try {
            const parsedExpenses = JSON.parse(savedExpenses);

            expenses = Array.isArray(parsedExpenses)
                ? parsedExpenses
                : [];
        } catch {
            expenses = [];
        }
    }

    displayExpenses();
}

// 5. Save expenses in Local Storage
function saveExpenses() {
    localStorage.setItem(
        "myExpenses",
        JSON.stringify(expenses)
    );
}

// 6. Add a new expense
addButton.addEventListener("click", function () {

    const item = itemInput.value.trim();
    const amount = Number(amountInput.value);
    const date = dateInput.value;

    if (item === "" || !Number.isFinite(amount) ||
        amount <= 0 || date === "") {
        alert("Please enter a valid item, amount and date.");
        return;
    }

    const expense = {
        id: crypto.randomUUID(),
        item: item,
        amount: amount,
        date: date
    };

    expenses.push(expense);

    saveExpenses();
    displayExpenses();

    // Clear inputs after adding
    itemInput.value = "";
    amountInput.value = "";
    setTodayDate();

    itemInput.focus();
});

// 7. Display expenses in the table
function displayExpenses() {

    expenseList.replaceChildren();

    let total = 0;

    expenses.forEach(function (expense) {

        total += expense.amount;

        const row = document.createElement("tr");

        const itemCell = document.createElement("td");
        itemCell.textContent = expense.item;

        const amountCell = document.createElement("td");
        amountCell.textContent =
            "₹" + expense.amount.toLocaleString("en-IN");

        const dateCell = document.createElement("td");
        dateCell.textContent = new Date(
            expense.date + "T00:00:00"
        ).toLocaleDateString("en-IN");

        const actionCell = document.createElement("td");

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", function () {
            deleteExpense(expense.id);
        });

        actionCell.appendChild(deleteButton);

        row.appendChild(itemCell);
        row.appendChild(amountCell);
        row.appendChild(dateCell);
        row.appendChild(actionCell);

        expenseList.appendChild(row);
    });

    // Update total
    totalAmount.textContent =
        "₹" + total.toLocaleString("en-IN");
}

// 8. Delete an expense
function deleteExpense(id) {

    expenses = expenses.filter(function (expense) {
        return expense.id !== id;
    });

    saveExpenses();
    displayExpenses();
}

// 9. Copy all expenses
copyButton.addEventListener("click", async function () {

    let text = "MY EXPENSE REPORT\n\n";

    expenses.forEach(function (expense) {
        text += `${expense.item} | ₹${expense.amount} | ${expense.date}\n`;
    });

    const total = expenses.reduce(function (sum, expense) {
        return sum + expense.amount;
    }, 0);

    text += `\nTOTAL: ₹${total}`;

    try {
        await navigator.clipboard.writeText(text);
        alert("Expenses copied successfully!");
    } catch {
        alert("Clipboard access failed. Try opening the app in Chrome.");
    }
});

// 10. Export expenses as CSV
exportButton.addEventListener("click", function () {

    const rows = [
        ["Item", "Amount", "Date"],
        ...expenses.map(expense => [
            expense.item,
            expense.amount,
            expense.date
        ])
    ];

    const csv = rows.map(row =>
        row.map(value =>
            `"${String(value).replace(/"/g, '""')}"`
        ).join(",")
    ).join("\n");

    const blob = new Blob(
        ["\uFEFF" + csv],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "my-expenses.csv";

    link.click();

    URL.revokeObjectURL(url);
});

// 11. Clear all expenses
clearButton.addEventListener("click", function () {

    if (confirm("Are you sure you want to delete all expenses?")) {
        expenses = [];

        saveExpenses();
        displayExpenses();
    }
});

// 12. Load saved data when the app opens
loadExpenses();
