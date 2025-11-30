// ========================================
// PERCENTAGE CALCULATOR
// ========================================

class PercentageCalculator {
    constructor() {
        this.currentTab = 'calculate';
        this.result = 0;
        
        this.init();
    }
    
    init() {
        this.setupTabs();
        this.setupCalculations();
        this.showTab(this.currentTab);
    }
    
    setupTabs() {
        const tabs = document.querySelectorAll('.tab-button');
        tabs.forEach(tab => {
            tab.addEventListener('click', (e) => {
                const tabName = e.target.dataset.tab;
                this.showTab(tabName);
            });
        });
    }
    
    showTab(tabName) {
        // Update active tab button
        document.querySelectorAll('.tab-button').forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.tab === tabName) {
                btn.classList.add('active');
            }
        });
        
        // Update active content
        document.querySelectorAll('.calculator-content').forEach(content => {
            content.classList.remove('active');
            if (content.id === `${tabName}-tab`) {
                content.classList.add('active');
            }
        });
        
        this.currentTab = tabName;
        this.updateDisplay(0);
    }
    
    setupCalculations() {
        // Calculate Percentage
        const calcForm = document.getElementById('calc-form');
        if (calcForm) {
            calcForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const percentage = parseFloat(document.getElementById('calc-percentage').value);
                const number = parseFloat(document.getElementById('calc-number').value);
                
                if (isNaN(percentage) || isNaN(number)) {
                    this.showError('Por favor ingresa valores válidos');
                    return;
                }
                
                const result = (percentage / 100) * number;
                this.updateDisplay(result);
                this.showResult(`${percentage}% de ${number} es`, result);
            });
        }
        
        // Calculate Increase
        const increaseForm = document.getElementById('increase-form');
        if (increaseForm) {
            increaseForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const number = parseFloat(document.getElementById('increase-number').value);
                const percentage = parseFloat(document.getElementById('increase-percentage').value);
                
                if (isNaN(number) || isNaN(percentage)) {
                    this.showError('Por favor ingresa valores válidos');
                    return;
                }
                
                const increase = (percentage / 100) * number;
                const result = number + increase;
                this.updateDisplay(result);
                this.showResult(`${number} + ${percentage}% es`, result);
            });
        }
        
        // Calculate Decrease
        const decreaseForm = document.getElementById('decrease-form');
        if (decreaseForm) {
            decreaseForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const number = parseFloat(document.getElementById('decrease-number').value);
                const percentage = parseFloat(document.getElementById('decrease-percentage').value);
                
                if (isNaN(number) || isNaN(percentage)) {
                    this.showError('Por favor ingresa valores válidos');
                    return;
                }
                
                const decrease = (percentage / 100) * number;
                const result = number - decrease;
                this.updateDisplay(result);
                this.showResult(`${number} - ${percentage}% es`, result);
            });
        }
        
        // Calculate Difference
        const diffForm = document.getElementById('diff-form');
        if (diffForm) {
            diffForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const number1 = parseFloat(document.getElementById('diff-number1').value);
                const number2 = parseFloat(document.getElementById('diff-number2').value);
                
                if (isNaN(number1) || isNaN(number2)) {
                    this.showError('Por favor ingresa valores válidos');
                    return;
                }
                
                const difference = ((number2 - number1) / number1) * 100;
                const result = Math.abs(difference);
                this.updateDisplay(result);
                
                const message = difference >= 0 
                    ? `Aumento de ${number1} a ${number2}` 
                    : `Disminución de ${number1} a ${number2}`;
                this.showResult(message, result);
            });
        }
    }
    
    updateDisplay(value) {
        const displayValue = document.querySelector('.display-value');
        if (displayValue) {
            // Animate number
            this.animateValue(displayValue, parseFloat(displayValue.textContent) || 0, value, 500);
        }
    }
    
    animateValue(element, start, end, duration) {
        const range = end - start;
        const increment = range / (duration / 16);
        let current = start;
        
        const timer = setInterval(() => {
            current += increment;
            if ((increment > 0 && current >= end) || (increment < 0 && current <= end)) {
                element.textContent = this.formatNumber(end);
                clearInterval(timer);
            } else {
                element.textContent = this.formatNumber(current);
            }
        }, 16);
    }
    
    formatNumber(num) {
        return num.toFixed(2).replace(/\.00$/, '');
    }
    
    showResult(label, value) {
        const resultLabel = document.querySelector(`#${this.currentTab}-tab .result-label`);
        const resultValue = document.querySelector(`#${this.currentTab}-tab .result-value`);
        const resultDiv = document.querySelector(`#${this.currentTab}-tab .calc-result`);
        
        if (resultLabel && resultValue && resultDiv) {
            resultLabel.textContent = label;
            resultValue.textContent = this.formatNumber(value);
            resultDiv.style.display = 'block';
            
            // Animate result appearance
            resultDiv.style.opacity = '0';
            resultDiv.style.transform = 'translateY(20px)';
            
            setTimeout(() => {
                resultDiv.style.transition = 'all 0.3s ease';
                resultDiv.style.opacity = '1';
                resultDiv.style.transform = 'translateY(0)';
            }, 10);
        }
    }
    
    showError(message) {
        if (window.portfolioUtils) {
            window.portfolioUtils.showNotification(message, 3000);
        } else {
            alert(message);
        }
    }
}

// Initialize calculator when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    if (document.querySelector('.calculator')) {
        new PercentageCalculator();
    }
});
