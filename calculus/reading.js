"use strict";
document.querySelectorAll('[data-expand]').forEach(button => {
  button.addEventListener('click', () => {
    const answers = document.querySelectorAll('.exercise details');
    const shouldOpen = [...answers].some(item => !item.open);
    answers.forEach(item => { item.open = shouldOpen; });
    button.textContent = shouldOpen ? '收起全部解答' : '展开全部解答';
    const status = document.querySelector('[data-expand-status]');
    if (status) status.textContent = shouldOpen ? '提示与解析已展开，可以使用浏览器打印。' : '已收起，可逐题独立练习。';
  });
});
