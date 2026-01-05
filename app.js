// ============================================
// EDUADAPT NG - MAIN APPLICATION
// Core Adaptive Learning Engine
// ============================================

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Initialize all components
    initApp();
});

// ============================================
// 1. APPLICATION STATE & DATA STRUCTURES
// ============================================

const APP_STATE = {
    currentScreen: 'subject-screen',
    currentSubject: null,
    currentQuestion: null,
    userProgress: {
        chemistry: { answered: 0, correct: 0, streak: 0, bestStreak: 0, topics: {} },
        mathematics: { answered: 0, correct: 0, streak: 0, bestStreak: 0, topics: {} },
        english: { answered: 0, correct: 0, streak: 0, bestStreak: 0, topics: {} }
    },
    sessionData: {
        currentStreak: 0,
        questionsAnswered: 0,
        currentDifficulty: 'easy',
        usedQuestions: new Set()
    },
    settings: {
        theme: 'light',
        offlineMode: false,
        soundEnabled: true
    }
};

// ============================================
// 2. QUESTION DATABASE (YOUR 179 QUESTIONS)
// ============================================

const QUESTION_DATABASE = {
    chemistry: [
        {
            id: 'chem_1',
            topic: 'Kinetic Theory',
            difficulty: 'easy',
            text: 'When pollen grains are suspended in water and viewed under a microscope, they appear to be in a state of constant erratic motion. This is due to',
            options: [
                'small changes in pressure.',
                'small changes in temperature.',
                'the bombardment by molecules of water.',
                'the chemical reaction between the pollen grains and water.',
                'the concentration of the pollen grains.'
            ],
            correctAnswer: 2,
            hint: 'This phenomenon is explained by Brownian motion in kinetic theory.',
            needsCalculator: false
        },
        {
            id: 'chem_2',
            topic: 'Kinetic Theory',
            difficulty: 'easy',
            text: 'According to the kinetic theory, molecular motion is high at',
            options: [
                'constant pressure.',
                'constant volume.',
                'high temperature.',
                'low pressure.',
                'low temperature.'
            ],
            correctAnswer: 2,
            hint: 'Temperature is directly proportional to kinetic energy of molecules.',
            needsCalculator: false
        },
        {
            id: 'chem_3',
            topic: 'Atomic Structure',
            difficulty: 'easy',
            text: 'The atomic mass of an atom is the mass of',
            options: [
                'electrons and neutrons.',
                'electrons and protons.',
                'positrons and neutrons.',
                'protons and deuterium.',
                'protons and neutrons.'
            ],
            correctAnswer: 4,
            hint: 'Atomic mass is concentrated in the nucleus.',
            needsCalculator: false
        },
        // Add remaining 57 chemistry questions in this format
        // ... (You can copy-paste all your chemistry questions here)
    ],
    
    mathematics: [
        {
            id: 'math_1',
            topic: 'Arithmetic',
            difficulty: 'easy',
            text: 'Evaluate (2¼ + 3½) ÷ (4¼ - 2¼)',
            options: [
                '51¾',
                '12¹⁵⁄₁₆',
                '3½',
                '2⁵⁄₉',
                '2'
            ],
            correctAnswer: 4,
            hint: 'Convert mixed numbers to improper fractions first.',
            needsCalculator: true
        },
        {
            id: 'math_2',
            topic: 'Standard Form',
            difficulty: 'easy',
            text: 'Evaluate 0.0035 ÷ 0.210 leaving your answer in standard form.',
            options: [
                '1.67 × 10⁻³',
                '1.67 × 10⁻²',
                '1.67 × 10⁻¹',
                '1.67 × 10²',
                '1.67 × 10³'
            ],
            correctAnswer: 1,
            hint: 'Divide first, then express in standard form.',
            needsCalculator: true
        },
        // Add remaining 57 mathematics questions
        // ... (Copy all your math questions here)
    ],
    
    english: [
        {
            id: 'eng_1',
            topic: 'Vowel Sounds',
            difficulty: 'easy',
            text: 'Which word has the same vowel sound as the underlined letter in "love"?',
            options: ['boil', 'floor', 'lonely', 'solve', 'son'],
            correctAnswer: 4,
            hint: 'The vowel sound in "love" is /ʌ/ as in "son".',
            needsCalculator: false
        },
        {
            id: 'eng_2',
            topic: 'Vowel Sounds',
            difficulty: 'easy',
            text: 'Which word has the same vowel sound as the underlined letters in "hawk"?',
            options: ['along', 'cotton', 'havoc', 'voice', 'wall'],
            correctAnswer: 4,
            hint: 'The vowel sound in "hawk" is /ɔː/ as in "wall".',
            needsCalculator: false
        },
        // Add remaining 58 english questions
        // ... (Copy all your english questions here)
    ]
};

