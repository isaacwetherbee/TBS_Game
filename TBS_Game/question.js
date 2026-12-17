class question {

    // Shared question database
    static questions = [];

    constructor(questionText, correctAnswer, wrongAnswers) {

        this.questionText = questionText;

        this.correctAnswer = correctAnswer;

        // Combine all four possible answers
        this.options = [
            correctAnswer,
            ...wrongAnswers
        ];

        // Corresponding arrow keys
        this.keys = [
            "arrowup",
            "arrowdown",
            "arrowleft",
            "arrowright"
        ];

        // Randomize answer positions
        this.shuffleAnswers();
    }

    // ==========================================
    // LOAD QUESTIONS FROM TEXT FILE
    // ==========================================

    static async loadQuestions(fileName = "questions.txt") {

        const text = questionData;

        // Separate individual question blocks
        const blocks = text.trim().split(/\r?\n\s*\r?\n/);

        this.questions = [];

    // Rest of existing function

        for (let block of blocks) {

            let questionText = "";
            let correctAnswer = "";
            let wrongAnswers = [];

            const lines = block.split(/\r?\n/);

            for (let line of lines) {

                line = line.trim();

                if (line.startsWith("Question:")) {

                    questionText =
                        line.substring(9).trim();
                }

                else if (line.startsWith("Correct:")) {

                    correctAnswer =
                        line.substring(8).trim();
                }

                else if (line.startsWith("Wrong:")) {

                    wrongAnswers.push(
                        line.substring(6).trim()
                    );
                }
            }

            // Validate question
            if (
                questionText &&
                correctAnswer &&
                wrongAnswers.length === 3 &&
                wrongAnswers.every(answer => answer !== "") &&
                new Set([
                    correctAnswer,
                    ...wrongAnswers
                ]).size === 4
            ) {

                this.questions.push({
                    questionText,
                    correctAnswer,
                    wrongAnswers
                });

            }
            else {

                console.warn(
                    "Invalid question block:",
                    block
                );
            }
        }

        if (this.questions.length === 0) {

            throw new Error("No valid questions were loaded.");
        }

        console.log(
            this.questions.length + " questions loaded."
        );
    }

    // ==========================================
    // SELECT RANDOM QUESTION
    // ==========================================

    static getRandomQuestion(previousQuestion = null) {

        if (this.questions.length === 0) {
            return null;
        }

        let availableQuestions = this.questions;

        // Prevent the same question appearing twice in a row
        if (previousQuestion && this.questions.length > 1) {

            availableQuestions = this.questions.filter(q =>
                q.questionText !== previousQuestion.questionText
            );

            // Fallback if no different questions exist
            if (availableQuestions.length === 0) {
                availableQuestions = this.questions;
            }
        }

        let index = Math.floor(
            Math.random() * availableQuestions.length
        );

        let selected = availableQuestions[index];

        return new question(
            selected.questionText,
            selected.correctAnswer,
            selected.wrongAnswers
        );
    }

    // ==========================================
    // SHUFFLE ANSWERS
    // ==========================================

    shuffleAnswers() {

        for (let i = this.options.length - 1; i > 0; i--) {

            let j = Math.floor(
                Math.random() * (i + 1)
            );

            [
                this.options[i],
                this.options[j]
            ] = [
                    this.options[j],
                    this.options[i]
                ];
        }

        // Locate correct answer after shuffling
        this.correctIndex = this.options.indexOf(
            this.correctAnswer
        );
    }

    // ==========================================
    // GET ANSWER INDEX
    // ==========================================

    getAnswerIndex(key) {

        return this.keys.indexOf(
            String(key).toLowerCase()
        );
    }

    // ==========================================
    // GET SELECTED ANSWER
    // ==========================================

    getAnswer(key) {

        let index = this.getAnswerIndex(key);

        if (index === -1) {
            return null;
        }

        return this.options[index];
    }

    // ==========================================
    // CHECK ANSWER
    // ==========================================

    isCorrect(key) {

        let index = this.getAnswerIndex(key);

        return index !== -1 &&
            index === this.correctIndex;
    }

    // ==========================================
    // GET CORRECT ANSWER
    // ==========================================

    getCorrectAnswer() {

        return this.correctAnswer;
    }
}