let tasks = [];           
let currentFilter = 'all';   

const tasksListEl = document.getElementById('tasksList');
const taskInput = document.getElementById('taskInput');
const addBtn = document.getElementById('addBtn');
const filterBtns = document.querySelectorAll('.filter-btn');
const taskCounterSpan = document.getElementById('taskCounter');
const clearCompletedBtn = document.getElementById('clearCompleted');

function saveToLocalStorage() {
    try {
        localStorage.setItem('velvet_todo_tasks', JSON.stringify(tasks));
    } catch(e) { console.warn("storage error", e); }
}

function loadFromLocalStorage() {
    const stored = localStorage.getItem('velvet_todo_tasks');
    if (stored) {
        try {
            const parsed = JSON.parse(stored);
            if (Array.isArray(parsed)) {
                tasks = parsed;
                tasks = tasks.filter(t => t && typeof t === 'object' && t.hasOwnProperty('id') && typeof t.text === 'string')
                             .map(t => ({ id: t.id, text: t.text, completed: !!t.completed }));
            } else {
                tasks = [];
            }
        } catch(e) { tasks = []; }
    } else {
        tasks = [
            { id: Date.now() + 101, text: "write a poem about stars", completed: false },
            { id: Date.now() + 102, text: "design your dream morning", completed: true },
            { id: Date.now() + 103, text: "learn something new ✨", completed: false }
        ];
    }
}
function updateStatsCounter() {
    const total = tasks.length;
    const activeCount = tasks.filter(t => !t.completed).length;
    if (total === 0) {
        taskCounterSpan.innerHTML = '<i class="bx bx-folder-open"></i> zero tasks · freedom';
    } else {
        taskCounterSpan.innerHTML = `<i class="bx bx-task"></i> ${activeCount} active · ${total} total`;
    }
}

function renderTasks() {
    let filteredTasks = [];
    if (currentFilter === 'all') {
        filteredTasks = [...tasks];
    } else if (currentFilter === 'active') {
        filteredTasks = tasks.filter(t => !t.completed);
    } else if (currentFilter === 'completed') {
        filteredTasks = tasks.filter(t => t.completed);
    }

    tasksListEl.innerHTML = '';

    if (filteredTasks.length === 0) {
        const emptyLi = document.createElement('li');
        emptyLi.className = 'empty-message';
        let dynamicMsg = '';
        if (currentFilter === 'all') dynamicMsg = '<i class="bx bx-moon"></i> no tasks yet — add your first dream <i class="bx bx-moon"></i>';
        else if (currentFilter === 'active') dynamicMsg = '<i class="bx bx-zap"></i> all done! or add new active tasks <i class="bx bx-zap"></i>';
        else dynamicMsg = '<i class="bx bx-trophy"></i> no completed tasks yet, crush some goals! <i class="bx bx-trophy"></i>';
        emptyLi.innerHTML = dynamicMsg;
        tasksListEl.appendChild(emptyLi);
    } else {
        filteredTasks.forEach(task => {
            const li = document.createElement('li');
            li.className = 'task-item';
            if (task.completed) li.classList.add('completed');
            li.setAttribute('data-id', task.id);

            // left side: checkbox + text
            const leftDiv = document.createElement('div');
            leftDiv.className = 'task-left';

            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.className = 'task-check';
            checkbox.checked = task.completed;
            checkbox.addEventListener('change', (e) => {
                e.stopPropagation();
                toggleCompleted(task.id);
            });

            const textSpan = document.createElement('span');
            textSpan.className = 'task-text';
            textSpan.textContent = task.text;

            leftDiv.appendChild(checkbox);
            leftDiv.appendChild(textSpan);

            const actionsDiv = document.createElement('div');
            actionsDiv.className = 'task-actions';

            const editBtn = document.createElement('button');
            editBtn.className = 'edit-btn';
            editBtn.title = 'edit task';
            editBtn.innerHTML = '<i class="bx bx-edit-alt"></i>';
            editBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                editTaskById(task.id);
            });

            const deleteBtn = document.createElement('button');
            deleteBtn.className = 'delete-btn';
            deleteBtn.title = 'delete task';
            deleteBtn.innerHTML = '<i class="bx bx-trash"></i>';
            deleteBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                deleteTaskById(task.id);
            });

            actionsDiv.appendChild(editBtn);
            actionsDiv.appendChild(deleteBtn);
            li.appendChild(leftDiv);
            li.appendChild(actionsDiv);
            tasksListEl.appendChild(li);
        });
    }

    updateStatsCounter();
    saveToLocalStorage();   
}

function addNewTask() {
    let newText = taskInput.value.trim();
    if (newText === "") {
        alert(" please write something beautiful first ");
        return;
    }
    if (newText.length > 220) newText = newText.slice(0, 220);
    
    const newTask = {
        id: Date.now() + Math.floor(Math.random() * 9000),
        text: newText,
        completed: false
    };
    tasks.push(newTask);
    taskInput.value = '';
    taskInput.focus();
    renderTasks();
}

function toggleCompleted(taskId) {
    const task = tasks.find(t => t.id === taskId);
    if (task) {
        task.completed = !task.completed;
        renderTasks();
    }
}

function deleteTaskById(taskId) {
    tasks = tasks.filter(t => t.id !== taskId);
    renderTasks();
}

function editTaskById(taskId) {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;
    let updatedText = prompt("✏️ edit your task:", task.text);
    if (updatedText !== null) {
        updatedText = updatedText.trim();
        if (updatedText === "") {
            alert("task can't be empty. edit cancelled.");
            return;
        }
        if (updatedText.length > 220) updatedText = updatedText.slice(0, 220);
        task.text = updatedText;
        renderTasks();
    }
}

function clearCompletedTasks() {
    const hasCompleted = tasks.some(t => t.completed === true);
    if (!hasCompleted) {
        alert("✨ no completed tasks to clear ✨");
        return;
    }
    if (confirm("delete all completed tasks? you can't undo.")) {
        tasks = tasks.filter(t => !t.completed);
        renderTasks();
    }
}

function setFilter(filterName) {
    currentFilter = filterName;
    filterBtns.forEach(btn => {
        const btnFilter = btn.getAttribute('data-filter');
        if (btnFilter === currentFilter) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
    renderTasks();
}
addBtn.addEventListener('click', addNewTask);
taskInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        e.preventDefault();
        addNewTask();
    }
});

filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const filterValue = btn.getAttribute('data-filter');
        if (filterValue === 'all') setFilter('all');
        else if (filterValue === 'active') setFilter('active');
        else if (filterValue === 'completed') setFilter('completed');
    });
});

clearCompletedBtn.addEventListener('click', clearCompletedTasks);

window.addEventListener('beforeunload', () => {
    saveToLocalStorage();
});

function init() {
    loadFromLocalStorage();
    renderTasks();
    setFilter('all');
    taskInput.focus();
}

init();