// Note: Due to character limit, I've shown the structure.
// You'll need to add all 179 questions in this format.

// ============================================
// 3. DOM ELEMENT REFERENCES
// ============================================

// Screens
const subjectScreen = document.getElementById('subject-screen');
const quizScreen = document.getElementById('quiz-screen');
const dashboardScreen = document.getElementById('dashboard-screen');

// Subject Selection
const subjectCards = document.querySelectorAll('.subject-card');
const viewDashboardBtn = document.getElementById('view-dashboard');

// Quiz Elements
const backToSubjectsBtn = document.getElementById('back-to-subjects');
const currentSubjectElement = document.getElementById('current-subject');
const difficultyDisplay = document.getElementById('difficulty-display');
const scoreElement = document.getElementById('score');
const questionCounter = document.getElementById('question-counter');
const streakCounter = document.getElementById('streak-counter');
const questionText = document.getElementById('question-text');
const optionsContainer = document.getElementById('options-container');
const topicTag = document.getElementById('topic-tag');
const calcIndicator = document.getElementById('calc-indicator');
const hintBtn = document.getElementById('hint-btn');
const hintText = document.getElementById('hint-text');
const nextBtn = document.getElementById('next-btn');
const restartBtn = document.getElementById('restart-btn');
const progressFill = document.getElementById('progress-fill');
const progressPercent = document.getElementById('progress-percent');

// Calculator
const toggleCalculatorBtn = document.getElementById('toggle-calculator');
const calculatorModal = document.getElementById('calculator-modal');
const closeCalculatorBtn = document.getElementById('close-calculator');

// Dashboard
const backFromDashboardBtn = document.getElementById('back-from-dashboard');
const totalQuestionsElement = document.getElementById('total-questions');
const answeredQuestionsElement = document.getElementById('answered-questions');
const overallAccuracyElement = document.getElementById('overall-accuracy');
const bestStreakElement = document.getElementById('best-streak');
const subjectDetailsElement = document.getElementById('subject-details');
const exportDataBtn = document.getElementById('export-data');
const resetDataBtn = document.getElementById('reset-data');

// Theme
const toggleThemeBtn = document.getElementById('toggle-theme');

// Offline Indicator
const offlineIndicator = document.getElementById('offline-indicator');

// ============================================
// 4. APPLICATION INITIALIZATION
// ============================================

function initApp() {
    // Load saved progress
    loadProgress();
    
    // Set up event listeners
    setupEventListeners();
    
    // Check online status
    updateOnlineStatus();
    window.addEventListener('online', updateOnlineStatus);
    window.addEventListener('offline', updateOnlineStatus);
    
    // Initialize subject progress circles
    updateSubjectProgress();
    
    // Set initial theme
    applyTheme(APP_STATE.settings.theme);
    
    // Show subject screen
    showScreen('subject-screen');
}

