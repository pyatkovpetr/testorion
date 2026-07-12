# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: debug10.spec.js >> debug update errors
- Location: tests/debug10.spec.js:3:5

# Error details

```
Error: page.evaluate: ReferenceError: errors is not defined
    at eval (eval at evaluate (:303:30), <anonymous>:3:21)
    at UtilityScript.evaluate (<anonymous>:305:16)
    at UtilityScript.<anonymous> (<anonymous>:1:44)
```

# Page snapshot

```yaml
- generic [ref=e2]:
  - generic [ref=e3]:
    - generic [ref=e4]: "Очки: 0"
    - generic [ref=e5]: "Волна: 0"
    - generic [ref=e6]: "Жизни: 3"
    - generic [ref=e7]: "Патроны: 30/30"
  - generic [ref=e9]: "Оружие: Обычное"
  - generic [ref=e10]: "🏆 Рекорд: 0"
  - generic [ref=e11]:
    - paragraph [ref=e12]:
      - strong [ref=e13]: "Управление:"
    - paragraph [ref=e14]: WASD или стрелки — движение
    - paragraph [ref=e15]: Пробел — стрельба (тратит патроны!)
    - paragraph [ref=e16]: R — рестарт
    - paragraph [ref=e17]: "🎁 Собирайте бонусы с врагов: A=патроны, R=скорострел, S=дробовик, P=пробивание, +=жизнь"
```