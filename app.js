// --- Логика работы со списком дел ---
const taskInput = document.getElementById('taskInput');
const addBtn = document.getElementById('addTaskBtn');
const taskList = document.getElementById('taskList');
const totalSpan = document.getElementById('totalCount');
const completedSpan = document.getElementById('completedCount');

let tasks = [];

// Загрузка из localStorage
function loadTasks() {
    const stored = localStorage.getItem('pwa_tasks');
    if (stored) {
        tasks = JSON.parse(stored);
    }
    renderTasks();
}

// Сохранение в localStorage
function saveTasks() {
    localStorage.setItem('pwa_tasks', JSON.stringify(tasks));
    updateStats();
}

// Обновление счетчиков
function updateStats() {
    totalSpan.textContent = tasks.length;
    const completed = tasks.filter(task => task.completed).length;
    completedSpan.textContent = completed;
}

// Рендер списка
function renderTasks() {
    if (!taskList) return;
    
    taskList.innerHTML = '';
    
    if (tasks.length === 0) {
        const emptyLi = document.createElement('li');
        emptyLi.className = 'task-item';
        emptyLi.style.justifyContent = 'center';
        emptyLi.style.color = '#96B6B3';
        emptyLi.style.fontStyle = 'italic';
        emptyLi.innerText = '✨ Пока дел нет. Добавьте что-нибудь! ✨';
        taskList.appendChild(emptyLi);
    } else {
        tasks.forEach((task, index) => {
            const li = document.createElement('li');
            li.className = 'task-item';
            
            const taskText = document.createElement('span');
            taskText.className = `task-text ${task.completed ? 'completed' : ''}`;
            taskText.innerText = task.text;
            taskText.addEventListener('click', () => toggleTask(index));
            
            const actionsDiv = document.createElement('div');
            actionsDiv.className = 'task-actions';
            
            const deleteBtn = document.createElement('button');
            deleteBtn.className = 'delete-btn';
            deleteBtn.innerHTML = '🗑️';
            deleteBtn.title = 'Удалить';
            deleteBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                deleteTask(index);
            });
            
            actionsDiv.appendChild(deleteBtn);
            li.appendChild(taskText);
            li.appendChild(actionsDiv);
            taskList.appendChild(li);
        });
    }
    
    updateStats();
}

function addTask() {
    const text = taskInput.value.trim();
    if (text === '') {
        alert('Пожалуйста, введите текст задачи!');
        return;
    }
    
    tasks.push({
        text: text,
        completed: false,
        id: Date.now()
    });
    
    taskInput.value = '';
    saveTasks();
    renderTasks();
}

function toggleTask(index) {
    tasks[index].completed = !tasks[index].completed;
    saveTasks();
    renderTasks();
}

function deleteTask(index) {
    tasks.splice(index, 1);
    saveTasks();
    renderTasks();
}

addBtn.addEventListener('click', addTask);
taskInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addTask();
});

// --- Регистрация Service Worker для PWA ---
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js').then(registration => {
            console.log('✅ ServiceWorker зарегистрирован: ', registration.scope);
        }).catch(error => {
            console.log('❌ Ошибка регистрации ServiceWorker: ', error);
        });
    });
}

// Загружаем задачи при старте
loadTasks();