function setupEventListeners() {
    // Subject selection
    subjectCards.forEach(card => {
        card.addEventListener('click', () => {
            const subject = card.dataset.subject;
            startQuiz(subject);
        });
    });
    
    // Dashboard
    viewDashboardBtn.addEventListener('click', () => showScreen('dashboard-screen'));
    backFromDashboardBtn.addEventListener('click', () => showScreen('subject-screen'));
    
    // Quiz navigation
    backToSubjectsBtn.addEventListener('click', () => showScreen('subject-screen'));
    
    // Quiz controls
    hintBtn.addEventListener('click', toggleHint);
    nextBtn.addEventListener('click', nextQuestion);
    restartBtn.addEventListener('click', restartQuiz);
    
    // Calculator
    toggleCalculatorBtn.addEventListener('click', () => {
        calculatorModal.style.display = 'flex';
        initializeCalculator();
    });
    closeCalculatorBtn.addEventListener('click', () => {
        calculatorModal.style.display = 'none';
    });
    
    // Dashboard actions
    exportDataBtn.addEventListener('click', exportProgressData);
    resetDataBtn.addEventListener('click', resetProgressData);
    
    // Theme toggle
    toggleThemeBtn.addEventListener('click', toggleTheme);
    
    // Close modal on outside click
    window.addEventListener('click', (e) => {
        if (e.target === calculatorModal) {
            calculatorModal.style.display = 'none';
        }
    });
}

// ============================================
// 5. SCREEN MANAGEMENT
// ============================================

function showScreen(screenId) {
    // Hide all screens
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    
    // Show requested screen
    const screen = document.getElementById(screenId);
    screen.classList.add('active');
    APP_STATE.currentScreen = screenId;
    
    // Update dashboard if needed
    if (screenId === 'dashboard-screen') {
        updateDashboard();
    }
}

// ============================================
// 6. QUIZ ENGINE
// ============================================

function startQuiz(subject) {
    APP_STATE.currentSubject = subject;
    APP_STATE.sessionData = {
        currentStreak: 0,
        questionsAnswered: 0,
        currentDifficulty: 'easy',
        usedQuestions: new Set()
    };
    
    // Update UI
    currentSubjectElement.textContent = subject.charAt(0).toUpperCase() + subject.slice(1);
    scoreElement.textContent = '0';
    questionCounter.textContent = '1/10';
    streakCounter.textContent = '0';
    
    // Show quiz screen
    showScreen('quiz-screen');
    
    // Load first question
    loadNextQuestion();
}

function loadNextQuestion() {
    const subject = APP_STATE.currentSubject;
    const difficulty = APP_STATE.sessionData.currentDifficulty;
    
    // Get available questions
    const availableQuestions = QUESTION_DATABASE[subject].filter(q => 
        q.difficulty === difficulty && 
        !APP_STATE.sessionData.usedQuestions.has(q.id)
    );
    
    // If no questions of this difficulty, try any unused question
    let question;
    if (availableQuestions.length > 0) {
        question = availableQuestions[Math.floor(Math.random() * availableQuestions.length)];
    } else {
        const allQuestions = QUESTION_DATABASE[subject].filter(q => 
            !APP_STATE.sessionData.usedQuestions.has(q.id)
        );
        if (allQuestions.length === 0) {
            // All questions used, reset used questions
            APP_STATE.sessionData.usedQuestions.clear();
            question = QUESTION_DATABASE[subject][0];
        } else {
            question = allQuestions[Math.floor(Math.random() * allQuestions.length)];
        }
    }
    
    APP_STATE.currentQuestion = question;
    APP_STATE.sessionData.usedQuestions.add(question.id);
    
    // Update UI
    displayQuestion(question);
}

function displayQuestion(question) {
    // Update question text
    questionText.textContent = question.text;
    
    // Update topic tag
    topicTag.textContent = question.topic;
    
    // Update difficulty display
    difficultyDisplay.textContent = question.difficulty.charAt(0).toUpperCase() + question.difficulty.slice(1);
    difficultyDisplay.dataset.difficulty = question.difficulty;
    
    // Show/hide calculator indicator
    if (question.needsCalculator) {
        calcIndicator.style.display = 'inline-block';
        toggleCalculatorBtn.style.display = 'inline-flex';
    } else {
        calcIndicator.style.display = 'none';
        toggleCalculatorBtn.style.display = 'none';
    }
    
    // Clear options
    optionsContainer.innerHTML = '';
    
    // Add options
    const letters = ['A', 'B', 'C', 'D', 'E'];
    question.options.forEach((option, index) => {
        const optionBtn = document.createElement('button');
        optionBtn.className = 'option-btn';
        optionBtn.innerHTML = `
            <span class="option-letter">${letters[index]}</span>
            <span class="option-text">${option}</span>
        `;
        optionBtn.dataset.index = index;
        
        optionBtn.addEventListener('click', () => selectAnswer(index));
        
        optionsContainer.appendChild(optionBtn);
    });
    
    // Update hint
    hintText.innerHTML = `<strong>Hint:</strong> ${question.hint}`;
    hintText.style.display = 'none';
    
    // Reset button states
    nextBtn.disabled = true;
    hintBtn.disabled = false;
    
    // Update counters
    updateQuizCounters();
}

