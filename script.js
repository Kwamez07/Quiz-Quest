const questionDatabase = {
            easy: [
                { q: "What is 2 + 2?", opts: ["3", "4", "5", "6"], correct: 1, category: "Math" },
                { q: "What color is the sky?", opts: ["Red", "Blue", "Green", "Yellow"], correct: 1, category: "Nature" },
                { q: "How many days in a week?", opts: ["5", "6", "7", "8"], correct: 2, category: "Time" },
                { q: "What is the capital of USA?", opts: ["New York", "Washington DC", "Los Angeles", "Chicago"], correct: 1, category: "Geography" },
                { q: "How many continents are there?", opts: ["5", "6", "7", "8"], correct: 2, category: "Geography" }
            ],
            medium: [
                { q: "What is the capital of France?", opts: ["London", "Berlin", "Paris", "Madrid"], correct: 2, category: "Geography" },
                { q: "Which planet is known as the Red Planet?", opts: ["Venus", "Mars", "Jupiter", "Saturn"], correct: 1, category: "Science" },
                { q: "Who painted the Mona Lisa?", opts: ["Van Gogh", "Picasso", "Da Vinci", "Michelangelo"], correct: 2, category: "Art" },
                { q: "What is the largest ocean?", opts: ["Atlantic", "Indian", "Arctic", "Pacific"], correct: 3, category: "Geography" },
                { q: "In which year did WW2 end?", opts: ["1943", "1944", "1945", "1946"], correct: 2, category: "History" }
            ],
            hard: [
                { q: "What is the speed of light in vacuum?", opts: ["299,792 km/s", "199,792 km/s", "399,792 km/s", "99,792 km/s"], correct: 0, category: "Physics" },
                { q: "What is the atomic number of Gold?", opts: ["47", "79", "92", "118"], correct: 1, category: "Chemistry" },
                { q: "In what year did the Byzantine Empire fall?", opts: ["1453", "1492", "1066", "1215"], correct: 0, category: "History" },
                { q: "Who wrote 'One Hundred Years of Solitude'?", opts: ["Borges", "Garcia Marquez", "Neruda", "Allende"], correct: 1, category: "Literature" },
                { q: "What is the smallest country by area?", opts: ["Monaco", "Vatican City", "San Marino", "Liechtenstein"], correct: 1, category: "Geography" }
            ]
        };
                // Game State
        let gameState = {
            currentMode: 'classic',
            currentQuestionIndex: 0,
            score: 0,
            streak: 0,
            bestStreak: 0,
            lives: 3,
            timeLeft: 15,
            selectedQuestions: [],
            timerInterval: null,
            lifelines: {
                fiftyFifty: 3,
                extraTime: 3,
                skip: 2
            },
            correctAnswers: 0,
            totalAnswers: 0,
            gameStartTime: null,
            timeAttackScore: 0,
            survivalLevel: 1
        };

        // Player Progress
        let playerData = {
            level: 1,
            xp: 0,
            totalXP: 0,
            highScore: 0,
            achievements: [],
            gamesPlayed: 0,
            totalCorrect: 0,
            totalQuestions: 0,
            bestStreak: 0
        };

        // Achievements System
        const achievements = {
            firstWin: { name: "First Victory", desc: "Win your first game", icon: "🎯", xp: 50 },
            perfectGame: { name: "Perfectionist", desc: "Get 100% accuracy", icon: "💯", xp: 200 },
            streakMaster: { name: "On Fire", desc: "Get a 5 streak", icon: "🔥", xp: 100 },
            speedDemon: { name: "Speed Demon", desc: "Answer 5 questions in under 5 seconds each", icon: "⚡", xp: 150 },
            survivor: { name: "Survivor", desc: "Complete survival mode", icon: "🛡️", xp: 300 },
            timeLord: { name: "Time Lord", desc: "Score 20+ in time attack", icon: "⏰", xp: 250 },
            quizMaster: { name: "Quiz Master", desc: "Reach level 10", icon: "🏆", xp: 500 },
            dedicated: { name: "Dedicated", desc: "Play 10 games", icon: "📚", xp: 100 }
        };

        // Initialize Game
        function init() {
            loadPlayerData();
            updateUI();
            console.log("Game initialized");
        }

        function loadPlayerData() {
            const saved = localStorage.getItem('quizQuestPlayerData');
            if (saved) {
                playerData = JSON.parse(saved);
            }
        }

        function savePlayerData() {
            localStorage.setItem('quizQuestPlayerData', JSON.stringify(playerData));
        }

        function updateUI() {
            document.getElementById('playerLevel').textContent = playerData.level;
            document.getElementById('playerXP').textContent = `${playerData.xp}/${playerData.level * 100}`;
            document.getElementById('highScoreDisplay').textContent = playerData.highScore;
            document.getElementById('achievementCount').textContent = playerData.achievements.length;
        }

        function selectGameMode(mode) {
            console.log("Game mode selected:", mode);
            gameState.currentMode = mode;
            startGame();
        }

        function startGame() {
            console.log("Starting game with mode:", gameState.currentMode);
            
            // Reset game state
            gameState.currentQuestionIndex = 0;
            gameState.score = 0;
            gameState.streak = 0;
            gameState.bestStreak = 0;
            gameState.correctAnswers = 0;
            gameState.totalAnswers = 0;
            gameState.gameStartTime = Date.now();
            gameState.lives = gameState.currentMode === 'survival' ? 3 : 0;
            gameState.survivalLevel = 1;
            gameState.timeAttackScore = 0;

            // Reset lifelines for new game
            if (gameState.currentMode === 'classic' || gameState.currentMode === 'challenge') {
                gameState.lifelines = { fiftyFifty: 3, extraTime: 3, skip: 2 };
            } else {
                gameState.lifelines = { fiftyFifty: 1, extraTime: 1, skip: 1 };
            }

            // Prepare questions based on mode
            prepareQuestions(gameState.currentMode);

            // Update UI
            updateLifelineUI();
            document.getElementById('currentScore').textContent = '0';
            document.getElementById('streakCount').textContent = '0';

            // Show quiz screen
            switchScreen('startScreen', 'quizScreen');

            // Load first question
            setTimeout(() => {
                loadQuestion();
            }, 500);
        }

        function prepareQuestions(mode) {
            console.log("Preparing questions for mode:", mode);
            const allQuestions = [
                ...questionDatabase.easy,
                ...questionDatabase.medium,
                ...questionDatabase.hard
            ];

            if (mode === 'challenge') {
                // Daily challenge - mix of difficulties
                gameState.selectedQuestions = [...allQuestions].sort(() => 0.5 - Math.random()).slice(0, 10);
            } else if (mode === 'survival') {
                // Start with easy, get progressively harder
                gameState.selectedQuestions = [...questionDatabase.easy].sort(() => 0.5 - Math.random()).slice(0, 5);
            } else {
                // Classic and time attack - random mix
                gameState.selectedQuestions = [...allQuestions].sort(() => 0.5 - Math.random()).slice(0, 10);
            }
            
            console.log("Questions prepared:", gameState.selectedQuestions.length);
        }

        function loadQuestion() {
            console.log("Loading question:", gameState.currentQuestionIndex);
            clearInterval(gameState.timerInterval);

            if (gameState.currentQuestionIndex >= gameState.selectedQuestions.length) {
                console.log("No more questions, showing results");
                showResults();
                return;
            }

            const question = gameState.selectedQuestions[gameState.currentQuestionIndex];
            const timeLimit = gameState.currentMode === 'timeAttack' ? 10 : 15;
            gameState.timeLeft = timeLimit;

            // Update progress
            const totalQuestions = gameState.currentMode === 'timeAttack' ? '∞' : gameState.selectedQuestions.length;
            document.getElementById('totalQuestions').textContent = totalQuestions;
            document.getElementById('currentQuestion').textContent = gameState.currentQuestionIndex + 1;

            // Update progress bar
            const progress = ((gameState.currentQuestionIndex + 1) / gameState.selectedQuestions.length) * 100;
            document.getElementById('progressBar').style.width = progress + '%';

            // Load question
            document.getElementById('questionText').textContent = question.q;

            // Load options
            const optionsContainer = document.getElementById('optionsContainer');
            optionsContainer.innerHTML = '';

            question.opts.forEach((option, index) => {
                const optionElement = document.createElement('div');
                optionElement.className = 'option';
                optionElement.innerHTML = `
                    <span class="option-label">${String.fromCharCode(65 + index)}.</span>
                    <span class="option-text">${option}</span>
                `;
                optionElement.onclick = () => selectAnswer(index);
                optionsContainer.appendChild(optionElement);
            });

            // Start timer
            startTimer();

            // Hide next button
            document.getElementById('nextBtn').style.display = 'none';
        }

        function startTimer() {
            updateTimer();
            gameState.timerInterval = setInterval(() => {
                gameState.timeLeft--;
                updateTimer();

                if (gameState.timeLeft <= 0) {
                    clearInterval(gameState.timerInterval);
                    handleTimeout();
                }
            }, 1000);
        }

        function updateTimer() {
            const timerCircle = document.getElementById('timer');
            const timerText = document.getElementById('timerText');
            const timeLimit = gameState.currentMode === 'timeAttack' ? 10 : 15;
            const progress = ((timeLimit - gameState.timeLeft) / timeLimit) * 100;

            timerCircle.style.setProperty('--progress', progress + '%');
            timerText.textContent = gameState.timeLeft;

            // Change color when time is running out
            if (gameState.timeLeft <= 5) {
                timerCircle.style.background = `conic-gradient(#f44336 ${progress}%, rgba(255, 255, 255, 0.1) ${progress}%)`;
                timerText.style.color = '#f44336';
            } else {
                timerCircle.style.background = `conic-gradient(#ff6ec7 ${progress}%, rgba(255, 255, 255, 0.1) ${progress}%)`;
                timerText.style.color = '#fff';
            }
        }

        function selectAnswer(index) {
            clearInterval(gameState.timerInterval);

            const question = gameState.selectedQuestions[gameState.currentQuestionIndex];
            const options = document.querySelectorAll('.option');
            const timeTaken = 15 - gameState.timeLeft;

            // Disable all options
            options.forEach(option => {
                option.classList.add('disabled');
            });

            // Check answer
            gameState.totalAnswers++;
            if (index === question.correct) {
                options[index].classList.add('correct');
                gameState.score++;
                gameState.correctAnswers++;
                gameState.streak++;
                
                if (gameState.streak > gameState.bestStreak) {
                    gameState.bestStreak = gameState.streak;
                }

                // Calculate points based on speed
                let points = 10;
                if (timeTaken < 3) points = 20;
                else if (timeTaken < 5) points = 15;
                
                gameState.score += points - 10;
                
                createStarParticles(options[index]);
                
                // Check for achievements
                checkAchievements();
            } else {
                options[index].classList.add('incorrect');
                options[question.correct].classList.add('correct');
                gameState.streak = 0;

                if (gameState.currentMode === 'survival') {
                    gameState.lives--;
                    if (gameState.lives <= 0) {
                        showResults();
                        return;
                    }
                }
            }

            // Update UI
            document.getElementById('currentScore').textContent = gameState.score;
            document.getElementById('streakCount').textContent = gameState.streak;

            // Show next button or continue
            if (gameState.currentMode === 'timeAttack') {
                setTimeout(() => {
                    gameState.currentQuestionIndex++;
                    if (gameState.currentQuestionIndex < gameState.selectedQuestions.length) {
                        loadQuestion();
                    } else {
                        prepareQuestions('timeAttack');
                        gameState.currentQuestionIndex = 0;
                        loadQuestion();
                    }
                }, 1500);
            } else {
                document.getElementById('nextBtn').style.display = 'block';
            }
        }

        function handleTimeout() {
            const question = gameState.selectedQuestions[gameState.currentQuestionIndex];
            const options = document.querySelectorAll('.option');

            options.forEach(option => {
                option.classList.add('disabled');
            });

            options[question.correct].classList.add('correct');
            gameState.streak = 0;
            gameState.totalAnswers++;

            if (gameState.currentMode === 'survival') {
                gameState.lives--;
                if (gameState.lives <= 0) {
                    showResults();
                    return;
                }
            }

            document.getElementById('streakCount').textContent = '0';
            document.getElementById('nextBtn').style.display = 'block';
        }

        function nextQuestion() {
            gameState.currentQuestionIndex++;
            
            if (gameState.currentQuestionIndex < gameState.selectedQuestions.length) {
                loadQuestion();
            } else {
                showResults();
            }
        }

        function useFiftyFifty() {
            if (gameState.lifelines.fiftyFifty <= 0) return;

            gameState.lifelines.fiftyFifty--;
            updateLifelineUI();

            const question = gameState.selectedQuestions[gameState.currentQuestionIndex];
            const options = document.querySelectorAll('.option');
            const wrongOptions = [];

            options.forEach((option, index) => {
                if (index !== question.correct && option.style.visibility !== 'hidden') {
                    wrongOptions.push(index);
                }
            });

            // Remove 2 wrong options
            const toRemove = wrongOptions.sort(() => 0.5 - Math.random()).slice(0, 2);
            toRemove.forEach(index => {
                options[index].style.visibility = 'hidden';
            });
        }

        function useExtraTime() {
            if (gameState.lifelines.extraTime <= 0) return;

            gameState.lifelines.extraTime--;
            updateLifelineUI();
            gameState.timeLeft += 10;
        }

        function useSkip() {
            if (gameState.lifelines.skip <= 0) return;

            gameState.lifelines.skip--;
            updateLifelineUI();
            clearInterval(gameState.timerInterval);
            
            if (gameState.currentMode === 'timeAttack') {
                gameState.currentQuestionIndex++;
                if (gameState.currentQuestionIndex >= gameState.selectedQuestions.length) {
                    prepareQuestions('timeAttack');
                    gameState.currentQuestionIndex = 0;
                }
                loadQuestion();
            } else {
                nextQuestion();
            }
        }

        function updateLifelineUI() {
            document.getElementById('fiftyCount').textContent = gameState.lifelines.fiftyFifty;
            document.getElementById('timeCount').textContent = gameState.lifelines.extraTime;
            document.getElementById('skipCount').textContent = gameState.lifelines.skip;

            document.getElementById('fiftyFifty').classList.toggle('disabled', gameState.lifelines.fiftyFifty <= 0);
            document.getElementById('extraTime').classList.toggle('disabled', gameState.lifelines.extraTime <= 0);
            document.getElementById('skip').classList.toggle('disabled', gameState.lifelines.skip <= 0);
        }

        function showResults() {
            clearInterval(gameState.timerInterval);

            // Calculate stats
            const accuracy = gameState.totalAnswers > 0 ? 
                Math.round((gameState.correctAnswers / gameState.totalAnswers) * 100) : 0;
            const xpGained = calculateXP();

            // Update player data
            playerData.gamesPlayed++;
            playerData.totalCorrect += gameState.correctAnswers;
            playerData.totalQuestions += gameState.totalAnswers;
            playerData.totalXP += xpGained;
            
            // Check for level up
            const newLevel = Math.floor(playerData.totalXP / 100) + 1;
            if (newLevel > playerData.level) {
                playerData.level = newLevel;
                showAchievement('Level Up!', `You reached level ${newLevel}!`);
            }

            // Update high score
            if (gameState.score > playerData.highScore) {
                playerData.highScore = gameState.score;
                createConfetti();
            }

            if (gameState.bestStreak > playerData.bestStreak) {
                playerData.bestStreak = gameState.bestStreak;
            }

            // Update UI
            document.getElementById('finalScore').textContent = gameState.score;
            document.getElementById('accuracy').textContent = accuracy + '%';
            document.getElementById('bestStreak').textContent = gameState.bestStreak;
            document.getElementById('xpGained').textContent = '+' + xpGained;

            // Check for new achievements
            const newAchievements = checkEndGameAchievements();
            if (newAchievements.length > 0) {
                document.getElementById('newAchievements').style.display = 'block';
                const achievementList = document.getElementById('achievementList');
                achievementList.innerHTML = '';
                
                newAchievements.forEach(ach => {
                    const badge = document.createElement('div');
                    badge.className = 'achievement-badge';
                    badge.textContent = ach.icon;
                    badge.title = ach.name;
                    achievementList.appendChild(badge);
                });
            } else {
                document.getElementById('newAchievements').style.display = 'none';
            }

            savePlayerData();
            updateUI();

            // Switch to result screen
            switchScreen('quizScreen', 'resultScreen');
        }

        function calculateXP() {
            let xp = 0;
            xp += gameState.score * 2;
            xp += gameState.bestStreak * 10;
            
            if (gameState.currentMode === 'survival') xp += 50;
            if (gameState.currentMode === 'timeAttack' && gameState.score > 20) xp += 30;
            
            return xp;
        }

        function checkAchievements() {
            // First win
            if (playerData.gamesPlayed === 1 && !playerData.achievements.includes('firstWin')) {
                unlockAchievement('firstWin');
            }

            // Streak master
            if (gameState.streak >= 5 && !playerData.achievements.includes('streakMaster')) {
                unlockAchievement('streakMaster');
            }

            // Speed demon
            if (gameState.timeLeft > 10 && gameState.correctAnswers >= 5 && !playerData.achievements.includes('speedDemon')) {
                unlockAchievement('speedDemon');
            }
        }

        function checkEndGameAchievements() {
            const newAchievements = [];

            // Perfect game
            if (gameState.correctAnswers === gameState.totalAnswers && gameState.totalAnswers >= 5 && !playerData.achievements.includes('perfectGame')) {
                unlockAchievement('perfectGame');
                newAchievements.push(achievements.perfectGame);
            }

            // Time lord
            if (gameState.currentMode === 'timeAttack' && gameState.score >= 20 && !playerData.achievements.includes('timeLord')) {
                unlockAchievement('timeLord');
                newAchievements.push(achievements.timeLord);
            }

            // Survivor
            if (gameState.currentMode === 'survival' && gameState.score >= 10 && !playerData.achievements.includes('survivor')) {
                unlockAchievement('survivor');
                newAchievements.push(achievements.survivor);
            }

            // Quiz master
            if (playerData.level >= 10 && !playerData.achievements.includes('quizMaster')) {
                unlockAchievement('quizMaster');
                newAchievements.push(achievements.quizMaster);
            }

            // Dedicated
            if (playerData.gamesPlayed >= 10 && !playerData.achievements.includes('dedicated')) {
                unlockAchievement('dedicated');
                newAchievements.push(achievements.dedicated);
            }

            return newAchievements;
        }

        function unlockAchievement(achievementId) {
            if (!playerData.achievements.includes(achievementId)) {
                playerData.achievements.push(achievementId);
                const achievement = achievements[achievementId];
                showAchievement(achievement.name, achievement.desc);
                playerData.totalXP += achievement.xp;
            }
        }

        function showAchievement(title, desc) {
            const popup = document.getElementById('achievementPopup');
            document.getElementById('achievementDesc').textContent = desc;
            popup.classList.add('show');
            
            setTimeout(() => {
                popup.classList.remove('show');
            }, 3000);
        }

        function createStarParticles(element) {
            const rect = element.getBoundingClientRect();
            
            for (let i = 0; i < 15; i++) {
                const particle = document.createElement('div');
                particle.className = 'particle star-particle';
                particle.style.left = rect.left + rect.width / 2 + 'px';
                particle.style.top = rect.top + rect.height / 2 + 'px';
                particle.style.setProperty('--x', (Math.random() - 0.5) * 200 + 'px');
                particle.style.setProperty('--y', (Math.random() - 0.5) * 200 + 'px');
                
                document.body.appendChild(particle);
                
                setTimeout(() => {
                    particle.remove();
                }, 1000);
            }
        }

        function createConfetti() {
            for (let i = 0; i < 50; i++) {
                setTimeout(() => {
                    const confetti = document.createElement('div');
                    confetti.className = 'particle confetti';
                    confetti.style.left = Math.random() * window.innerWidth + 'px';
                    confetti.style.top = -20 + 'px';
                    confetti.style.transform = `rotate(${Math.random() * 360}deg)`;
                    
                    document.body.appendChild(confetti);
                    
                    setTimeout(() => {
                        confetti.remove();
                    }, 3000);
                }, i * 30);
            }
        }

        function playAgain() {
            startGame();
        }

        function backToMenu() {
            switchScreen('resultScreen', 'startScreen');
        }

        function showProfile() {
            const totalAchievements = Object.keys(achievements).length;
            const accuracy = playerData.totalQuestions > 0 ? 
                Math.round((playerData.totalCorrect / playerData.totalQuestions) * 100) : 0;
            
            alert(`📊 Profile Stats:\n\n` +
                  `🎮 Level: ${playerData.level}\n` +
                  `⭐ Total XP: ${playerData.totalXP}\n` +
                  `🏆 High Score: ${playerData.highScore}\n` +
                  `🔥 Best Streak: ${playerData.bestStreak}\n` +
                  `📈 Games Played: ${playerData.gamesPlayed}\n` +
                  `✅ Total Correct: ${playerData.totalCorrect}\n` +
                  `❓ Total Questions: ${playerData.totalQuestions}\n` +
                  `🎯 Overall Accuracy: ${accuracy}%\n` +
                  `🏅 Achievements: ${playerData.achievements.length}/${totalAchievements}`);
        }

        function switchScreen(fromId, toId) {
            console.log(`Switching from ${fromId} to ${toId}`);
            const fromScreen = document.getElementById(fromId);
            const toScreen = document.getElementById(toId);
            
            fromScreen.classList.add('hidden');
            setTimeout(() => {
                toScreen.classList.remove('hidden');
            }, 400);
        }

        // Initialize on load
        window.onload = init;