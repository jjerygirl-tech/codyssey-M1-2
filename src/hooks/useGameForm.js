import { useCallback, useMemo, useState } from 'react';
import { validateGame } from '../lib/validateGame.js';

// 폼 입력 상태(controlled input). 값은 전부 React state 에 있고, input 은 그 값을 보여 줄 뿐이다.
// 오류는 「한 번 건드린 칸」이나 「제출을 눌러 본 뒤」에만 보여 준다(처음부터 빨간 글씨 방지).
export function useGameForm(initialValues) {
  const [values, setValues] = useState(initialValues);
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const validation = useMemo(() => validateGame(values), [values]);

  const setField = useCallback((name, value) => {
    setValues((prev) => ({ ...prev, [name]: value }));
    setTouched((prev) => (prev[name] ? prev : { ...prev, [name]: true }));
  }, []);

  const visibleErrors = useMemo(() => {
    const shown = {};
    for (const [name, message] of Object.entries(validation.errors)) {
      if (submitted || touched[name]) shown[name] = message;
    }
    return shown;
  }, [validation.errors, submitted, touched]);

  const markSubmitted = useCallback(() => setSubmitted(true), []);

  return { values, setField, errors: visibleErrors, validation, markSubmitted };
}
