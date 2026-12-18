import { useCallback, useMemo, useState } from 'react';
import { localDateString } from '../lib/sessions.js';
import { validateSession } from '../lib/validateSession.js';

export function createSessionDefaults(members = []) {
  const defaults = members.slice(0, 4);
  return {
    playedOn: localDateString(),
    title: '',
    mechanisms: [],
    durationMinutes: '',
    participants: defaults.map(({ id, name }) => ({ id, name })),
    rounds: [{ id: crypto.randomUUID(), roundNumber: 1, winnerIds: [] }],
    memo: '',
    playPhotos: [],
    rulebookImages: [],
  };
}

export function useSessionForm(initialValues) {
  const [values, setValues] = useState(() => ({ ...initialValues, mechanisms: [...initialValues.mechanisms], participants: [...initialValues.participants], rounds: initialValues.rounds.map((round) => ({ ...round, winnerIds: [...round.winnerIds] })), playPhotos: [...initialValues.playPhotos], rulebookImages: [...initialValues.rulebookImages] }));
  const [submitted, setSubmitted] = useState(false);
  const validation = useMemo(() => validateSession(values), [values]);

  const setField = useCallback((name, value) => setValues((current) => ({ ...current, [name]: value })), []);
  const toggleMechanism = useCallback((value) => setValues((current) => ({
    ...current,
    mechanisms: current.mechanisms.includes(value) ? current.mechanisms.filter((entry) => entry !== value) : [...current.mechanisms, value],
  })), []);
  const setParticipants = useCallback((participants) => setValues((current) => {
    const allowed = new Set(participants.map((member) => member.id));
    return { ...current, participants, rounds: current.rounds.map((round) => ({ ...round, winnerIds: round.winnerIds.filter((id) => allowed.has(id)) })) };
  }), []);
  const addRound = useCallback(() => setValues((current) => ({
    ...current,
    rounds: [...current.rounds, { id: crypto.randomUUID(), roundNumber: current.rounds.length + 1, winnerIds: [] }],
  })), []);
  const removeRound = useCallback((roundId) => setValues((current) => {
    const remaining = current.rounds.filter((round) => round.id !== roundId);
    if (!remaining.length) return current;
    return { ...current, rounds: remaining.map((round, index) => ({ ...round, roundNumber: index + 1 })) };
  }), []);
  const setRoundWinners = useCallback((roundId, winnerIds) => setValues((current) => ({
    ...current,
    rounds: current.rounds.map((round) => round.id === roundId ? { ...round, winnerIds } : round),
  })), []);
  const updateImages = useCallback((name, images) => setValues((current) => ({ ...current, [name]: images })), []);
  const markSubmitted = useCallback(() => setSubmitted(true), []);

  return { values, setField, toggleMechanism, setParticipants, addRound, removeRound, setRoundWinners, updateImages, errors: submitted ? validation.errors : {}, validation, markSubmitted };
}
