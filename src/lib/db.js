import Dexie from 'dexie';

export const db = new Dexie('DesiLinkDB');

db.version(1).stores({
  history: '++id, text, language, timestamp, type', // type: 'dictation', 'thread', 'email'
  notes: '++id, title, content, language, timestamp, color'
});

export const saveHistory = async (text, language, type = 'dictation') => {
  return await db.history.add({
    text,
    language,
    type,
    timestamp: Date.now()
  });
};

export const saveNote = async (title, content, language, color = 'blue') => {
  return await db.notes.add({
    title,
    content,
    language,
    color,
    timestamp: Date.now()
  });
};

export const getHistory = async () => {
  return await db.history.orderBy('timestamp').reverse().toArray();
};

export const getNotes = async () => {
  return await db.notes.orderBy('timestamp').reverse().toArray();
};
