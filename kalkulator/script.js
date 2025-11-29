// simple calculator logic with keyboard support
(() => {
  const outputEl = document.getElementById('output');
  const historyEl = document.getElementById('history');
  const keys = document.querySelectorAll('.keys .btn');

  let current = '';      // string shown / being typed
  let expression = '';   // full expression for evaluation
  let lastKey = '';      // track last key

  function updateDisplay() {
    outputEl.textContent = current === '' ? '0' : current;
    historyEl.textContent = expression;
  }

  function inputNumber(n) {
    // prevent multiple leading zeros
    if (n === '0' && current === '0') return;
    if (n === '.' && current.includes('.')) return;
    current = (current === '0' && n !== '.') ? n : current + n;
  }

  function inputOperator(op) {
    if (current === '' && expression === '' && op !== '-') return;
    // if last key was operator, replace it
    if (/[+\-*/]$/.test(expression) && current === '') {
      expression = expression.slice(0, -1) + op;
    } else {
      expression += (current === '' ? '' : current) + op;
      current = '';
    }
  }

  function clearAll() {
    current = '';
    expression = '';
    updateDisplay();
  }

  function backspace() {
    if (current.length > 0) {
      current = current.slice(0, -1);
    } else if (expression.length > 0) {
      // remove last operator if any
      expression = expression.replace(/[+\-*/]$/, '');
    }
    updateDisplay();
  }

  function percent() {
    if (current !== '') {
      let num = parseFloat(current);
      num = num / 100;
      current = String(num);
      updateDisplay();
    }
  }

  function calculate() {
    // complete expression
    let exp = expression + (current === '' ? '' : current);
    if (exp === '') return;
    // prevent invalid trailing operators
    exp = exp.replace(/[+\-*/]+$/,'');
    try {
      // eslint-disable-next-line no-eval
      let result = eval(exp);
      // round to reasonable digits
      if (!isFinite(result)) throw new Error('Invalid');
      result = Math.round((result + Number.EPSILON) * 1e12) / 1e12;
      historyEl.textContent = exp + ' =';
      current = String(result);
      expression = '';
      updateDisplay();
    } catch (err) {
      outputEl.textContent = 'Error';
      current = '';
      expression = '';
    }
  }

  // attach click handlers
  keys.forEach(k => {
    k.addEventListener('click', () => {
      const num = k.dataset.num;
      const act = k.dataset.action;

      if (num !== undefined) {
        inputNumber(num);
      } else if (act) {
        if (act === 'clear') clearAll();
        else if (act === 'back') backspace();
        else if (act === 'percent') percent();
        else if (act === '=') calculate();
        else inputOperator(act);
      }
      updateDisplay();
      lastKey = act || num;
    });
  });

  // keyboard support
  window.addEventListener('keydown', (e) => {
    const key = e.key;
    if ((key >= '0' && key <= '9') || key === '.') {
      inputNumber(key);
      updateDisplay();
    } else if (key === 'Enter' || key === '=') {
      e.preventDefault();
      calculate();
    } else if (key === 'Backspace') {
      backspace();
    } else if (key === 'Escape') {
      clearAll();
    } else if (key === '%') {
      percent();
    } else if (['+','-','*','/'].includes(key)) {
      inputOperator(key);
      updateDisplay();
    }
  });

  // init
  clearAll();
})();
