// ========================================
// TODO APP
// ========================================

class TodoApp {
    constructor() {
        this.todos = [];
        this.filter = 'all';
        this.storageKey = 'portfolio-todos';
        
        this.init();
    }
    
    init() {
        this.loadTodos();
        this.setupEventListeners();
        this.render();
        this.updateStats();
    }
    
    setupEventListeners() {
        // Add todo form
        const form = document.getElementById('todo-form');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.addTodo();
            });
        }
        
        // Filter buttons
        const filterButtons = document.querySelectorAll('.filter-button');
        filterButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.setFilter(e.target.dataset.filter);
            });
        });
        
        // Clear completed
        const clearBtn = document.getElementById('clear-completed');
        if (clearBtn) {
            clearBtn.addEventListener('click', () => this.clearCompleted());
        }
    }
    
    addTodo() {
        const input = document.getElementById('todo-input');
        if (!input) return;
        
        const text = input.value.trim();
        if (!text) {
            this.showNotification('Por favor ingresa una tarea', 'error');
            return;
        }
        
        const todo = {
            id: Date.now(),
            text: text,
            completed: false,
            createdAt: new Date().toISOString()
        };
        
        this.todos.unshift(todo);
        this.saveTodos();
        this.render();
        this.updateStats();
        
        input.value = '';
        this.showNotification('Tarea agregada exitosamente', 'success');
    }
    
    toggleTodo(id) {
        const todo = this.todos.find(t => t.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            this.saveTodos();
            this.render();
            this.updateStats();
        }
    }
    
    deleteTodo(id) {
        if (confirm('¿Estás seguro de eliminar esta tarea?')) {
            this.todos = this.todos.filter(t => t.id !== id);
            this.saveTodos();
            this.render();
            this.updateStats();
            this.showNotification('Tarea eliminada', 'success');
        }
    }
    
    editTodo(id) {
        const todo = this.todos.find(t => t.id === id);
        if (!todo) return;
        
        const newText = prompt('Editar tarea:', todo.text);
        if (newText && newText.trim()) {
            todo.text = newText.trim();
            this.saveTodos();
            this.render();
            this.showNotification('Tarea actualizada', 'success');
        }
    }
    
    setFilter(filter) {
        this.filter = filter;
        
        // Update active button
        document.querySelectorAll('.filter-button').forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.filter === filter) {
                btn.classList.add('active');
            }
        });
        
        this.render();
    }
    
    getFilteredTodos() {
        switch(this.filter) {
            case 'active':
                return this.todos.filter(t => !t.completed);
            case 'completed':
                return this.todos.filter(t => t.completed);
            default:
                return this.todos;
        }
    }
    
    clearCompleted() {
        if (confirm('¿Eliminar todas las tareas completadas?')) {
            this.todos = this.todos.filter(t => !t.completed);
            this.saveTodos();
            this.render();
            this.updateStats();
            this.showNotification('Tareas completadas eliminadas', 'success');
        }
    }
    
    render() {
        const container = document.getElementById('todo-list');
        if (!container) return;
        
        const filteredTodos = this.getFilteredTodos();
        
        if (filteredTodos.length === 0) {
            container.innerHTML = this.getEmptyState();
            return;
        }
        
        container.innerHTML = filteredTodos.map(todo => this.getTodoHTML(todo)).join('');
        
        // Add event listeners
        container.querySelectorAll('.todo-checkbox').forEach(checkbox => {
            checkbox.addEventListener('change', (e) => {
                const id = parseInt(e.target.closest('.todo-item').dataset.id);
                this.toggleTodo(id);
            });
        });
        
        container.querySelectorAll('.todo-button[data-action="edit"]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(e.target.closest('.todo-item').dataset.id);
                this.editTodo(id);
            });
        });
        
        container.querySelectorAll('.todo-button[data-action="delete"]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(e.target.closest('.todo-item').dataset.id);
                this.deleteTodo(id);
            });
        });
    }
    
    getTodoHTML(todo) {
        const date = new Date(todo.createdAt);
        const dateString = date.toLocaleDateString('es-ES', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
        
        return `
            <div class="todo-item ${todo.completed ? 'completed' : ''}" data-id="${todo.id}">
                <input type="checkbox" class="todo-checkbox" ${todo.completed ? 'checked' : ''}>
                <div class="todo-content">
                    <div class="todo-text">${this.escapeHTML(todo.text)}</div>
                    <div class="todo-date">${dateString}</div>
                </div>
                <div class="todo-actions">
                    <button class="todo-button" data-action="edit">Editar</button>
                    <button class="todo-button" data-action="delete">Eliminar</button>
                </div>
            </div>
        `;
    }
    
    getEmptyState() {
        const messages = {
            all: 'No hay tareas. ¡Agrega una nueva!',
            active: 'No hay tareas pendientes',
            completed: 'No hay tareas completadas'
        };
        
        return `
            <div class="empty-state">
                <div class="empty-icon">📋</div>
                <div class="empty-text">${messages[this.filter]}</div>
            </div>
        `;
    }
    
    updateStats() {
        const total = this.todos.length;
        const active = this.todos.filter(t => !t.completed).length;
        const completed = this.todos.filter(t => t.completed).length;
        
        const totalEl = document.getElementById('total-tasks');
        const activeEl = document.getElementById('active-tasks');
        const completedEl = document.getElementById('completed-tasks');
        
        if (totalEl) totalEl.textContent = total;
        if (activeEl) activeEl.textContent = active;
        if (completedEl) completedEl.textContent = completed;
    }
    
    saveTodos() {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(this.todos));
        } catch (e) {
            console.error('Error saving todos:', e);
        }
    }
    
    loadTodos() {
        try {
            const data = localStorage.getItem(this.storageKey);
            if (data) {
                this.todos = JSON.parse(data);
            }
        } catch (e) {
            console.error('Error loading todos:', e);
            this.todos = [];
        }
    }
    
    escapeHTML(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
    
    showNotification(message, type = 'info') {
        if (window.portfolioUtils && window.portfolioUtils.showNotification) {
            window.portfolioUtils.showNotification(message);
        } else {
            console.log(`${type.toUpperCase()}: ${message}`);
        }
    }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    if (document.querySelector('.todo-app')) {
        new TodoApp();
    }
});
