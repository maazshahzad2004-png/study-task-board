// State
let tasks = [];

// DOM Elements
const taskForm = document.getElementById('taskForm');
const addTaskBtn = document.getElementById('addTaskBtn');
const taskModal = document.getElementById('taskModal');
const closeModal = document.querySelector('.close-modal');
const board = document.getElementById('board');
const filterBtns = document.querySelectorAll('.filter-btn');
const sortSelect = document.getElementById('sortSelect');

// Inputs
const subjectInput = document.getElementById('subject');
const titleInput = document.getElementById('title');
const descInput = document.getElementById('description');
const dueDateInput = document.getElementById('dueDate');
const priorityInput = document.getElementById('priority');

// Initialization
document.addEventListener('DOMContentLoaded', () => {
    loadTasks();
    renderTasks();
});

// Event Listeners
addTaskBtn.addEventListener('click', () => {
    taskModal.classList.remove('hidden');
    // small timeout to allow display:block to apply before opacity transition
    setTimeout(() => taskModal.classList.add('visible'), 10);
});

closeModal.addEventListener('click', hideModal);

taskModal.addEventListener('click', (e) => {
    if (e.target === taskModal) hideModal();
});

taskForm.addEventListener('submit', (e) => {
    e.preventDefault();
    addTask();
});

filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        // Update active class
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        // Re-render
        renderTasks();
    });
});

sortSelect.addEventListener('change', () => {
    renderTasks();
});

// Functions

function hideModal() {
    taskModal.classList.remove('visible');
    setTimeout(() => taskModal.classList.add('hidden'), 300);
}

function addTask() {
    const task = {
        id: Date.now(),
        subject: subjectInput.value,
        title: titleInput.value,
        description: descInput.value,
        dueDate: dueDateInput.value,
        priority: priorityInput.value,
        completed: false,
        createdAt: new Date().toISOString()
    };

    tasks.push(task);
    saveTasks();
    renderTasks();
    
    taskForm.reset();
    // Set default date to today or empty? Let's leave empty for now or reset logic
    hideModal();
}

function deleteTask(id) {
    if(confirm('Delete this task?')) {
        tasks = tasks.filter(t => t.id !== id);
        saveTasks();
        renderTasks();
    }
}

function toggleTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        saveTasks();
        renderTasks();
    }
}

function saveTasks() {
    localStorage.setItem('studyBoardBox', JSON.stringify(tasks));
}

function loadTasks() {
    const stored = localStorage.getItem('studyBoardBox');
    if (stored) {
        tasks = JSON.parse(stored);
    }
}

function getFilteredAndSortedTasks() {
    const filter = document.querySelector('.filter-btn.active').dataset.filter;
    const sort = sortSelect.value;
    
    let filtered = tasks;

    // Filter
    if (filter === 'active') {
        filtered = tasks.filter(t => !t.completed);
    } else if (filter === 'completed') {
        filtered = tasks.filter(t => t.completed);
    }

    // Sort
    return filtered.sort((a, b) => {
        if (sort === 'date') {
            return new Date(a.dueDate) - new Date(b.dueDate);
        } else if (sort === 'priority') {
            const map = { high: 3, medium: 2, low: 1 };
            return map[b.priority] - map[a.priority];
        }
        return 0;
    });
}

function renderTasks() {
    const displayTasks = getFilteredAndSortedTasks();
    
    board.innerHTML = '';
    
    if (displayTasks.length === 0) {
        board.innerHTML = `
            <div class="empty-state" style="grid-column: 1/-1; text-align: center; color: var(--text-muted); padding: 4rem;">
                <p style="font-size: 1.2rem;">No tasks found.</p>
            </div>
        `;
        return;
    }

    displayTasks.forEach(task => {
        const card = document.createElement('div');
        card.className = `task-card ${task.completed ? 'completed' : ''}`;
        
        // Formatting Date
        const dateObj = new Date(task.dueDate);
        const dateStr = dateObj.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

        card.innerHTML = `
            <div class="card-header">
                <span class="subject-tag">${task.subject}</span>
                <span class="priority-badge priority-${task.priority}">${task.priority}</span>
            </div>
            <h3 class="task-title">${task.title}</h3>
            <p class="task-desc">${task.description}</p>
            <div class="card-footer">
                <div class="due-date">
                    <span>📅</span> ${dateStr || 'No Date'}
                </div>
                <div class="actions">
                    <button class="action-btn check-btn" onclick="toggleTask(${task.id})" title="${task.completed ? 'Mark Undone' : 'Mark Done'}">
                        ${task.completed ? '↩️' : '✅'}
                    </button>
                    <button class="action-btn delete-btn" onclick="deleteTask(${task.id})" title="Delete">
                        🗑️
                    </button>
                </div>
            </div>
        `;
        
        board.appendChild(card);
    });
}
