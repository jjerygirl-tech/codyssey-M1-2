import { describe, expect, it } from 'vitest';
import { createMemoryRepository } from '../src/lib/repository/memoryRepository.js';
import { DEFAULT_MEMBERS } from '../src/lib/sessions.js';
import { createTestStorage, validSession } from './helpers.jsx';

describe('memory repository', () => {
  it('persists create, update, and delete operations across repository instances', async () => {
    const storage = createTestStorage();
    const first = createMemoryRepository({ storage });
    const created = await first.create(validSession());
    expect(await first.get(created.id)).toMatchObject({ title: 'Splendor' });

    await first.update(created.id, validSession({ title: 'Azul' }));
    const reopened = createMemoryRepository({ storage });
    expect((await reopened.list()).map(({ title }) => title)).toEqual(['Azul']);

    await reopened.remove(created.id);
    expect(await reopened.list()).toEqual([]);
  });

  it('starts with the four default members and accepts duplicate names separately', async () => {
    const repository = createMemoryRepository();
    const members = await repository.listMembers();
    expect(members.map(({ id }) => id)).toEqual(DEFAULT_MEMBERS.map(({ id }) => id));

    const added = await repository.addMember(DEFAULT_MEMBERS[0].name);
    expect(added.name).toBe(DEFAULT_MEMBERS[0].name);
    expect(added.id).not.toBe(DEFAULT_MEMBERS[0].id);
    expect(await repository.listMembers()).toHaveLength(5);
  });

  it('rejects invalid records and missing update targets', async () => {
    const repository = createMemoryRepository();
    await expect(repository.create(validSession({ mechanisms: [] }))).rejects.toMatchObject({ kind: 'validation' });
    await expect(repository.update('missing', validSession())).rejects.toMatchObject({ kind: 'not_found' });
    await expect(repository.remove('missing')).rejects.toMatchObject({ kind: 'not_found' });
  });
});
