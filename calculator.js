// ============================================
// EDUADAPT NG - SCIENTIFIC CALCULATOR
// ============================================

class ScientificCalculator {
    constructor() {
        this.display = document.getElementById('calc-display');
        this.historyElement = document.getElementById('calc-history');
        this.buttonsContainer = document.querySelector('.calculator-buttons');
        this.currentInput = '0';
        this.previousInput = '';
        this.operation = null;
        this.waitingForNewInput = false;
        this.calculationHistory = [];
        
        this.initializeButtons();
        this.updateDisplay();
    }

    initializeButtons() {
        const buttonLayout = [
            ['C', 'CE', '⌫', '÷', '√'],
            ['7', '8', '9', '×', 'x²'],
            ['4', '5', '6', '-', 'sin'],
            ['1', '2', '3', '+', 'cos'],
            ['0', '.', '±', '=', 'tan'],
            ['(', ')', 'π', 'e', 'log']
        ];

        buttonLayout.forEach(row => {
            row.forEach(buttonText => {
                const button = document.createElement('button');
                button.textContent = buttonText;
                button.className = 'calc-btn';
                
                // Add special classes for styling
                if (['+', '-', '×', '÷', '=', '±'].includes(buttonText)) {
                    button.classList.add('operator');
                } else if (['C', 'CE', '⌫', '√', 'x²', 'sin', 'cos', 'tan', 'π', 'e', 'log'].includes(buttonText)) {
                    button.classList.add('function');
                }
                
                button.addEventListener('click', () => this.handleButtonClick(buttonText));
                this.buttonsContainer.appendChild(button);
            });
        });
    }

    handleButtonClick(buttonText) {
        switch(buttonText) {
            case 'C':
                this.clearAll();
                break;
            case 'CE':
                this.clearEntry();
                break;
            case '⌫':
                this.backspace();
                break;
            case '±':
                this.toggleSign();
                break;
            case '=':
                this.calculate();
                break;
            case '+':
            case '-':
            case '×':
            case '÷':
                this.setOperation(buttonText);
                break;
            case '√':
                this.squareRoot();
                break;
            case 'x²':
                this.square();
                break;
            case 'sin':
                this.sin();
                break;
            case 'cos':
                this.cos();
                break;
            case 'tan':
                this.tan();
                break;
            case 'π':
                this.addPi();
                break;
            case 'e':
                this.addEuler();
                break;
            case 'log':
                this.logarithm();
                break;
            case '(':
            case ')':
                this.addParenthesis(buttonText);
                break;
            default:
                this.appendNumber(buttonText);
        }
        this.updateDisplay();
    }

    appendNumber(number) {
        if (this.waitingForNewInput) {
            this.currentInput = number;
            this.waitingForNewInput = false;
        } else {
            this.currentInput = this.currentInput === '0' ? number : this.currentInput + number;
        }
    }

    addDecimal() {
        if (this.waitingForNewInput) {
            this.currentInput = '0.';
            this.waitingForNewInput = false;
        } else if (!this.currentInput.includes('.')) {
            this.currentInput += '.';
        }
    }

    toggleSign() {
        this.currentInput = String(-parseFloat(this.currentInput));
    }

    clearAll() {
        this.currentInput = '0';
        this.previousInput = '';
        this.operation = null;
        this.waitingForNewInput = false;
    }

    clearEntry() {
        this.currentInput = '0';
    }

    backspace() {
        if (this.currentInput.length > 1) {
            this.currentInput = this.currentInput.slice(0, -1);
        } else {
            this.currentInput = '0';
        }
    }

    setOperation(op) {
        if (this.operation !== null && !this.waitingForNewInput) {
            this.calculate();
        }
        this.previousInput = this.currentInput;
        this.operation = op;
        this.waitingForNewInput = true;
    }

    calculate() {
        if (this.operation === null || this.waitingForNewInput) {
            return;
        }

        let result;
        const prev = parseFloat(this.previousInput);
        const current = parseFloat(this.currentInput);

        switch(this.operation) {
            case '+':
                result = prev + current;
                break;
            case '-':
                result = prev - current;
                break;
            case '×':
                result = prev * current;
                break;
            case '÷':
                result = current !== 0 ? prev / current : 'Error';
                break;
            default:
                return;
        }

        // Save to history
        this.addToHistory(`${this.previousInput} ${this.operation} ${this.currentInput} = ${result}`);
        
        this.currentInput = String(result);
        this.operation = null;
        this.previousInput = '';
        this.waitingForNewInput = true;
    }

    squareRoot() {
        const num = parseFloat(this.currentInput);
        if (num >= 0) {
            const result = Math.sqrt(num);
            this.addToHistory(`√(${num}) = ${result}`);
            this.currentInput = String(result);
            this.waitingForNewInput = true;
        } else {
            this.currentInput = 'Error';
        }
    }

    square() {
        const num = parseFloat(this.currentInput);
        const result = num * num;
        this.addToHistory(`(${num})² = ${result}`);
        this.currentInput = String(result);
        this.waitingForNewInput = true;
    }

    sin() {
        const num = parseFloat(this.currentInput);
        const result = Math.sin(num * Math.PI / 180); // Convert to radians
        this.addToHistory(`sin(${num}°) = ${result.toFixed(6)}`);
        this.currentInput = String(result.toFixed(6));
        this.waitingForNewInput = true;
    }

    cos() {
        const num = parseFloat(this.currentInput);
        const result = Math.cos(num * Math.PI / 180);
        this.addToHistory(`cos(${num}°) = ${result.toFixed(6)}`);
        this.currentInput = String(result.toFixed(6));
        this.waitingForNewInput = true;
    }

    tan() {
        const num = parseFloat(this.currentInput);
        const result = Math.tan(num * Math.PI / 180);
        this.addToHistory(`tan(${num}°) = ${result.toFixed(6)}`);
        this.currentInput = String(result.toFixed(6));
        this.waitingForNewInput = true;
    }

    logarithm() {
        const num = parseFloat(this.currentInput);
        if (num > 0) {
            const result = Math.log10(num);
            this.addToHistory(`log(${num}) = ${result.toFixed(6)}`);
            this.currentInput = String(result.toFixed(6));
            this.waitingForNewInput = true;
        } else {
            this.currentInput = 'Error';
        }
    }

    addPi() {
        if (this.waitingForNewInput || this.currentInput === '0') {
            this.currentInput = String(Math.PI);
        } else {
            this.currentInput += Math.PI;
        }
        this.waitingForNewInput = false;
    }

    addEuler() {
        if (this.waitingForNewInput || this.currentInput === '0') {
            this.currentInput = String(Math.E);
        } else {
            this.currentInput += Math.E;
        }
        this.waitingForNewInput = false;
    }

    addParenthesis(parenthesis) {
        this.currentInput += parenthesis;
        this.waitingForNewInput = false;
    }

    addToHistory(calculation) {
        this.calculationHistory.unshift(calculation);
        if (this.calculationHistory.length > 5) {
            this.calculationHistory.pop();
        }
        this.updateHistory();
    }

    updateHistory() {
        this.historyElement.innerHTML = this.calculationHistory
            .map(calc => `<div>${calc}</div>`)
            .join('');
    }

    updateDisplay() {
        this.display.value = this.currentInput;
    }
}

// Initialize calculator when modal opens
function initializeCalculator() {
    new ScientificCalculator();
}