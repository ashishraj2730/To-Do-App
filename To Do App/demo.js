let tasks = JSON.parse(localStorage.getItem('tasks')) || [];

const taskInput = document.getElementById('taskInput');
const dueDateInput = document.getElementById('dueDateInput');
const prioritySelect = document.getElementById('prioritySelect');
const categoryInput = document.getElementById('categoryInput');
const addBtn = document.getElementById('addBtn');
const searchInput = document.getElementById('searchInput');
const filterPriority = document.getElementById('filterPriority');
const filterStatus6 = document.getElementById('filterStatus');
const sortSelect = document.getElementById('sortSelect');
const taskList = document.getElementById('taskList');
const totalTasksEl = document.getElementById('totalTasks');
const completedTasksEl = document.getElementById('completedTasks');
const pendingTasksEl = document.getElementById('pendingTasks');
const overdueTasksEl = document.getElementById('overdueTasks');
const clearCompletedBtn = document.getElementById('clearCompletedBtn');
const clearAllBtn = document.getElementById('clearAllBtn');

function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

function formatDate(dateString) {
    if (!dateString) return 'No due date';
    const date = new Date(dateString);
    return date.toLocaleDateString();
}

function isOverdue(dueDate) {
    if (!dueDate) return false;
    return new Date(dueDate) < new Date() && !tasks.find(t => t.id === tasks.find(t => t.dueDate === dueDate)?.id)?.completed;
}

function renderTasks() {
    taskList.innerHTML = '';
    let filteredTasks = [...tasks];

    // Search
    const searchTerm = searchInput.value.toLowerCase();
    if (searchTerm) {
        filteredTasks = filteredTasks.filter(task => 
            task.text.toLowerCase().includes(searchTerm) ||
            task.category.toLowerCase().includes(searchTerm)
        );
    }

    // Filter by priority
    if (filterPriority.value !== 'all') {
        filteredTasks = filteredTasks.filter(task => task.priority === filterPriority.value);
    }

    // Filter by status
    if (filterStatus.value !== 'all') {
        filteredTasks = filteredTasks.filter(task => 
            filterStatus.value === 'completed' ? task.completed : !task.completed
        );
    }

    // Sort
    filteredTasks.sort((a, b) => {
        switch (sortSelect.value) {
            case 'date':
                if (!a.dueDate && !b.dueDate) return 0;
                if (!a.dueDate) return 1;
                if (!b.dueDate) return -1;
                return new Date(a.dueDate) - new Date(b.dueDate);
            case 'priority':
                const priorityOrder = { high: 3, medium: 2, low: 1 };
                return priorityOrder[b.priority] - priorityOrder[a.priority];
            case 'alphabetical':
                return a.text.localeCompare(b.text);
            default:
                return 0;
        }
    });

    filteredTasks.forEach(task => {
        const li = document.createElement('li');
        const overdue = isOverdue(task.dueDate);
        li.className = task.completed ? 'completed' : '';
        if (overdue && !task.completed) li.classList.add('overdue');

        li.innerHTML = `
            <input type="checkbox" class="checkbox" ${task.completed ? 'checked' : ''}>
            <div class="task-content">
                <div class="task-text">${task.text}</div>
                <div class="task-meta">
                    <span><i class="fas fa-calendar"></i> ${formatDate(task.dueDate)}</span>
                    <span class="priority-badge priority-${task.priority}"><i class="fas fa-flag"></i> ${task.priority}</span>
                    ${task.category ? `<span><i class="fas fa-tag"></i> ${task.category}</span>` : ''}
                    <span><i class="fas fa-clock"></i> Created: ${new Date(task.createdAt).toLocaleDateString()}</span>
                </div>
            </div>
            <div class="task-buttons">
                <button class="edit-btn"><i class="fas fa-edit"></i></button>
                <button class="delete-btn"><i class="fas fa-trash"></i></button>
            </div>
        `;

        const checkbox = li.querySelector('.checkbox');
        const editBtn = li.querySelector('.edit-btn');
        const deleteBtn = li.querySelector('.delete-btn');

        checkbox.addEventListener('change', () => {
            task.completed = checkbox.checked;
            saveTasks();
            updateStats();
            renderTasks();
        });

        editBtn.addEventListener('click', () => {
            const newText = prompt('Edit task:', task.text);
            if (newText !== null && newText.trim() !== '') {
                task.text = newText.trim();
                const newDate = prompt('Edit due date (YYYY-MM-DD):', task.dueDate || '');
                if (newDate) task.dueDate = newDate;
                const newPriority = prompt('Edit priority (high/medium/low):', task.priority);
                if (['high', 'medium', 'low'].includes(newPriority)) task.priority = newPriority;
                const newCategory = prompt('Edit category:', task.category || '');
                task.category = newCategory.trim();
                saveTasks();
                renderTasks();
            }
        });

        deleteBtn.addEventListener('click', () => {
            if (confirm('Are you sure you want to delete this task?')) {
                tasks = tasks.filter(t => t.id !== task.id);
                saveTasks();
                updateStats();
                renderTasks();
            }
        });

        taskList.appendChild(li);
    });

    updateStats();
}

function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const pending = total - completed;
    const overdue = tasks.filter(t => isOverdue(t.dueDate) && !t.completed).length;

    totalTasksEl.textContent = total;
    completedTasksEl.textContent = completed;
    pendingTasksEl.textContent = pending;
    overdueTasksEl.textContent = overdue;
}

function addTask() {
    const text = taskInput.value.trim();
    const dueDate = dueDateInput.value;
    const priority = prioritySelect.value;
    const category = categoryInput.value.trim();

    if (text === '') return;

    const task = {
        id: Date.now(),
        text,
        dueDate,
        priority,
        category,
        completed: false,
        createdAt: new Date().toISOString()
    };

    tasks.push(task);
    saveTasks();
    taskInput.value = '';
    dueDateInput.value = '';
    categoryInput.value = '';
    renderTasks();
}

addBtn.addEventListener('click', addTask);
taskInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addTask();
});

searchInput.addEventListener('input', renderTasks);
filterPriority.addEventListener('change', renderTasks);
filterStatus.addEventListener('change', renderTasks);
sortSelect.addEventListener('change', renderTasks);

clearCompletedBtn.addEventListener('click', () => {
    if (confirm('Are you sure you want to clear all completed tasks?')) {
        tasks = tasks.filter(t => !t.completed);
        saveTasks();
        renderTasks();
    }
});

clearAllBtn.addEventListener('click', () => {
    if (confirm('Are you sure you want to clear all tasks?')) {
        tasks = [];
        saveTasks();
        renderTasks();
    }
});

// Initial render
renderTasks();