function selectAnswer(selectedIndex) {
    const question = APP_STATE.currentQuestion;
    const isCorrect = selectedIndex === question.correctAnswer;
    
    // Disable all option buttons
    document.querySelectorAll('.option-btn').forEach(btn => {
        btn.disabled = true;
        btn.classList.remove('selected');
        
        const btnIndex = parseInt(btn.dataset.index);
        if (btnIndex === question.correctAnswer) {
            btn.classList.add('correct');
        } else if (btnIndex === selectedIndex && !isCorrect) {
            btn.classList.add('incorrect');
        }
    });
    
    // Mark selected option
    const selectedBtn = document.querySelector(`.option-btn[data-index="${selectedIndex}"]`);
    selectedBtn.classList.add('selected');
    
    // Update progress
    updateProgress(isCorrect);
    
    // Enable next button
    nextBtn.disabled = false;
}

function updateProgress(isCorrect) {
    const subject = APP_STATE.currentSubject;
    const progress = APP_STATE.userProgress[subject];
    
    // Update session data
    APP_STATE.sessionData.questionsAnswered++;
    
    if (isCorrect) {
        // Increase streak
        APP_STATE.sessionData.currentStreak++;
        progress.streak = APP_STATE.sessionData.currentStreak;
        progress.bestStreak = Math.max(progress.bestStreak, progress.streak);
        
        // Update score
        const scoreIncrease = 10 * (APP_STATE.sessionData.currentDifficulty === 'hard' ? 2 : 
                                   APP_STATE.sessionData.currentDifficulty === 'medium' ? 1.5 : 1);
        const currentScore = parseInt(scoreElement.textContent);
        scoreElement.textContent = currentScore + Math.floor(scoreIncrease);
        
        // Increase difficulty if streak is high
        if (APP_STATE.sessionData.currentStreak >= 3 && 
            APP_STATE.sessionData.currentDifficulty !== 'hard') {
            APP_STATE.sessionData.currentDifficulty = 
                APP_STATE.sessionData.currentDifficulty === 'easy' ? 'medium' : 'hard';
        }
        
        // Update correct count
        progress.correct++;
    } else {
        // Reset streak
        APP_STATE.sessionData.currentStreak = 0;
        progress.streak = 0;
        
        // Decrease difficulty
        if (APP_STATE.sessionData.currentDifficulty !== 'easy') {
            APP_STATE.sessionData.currentDifficulty = 
                APP_STATE.sessionData.currentDifficulty === 'hard' ? 'medium' : 'easy';
        }
    }
    
    // Update answered count
    progress.answered++;
    
    // Update topic performance
    const topic = APP_STATE.currentQuestion.topic;
    if (!progress.topics[topic]) {
        progress.topics[topic] = { answered: 0, correct: 0 };
    }
    progress.topics[topic].answered++;
    if (isCorrect) progress.topics[topic].correct++;
    
    // Update UI
    updateQuizCounters();
    
    // Save progress
    saveProgress();
}

function updateQuizCounters() {
    const subject = APP_STATE.currentSubject;
    const progress = APP_STATE.userProgress[subject];
    const totalQuestions = QUESTION_DATABASE[subject].length;
    
    // Update counters
    questionCounter.textContent = `${APP_STATE.sessionData.questionsAnswered + 1}/10`;
    streakCounter.textContent = APP_STATE.sessionData.currentStreak;
    
    // Update progress bar
    const progressPercentage = ((progress.answered) / totalQuestions) * 100;
    progressFill.style.width = `${Math.min(progressPercentage, 100)}%`;
    progressPercent.textContent = `${Math.round(progressPercentage)}%`;
}

