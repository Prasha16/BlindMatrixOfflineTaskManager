let fakeServerDB = [];

export const api = {

  getTasks: async () => {
    await delay();
    return [...fakeServerDB];
  },

  createTask: async (task) => {
    await delay();
    const index = fakeServerDB.findIndex(t => t.id === task.id);
    if (index === -1) {
      fakeServerDB.push(task);
    } else {
      fakeServerDB[index] = task;
    }
    return task;
  },

  updateTask: async (task) => {
    await delay();
    const index = fakeServerDB.findIndex(t => t.id === task.id);
    if (index !== -1) {
      fakeServerDB[index] = task;
    } else {
      fakeServerDB.push(task);
    }
    return task;
  },

  deleteTask: async (id) => {
    await delay();
    fakeServerDB = fakeServerDB.filter(t => t.id !== id);
    return id;
  }
};

const delay = () => new Promise(resolve => setTimeout(resolve, 1000));
