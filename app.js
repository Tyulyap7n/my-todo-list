// --- Логика списка дел ---
const taskInput = document.getElementById('taskInput');
const addBtn = document.getElementById('addTaskBtn');
const taskList = document.getElementById('taskList');
const totalSpan = document.getElementById('totalCount');
const completedSpan = document.getElementById('completedCount');

let tasks = [];

function loadTasks() {
    const stored = localStorage.getItem('pwa_tasks');
    if (stored) {
        tasks = JSON.parse(stored);
    }
    renderTasks();
}

function saveTasks() {
    localStorage.setItem('pwa_tasks', JSON.stringify(tasks));
    updateStats();
}

function updateStats() {
    totalSpan.textContent = tasks.length;
    const completed = tasks.filter(task => task.completed).length;
    completedSpan.textContent = completed;
}

function renderTasks() {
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

async function addTask() {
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
    
    // === ЛОКАЛЬНОЕ УВЕДОМЛЕНИЕ ===
    if ('Notification' in window && Notification.permission === 'granted') {
        // Показываем уведомление через Service Worker (даже если страница не в фокусе)
        const registration = await navigator.serviceWorker.ready;
        registration.showNotification('📝 Новое дело', {
            body: `Добавлено: ${text}`,
            icon: 'icons/icon-192x192.png',
            badge: 'icons/badge-72x72.png', // маленькая иконка
            vibrate: [200, 100, 200]
        });
    } else if ('Notification' in window && Notification.permission !== 'denied') {
        // Запрашиваем разрешение при первом добавлении
        const permission = await Notification.requestPermission();
        if (permission === 'granted') {
            // Повторно показываем уведомление
            const registration = await navigator.serviceWorker.ready;
            registration.showNotification('📝 Новое дело', {
                body: `Добавлено: ${text}`,
                icon: 'icons/icon-192x192.png'
            });
        }
    }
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

// --- Регистрация Service Worker ---
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js').then(reg => {
            console.log('✅ ServiceWorker зарегистрирован');
        }).catch(err => {
            console.log('❌ Ошибка ServiceWorker:', err);
        });
    });
}

loadTasks();