function nextQuestion() {
    if (APP_STATE.sessionData.questionsAnswered >= 10) {
        endQuiz();
    } else {
        loadNextQuestion();
    }
}

function endQuiz() {
    questionText.textContent = 'Quiz Complete! 🎉';
    optionsContainer.innerHTML = `
        <div class="quiz-complete">
            <h3>Great Job!</h3>
            <p>You answered ${APP_STATE.sessionData.questionsAnswered} questions.</p>
            <p>Final score: ${scoreElement.textContent}</p>
            <p>Best streak: ${APP_STATE.userProgress[APP_STATE.currentSubject].bestStreak}</p>
            <button id="continue-btn" class="btn next-btn">Continue Practicing</button>
        </div>
    `;
    
    document.getElementById('continue-btn').addEventListener('click', () => {
        APP_STATE.sessionData.questionsAnswered = 0;
        loadNextQuestion();
    });
    
    nextBtn.style.display = 'none';
}

function restartQuiz() {
    const subject = APP_STATE.currentSubject;
    startQuiz(subject);
}

function toggleHint() {
    hintText.style.display = hintText.style.display === 'none' ? 'block' : 'none';
    hintBtn.textContent = hintText.style.display === 'none' ? '💡 Show Hint' : '💡 Hide Hint';
}

// ============================================
// 7. PROGRESS MANAGEMENT
// ============================================

function saveProgress() {
    try {
        const data = {
            userProgress: APP_STATE.userProgress,
            settings: APP_STATE.settings
        };
        localStorage.setItem('eduadapt_progress', JSON.stringify(data));
        console.log('Progress saved successfully');
    } catch (error) {
        console.error('Error saving progress:', error);
    }
}

function loadProgress() {
    try {
        const savedData = localStorage.getItem('eduadapt_progress');
        if (savedData) {
            const data = JSON.parse(savedData);
            APP_STATE.userProgress = data.userProgress || APP_STATE.userProgress;
            APP_STATE.settings = data.settings || APP_STATE.settings;
            console.log('Progress loaded successfully');
        }
    } catch (error) {
        console.error('Error loading progress:', error);
    }
}

function updateSubjectProgress() {
    subjectCards.forEach(card => {
        const subject = card.dataset.subject;
        const progress = APP_STATE.userProgress[subject];
        const totalQuestions = QUESTION_DATABASE[subject].length;
        const percentage = totalQuestions > 0 ? Math.round((progress.answered / totalQuestions) * 100) : 0;
        
        const progressCircle = card.querySelector('.progress-circle');
        progressCircle.dataset.progress = percentage;
        progressCircle.style.background = `conic-gradient(var(--primary-green) 0% ${percentage}%, var(--border-color) ${percentage}% 100%)`;
        progressCircle.querySelector('span').textContent = `${percentage}%`;
    });
}

// ============================================
// 8. DASHBOARD FUNCTIONS
// ============================================

function updateDashboard() {
    // Calculate totals
    let totalAnswered = 0;
    let totalCorrect = 0;
    let overallAccuracy = 0;
    let bestStreak = 0;
    
    Object.values(APP_STATE.userProgress).forEach(progress => {
        totalAnswered += progress.answered;
        totalCorrect += progress.correct;
        bestStreak = Math.max(bestStreak, progress.bestStreak);
    });
    
    if (totalAnswered > 0) {
        overallAccuracy = Math.round((totalCorrect / totalAnswered) * 100);
    }
    
    // Update stats
    totalQuestionsElement.textContent = '179';
    answeredQuestionsElement.textContent = totalAnswered;
    overallAccuracyElement.textContent = `${overallAccuracy}%`;
    bestStreakElement.textContent = bestStreak;
    
    // Update subject details
    updateSubjectDetails();
    
    // Update charts
    updateCharts();
}

