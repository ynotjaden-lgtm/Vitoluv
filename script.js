document.addEventListener("DOMContentLoaded", function () {

    let currentUser = null;

    let totalIncome = 0;
    let totalExpenses = 0;
    let goals = [];
    let expenses = [];

    const incomeInput = document.getElementById("incomeAmount");
    const expenseNameInput = document.getElementById("expenseName");
    const expenseAmountInput = document.getElementById("expenseAmount");
    const expenseCategoryInput = document.getElementById("expenseCategory");

    const incomeDisplay = document.getElementById("incomeDisplay");
    const expenseDisplay = document.getElementById("expenseDisplay");
    const savingsDisplay = document.getElementById("savingsDisplay");
    const savingsRateDisplay = document.getElementById("savingsRateDisplay");

    const goalNameInput = document.getElementById("goalName");
    const goalAmountInput = document.getElementById("goalAmount");
    const goalAllocationInput = document.getElementById("goalAllocation");
    const goalPriorityInput = document.getElementById("goalPriority");

    const goalList = document.getElementById("goalList");
    const expenseList = document.getElementById("expenseList");
    const searchInput = document.getElementById("searchInput");
    const currentUserDisplay = document.getElementById("currentUserDisplay");

    // =============================
    // ACCOUNT SWITCHING
    // =============================

    document.querySelectorAll(".accountBtn").forEach(btn => {
        btn.addEventListener("click", function () {
            currentUser = btn.dataset.user;
            currentUserDisplay.textContent = "Current User: " + currentUser;
            loadData();
            renderAll();
        });
    });

    function getStorageKey() {
        return "vivoluv_" + currentUser;
    }

    function loadData() {
        if (!currentUser) return;

        const saved = JSON.parse(localStorage.getItem(getStorageKey()));

        if (saved) {
            totalIncome = saved.totalIncome;
            totalExpenses = saved.totalExpenses;
            goals = saved.goals;
            expenses = saved.expenses;
        } else {
            totalIncome = 0;
            totalExpenses = 0;
            goals = [];
            expenses = [];
        }
    }

    function saveData() {
        if (!currentUser) return;

        localStorage.setItem(getStorageKey(), JSON.stringify({
            totalIncome,
            totalExpenses,
            goals,
            expenses
        }));
    }

    // =============================
    // DASHBOARD
    // =============================

    function updateDashboard() {

        const savings = totalIncome - totalExpenses;
        const savingsRate = totalIncome > 0
            ? ((savings / totalIncome) * 100).toFixed(0)
            : 0;

        incomeDisplay.textContent = "Income: $" + totalIncome.toFixed(2);
        expenseDisplay.textContent = "Expenses: $" + totalExpenses.toFixed(2);
        savingsDisplay.textContent = "Savings: $" + savings.toFixed(2);
        savingsRateDisplay.textContent = "Savings Rate: " + savingsRate + "%";

        saveData();
    }

    // =============================
    // INCOME
    // =============================

    document.getElementById("addIncomeBtn").addEventListener("click", function () {

        if (!currentUser) return alert("Select an account first");

        const amount = parseFloat(incomeInput.value);
        if (isNaN(amount)) return;

        totalIncome += amount;
        distributeIncome(amount);

        incomeInput.value = "";

        renderAll();
    });

    // =============================
    // EXPENSE
    // =============================

    document.getElementById("addExpenseBtn").addEventListener("click", function () {

        if (!currentUser) return alert("Select an account first");

        const name = expenseNameInput.value.trim();
        const amount = parseFloat(expenseAmountInput.value);
        if (!name || isNaN(amount)) return;

        const category = expenseCategoryInput.value;

        totalExpenses += amount;

        expenses.push({ name, amount, category });

        if (category === "luxury") {
            deductFromGoals(amount);
        }

        expenseNameInput.value = "";
        expenseAmountInput.value = "";

        renderAll();
    });

    function renderExpenses(filter = "") {
        expenseList.innerHTML = "";

        expenses
            .filter(e => e.name.toLowerCase().includes(filter))
            .forEach(exp => {
                const div = document.createElement("div");
                div.className = "goal-card";
                div.innerHTML = `<strong>${exp.name}</strong> - $${exp.amount.toFixed(2)} (${exp.category})`;
                expenseList.appendChild(div);
            });
    }

    // =============================
    // GOALS
    // =============================

    document.getElementById("addGoalBtn").addEventListener("click", function () {

        if (!currentUser) return alert("Select an account first");

        const name = goalNameInput.value.trim();
        const target = parseFloat(goalAmountInput.value);
        const allocation = parseFloat(goalAllocationInput.value);
        const priority = parseInt(goalPriorityInput.value);

        if (!name || isNaN(target) || isNaN(allocation) || isNaN(priority)) return;

        goals.push({
            name,
            target,
            current: 0,
            allocation,
            priority
        });

        goalNameInput.value = "";
        goalAmountInput.value = "";
        goalAllocationInput.value = "";
        goalPriorityInput.value = "";

        renderAll();
    });

    function renderGoals(filter = "") {
        goalList.innerHTML = "";

        goals
            .filter(g => g.name.toLowerCase().includes(filter))
            .sort((a, b) => a.priority - b.priority)
            .forEach(goal => {

                let percent = (goal.current / goal.target) * 100;
                if (percent > 100) percent = 100;

                const card = document.createElement("div");
                card.className = "goal-card";

                card.innerHTML = `
                    <h3>${goal.name}</h3>
                    <div class="progress-container">
                        <div class="progress-bar" style="width:${percent}%"></div>
                    </div>
                    <div class="progress-text">
                        $${goal.current.toFixed(2)} / $${goal.target.toFixed(2)}
                        (${percent.toFixed(0)}%)
                        • ${goal.allocation}% allocation
                        • Priority ${goal.priority}
                    </div>
                `;

                goalList.appendChild(card);
            });
    }

    // =============================
    // DISTRIBUTION
    // =============================

    function distributeIncome(amount) {
        goals.forEach(goal => {
            goal.current += (goal.allocation / 100) * amount;
        });
    }

    function deductFromGoals(amount) {

        let remaining = amount;

        goals.sort((a, b) => b.priority - a.priority);

        goals.forEach(goal => {
            if (remaining <= 0) return;

            const deduction = Math.min(goal.current, remaining);
            goal.current -= deduction;
            remaining -= deduction;
        });
    }

    // =============================
    // SEARCH
    // =============================

    searchInput.addEventListener("input", function () {
        const term = searchInput.value.toLowerCase();
        renderGoals(term);
        renderExpenses(term);
    });

    function renderAll() {
        updateDashboard();
        renderGoals();
        renderExpenses();
        saveData();
    }

});