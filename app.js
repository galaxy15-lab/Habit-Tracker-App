document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const addHabitForm = document.getElementById('add-habit-form');
    const habitInput = document.getElementById('habit-input');
    const habitsList = document.getElementById('habits-list');
    const emptyState = document.getElementById('empty-state');
    const currentDateEl = document.getElementById('current-date');
    const progressPercentageEl = document.getElementById('progress-percentage');
    const progressCircle = document.querySelector('.progress-ring__circle');
    
    // State
    let habits = JSON.parse(localStorage.getItem('habits')) || [];

    // Initialize
    init();

    function init() {
        requestAnimationFrame(() => {
           setupDate();
           renderHabits();
           updateProgress();
        });
        
        // Event Listeners
        addHabitForm.addEventListener('submit', handleAddHabit);
    }

    function setupDate() {
        const options = { weekday: 'long', month: 'short', day: 'numeric' };
        const today = new Date();
        currentDateEl.textContent = today.toLocaleDateString('en-US', options);
    }

    function saveHabits() {
        localStorage.setItem('habits', JSON.stringify(habits));
        updateProgress();
    }

    function handleAddHabit(e) {
        e.preventDefault();
        const text = habitInput.value.trim();
        
        if (text) {
            const newHabit = {
                id: Date.now().toString(),
                text: text,
                completed: false
            };
            
            habits.push(newHabit);
            saveHabits();
            
            // Re-render
            renderHabits();
            habitInput.value = '';
        }
    }

    function toggleHabitStatus(id) {
        habits = habits.map(habit => {
            if (habit.id === id) {
                return { ...habit, completed: !habit.completed };
            }
            return habit;
        });
        saveHabits();
        renderHabits();
    }

    function deleteHabit(id) {
        habits = habits.filter(habit => habit.id !== id);
        saveHabits();
        renderHabits();
    }

    function updateProgress() {
        const total = habits.length;
        const completed = habits.filter(h => h.completed).length;
        
        let percentage = 0;
        if (total > 0) {
            percentage = Math.round((completed / total) * 100);
        }
        
        // Update Text
        progressPercentageEl.textContent = `${percentage}%`;
        
        // Update SVG Circle
        if (progressCircle) {
           const radius = progressCircle.r.baseVal.value;
           const circumference = radius * 2 * Math.PI;
           
           progressCircle.style.strokeDasharray = `${circumference} ${circumference}`;
           const offset = circumference - (percentage / 100) * circumference;
           progressCircle.style.strokeDashoffset = offset;
        }
    }

    function renderHabits() {
        // Clear list except for empty state
        habitsList.innerHTML = '';
        
        if (habits.length === 0) {
            habitsList.appendChild(emptyState);
            emptyState.style.display = 'flex';
        } else {
            emptyState.style.display = 'none';
            
            habits.forEach(habit => {
                const li = document.createElement('li');
                li.className = `habit-item ${habit.completed ? 'completed' : ''}`;
                li.innerHTML = `
                    <div class="habit-content" onclick="toggleStatus('${habit.id}')">
                        <div class="checkbox">
                            <i class="ph-bold ph-check"></i>
                        </div>
                        <span class="habit-name">${escapeHTML(habit.text)}</span>
                    </div>
                    <button class="delete-btn" onclick="removeHabit('${habit.id}')" aria-label="Delete habit">
                        <i class="ph ph-trash"></i>
                    </button>
                `;
                habitsList.appendChild(li);
            });
        }
    }

    // Helper to escape HTML and prevent XSS
    function escapeHTML(str) {
        return str.replace(/[&<>'"]/g, 
            tag => ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                "'": '&#39;',
                '"': '&quot;'
            }[tag] || tag)
        );
    }
    
    // Make these globally available for inline onclick handlers (simpler for this demo)
    window.toggleStatus = toggleHabitStatus;
    window.removeHabit = (id) => {
        // Stop propagation since the parent might have an onclick
        event.stopPropagation();
        deleteHabit(id);
    };
});
