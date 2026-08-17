const expenseList = document.getElementById("expenseList");
const expenseForm = document.getElementById("expenseForm");

let expenses = [];

// Load expenses from LocalStorage
try {
    const savedExpenses = localStorage.getItem("expenses");

    if (savedExpenses) {
        expenses = JSON.parse(savedExpenses);
    }
} catch (error) {
    console.log("Error loading expenses:", error);
}


// Save expenses to LocalStorage
function saveExpenses() {
    try {
        localStorage.setItem("expenses", JSON.stringify(expenses));
    } catch (error) {
        console.log("Error saving expenses:", error);
    }
}


// Display expenses
function displayExpenses() {

    const searchText = document.getElementById("search").value.toLowerCase();
    const selectedCategory =
        document.getElementById("filterCategory").value;
    const sortType =
        document.getElementById("sortExpenses").value;

    let filteredExpenses = expenses.filter(function(expense) {

        const matchesSearch = expense.title
            .toLowerCase()
            .includes(searchText);

        const matchesCategory =
            selectedCategory === "All" ||
            expense.category === selectedCategory;

        return matchesSearch && matchesCategory;
    });


    // Sorting
    if (sortType === "newest") {
        filteredExpenses.sort(function(a, b) {
            return new Date(b.date) - new Date(a.date);
        });
    }

    if (sortType === "oldest") {
        filteredExpenses.sort(function(a, b) {
            return new Date(a.date) - new Date(b.date);
        });
    }

    if (sortType === "highest") {
        filteredExpenses.sort(function(a, b) {
            return Number(b.amount) - Number(a.amount);
        });
    }

    if (sortType === "lowest") {
        filteredExpenses.sort(function(a, b) {
            return Number(a.amount) - Number(b.amount);
        });
    }


    // Create HTML
    const expenseHTML = filteredExpenses.map(function(expense) {

        const originalIndex = expenses.indexOf(expense);

        return `
           <div class="expense-card">
                <h3>${expense.title}</h3>
                <p>Amount: ${expense.amount}</p>
                <p>Category: ${expense.category}</p>
                <p>Date: ${expense.date}</p>

                <button onclick="deleteExpense(${originalIndex})">
                    Delete
                </button>
            </div>
        `;
    });

    expenseList.innerHTML = expenseHTML.join("");
}


// Delete expense
function deleteExpense(index) {

    expenses.splice(index, 1);

    saveExpenses();

    displayExpenses();
    updateSummary();
}


// Update summary
function updateSummary() {

    const total = expenses.reduce(function(sum, expense) {
        return sum + Number(expense.amount);
    }, 0);

    const count = expenses.length;

    const highest = expenses.reduce(function(max, expense) {
        return Math.max(max, Number(expense.amount));
    }, 0);


    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();

    const currentMonthTotal = expenses.reduce(function(sum, expense) {

        const expenseDate = new Date(expense.date);

        if (
            expenseDate.getMonth() === currentMonth &&
            expenseDate.getFullYear() === currentYear
        ) {
            return sum + Number(expense.amount);
        }

        return sum;

    }, 0);


    document.getElementById("totalExpenses").textContent = total;
    document.getElementById("expenseCount").textContent = count;
    document.getElementById("highestExpense").textContent = highest;

    document.getElementById("currentMonthExpenses").textContent =
        currentMonthTotal;
}


// Motivational quote
async function loadQuote() {
    try {
        const response = await fetch("https://dummyjson.com/quotes/random");

        if (!response.ok) {
            throw new Error("Failed to fetch quote");
        }

        const data = await response.json();

        document.getElementById("quote").textContent = data.quote;

    } catch (error) {
        document.getElementById("quote").textContent =
            "Unable to load quote. Please try again.";
    }
}


// Add expense
expenseForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const title =
        document.getElementById("title").value.trim();

    const amount =
        document.getElementById("amount").value;

    const category =
        document.getElementById("category").value;

    const date =
        document.getElementById("date").value;


    // Validation
    if (title === "") {
        alert("Title is required");
        return;
    }

    if (amount <= 0) {
        alert("Amount must be greater than 0");
        return;
    }

    if (category === "") {
        alert("Please select a category");
        return;
    }

    if (date === "") {
        alert("Date is required");
        return;
    }


    const expense = {
        title: title,
        amount: amount,
        category: category,
        date: date
    };


    expenses.push(expense);

    saveExpenses();

    displayExpenses();
    updateSummary();

    expenseForm.reset();
});


// Search
document.getElementById("search").addEventListener(
    "input",
    function() {
        displayExpenses();
    }
);


// Category filter
document.getElementById("filterCategory").addEventListener(
    "change",
    function() {
        displayExpenses();
    }
);


// Sorting
document.getElementById("sortExpenses").addEventListener(
    "change",
    function() {
        displayExpenses();
    }
);


// Initial loading
displayExpenses();
updateSummary();
loadQuote();