function updateSubjectDetails() {
    let html = '';
    
    Object.entries(APP_STATE.userProgress).forEach(([subject, progress]) => {
        const totalQuestions = QUESTION_DATABASE[subject].length;
        const accuracy = progress.answered > 0 ? 
            Math.round((progress.correct / progress.answered) * 100) : 0;
        
        html += `
            <div class="subject-detail">
                <span class="subject-name">${subject.charAt(0).toUpperCase() + subject.slice(1)}</span>
                <div class="subject-stats">
                    <span>${progress.answered}/${totalQuestions}</span>
                    <span>${accuracy}% accuracy</span>
                    <span>Streak: ${progress.streak}</span>
                </div>
            </div>
        `;
    });
    
    subjectDetailsElement.innerHTML = html;
}

function updateCharts() {
    // Subject Performance Chart
    const subjectCtx = document.getElementById('subject-chart').getContext('2d');
    const subjects = Object.keys(APP_STATE.userProgress);
    const accuracyData = subjects.map(subject => {
        const progress = APP_STATE.userProgress[subject];
        return progress.answered > 0 ? 
            Math.round((progress.correct / progress.answered) * 100) : 0;
    });
    
    new Chart(subjectCtx, {
        type: 'bar',
        data: {
            labels: subjects.map(s => s.charAt(0).toUpperCase() + s.slice(1)),
            datasets: [{
                label: 'Accuracy %',
                data: accuracyData,
                backgroundColor: [
                    'rgba(30, 107, 82, 0.8)',
                    'rgba(44, 90, 160, 0.8)',
                    'rgba(255, 107, 53, 0.8)'
                ],
                borderColor: [
                    'rgb(30, 107, 82)',
                    'rgb(44, 90, 160)',
                    'rgb(255, 107, 53)'
                ],
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100
                }
            }
        }
    });
}

function exportProgressData() {
    const dataStr = JSON.stringify(APP_STATE.userProgress, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `eduadapt-progress-${new Date().toISOString().split('T')[0]}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
}

function resetProgressData() {
    if (confirm('Are you sure you want to reset all progress? This cannot be undone.')) {
        APP_STATE.userProgress = {
            chemistry: { answered: 0, correct: 0, streak: 0, bestStreak: 0, topics: {} },
            mathematics: { answered: 0, correct: 0, streak: 0, bestStreak: 0, topics: {} },
            english: { answered: 0, correct: 0, streak: 0, bestStreak: 0, topics: {} }
        };
        saveProgress();
        updateSubjectProgress();
        updateDashboard();
        alert('All progress has been reset.');
    }
}

// ============================================
// 9. THEME MANAGEMENT
// ============================================

function toggleTheme() {
    const newTheme = APP_STATE.settings.theme === 'light' ? 'dark' : 'light';
    applyTheme(newTheme);
    APP_STATE.settings.theme = newTheme;
    saveProgress();
}

function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const themeIcon = document.querySelector('.theme-icon');
    themeIcon.textContent = theme === 'light' ? '🌙' : '☀️';
}

// ============================================
// 10. OFFLINE MANAGEMENT
// ============================================

function updateOnlineStatus() {
    const isOnline = navigator.onLine;
    APP_STATE.settings.offlineMode = !isOnline;
    
    if (!isOnline) {
        offlineIndicator.style.display = 'block';
    } else {
        offlineIndicator.style.display = 'none';
    }
}

// ============================================
// 11. PWA INSTALLATION
// ============================================

let deferredPrompt;
const installBtn = document.getElementById('install-btn');

window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    installBtn.style.display = 'block';
    
    installBtn.addEventListener('click', () => {
        installBtn.style.display = 'none';
        deferredPrompt.prompt();
        
        deferredPrompt.userChoice.then((choiceResult) => {
            if (choiceResult.outcome === 'accepted') {
                console.log('User accepted install');
            }
            deferredPrompt = null;
        });
    });
});

// ============================================
// INITIALIZE THE APP
// ============================================

// Initialize when ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
} else {
    initApp();
}