
// Работа с localStorage с обработкой ошибок
const Storage = {
  getUsers() {
    try {
      const stored = localStorage.getItem('travelUsers');
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Ошибка загрузки пользователей:', error);
      return [];
    }
  },

  saveUsers(users) {
    try {
      localStorage.setItem('travelUsers', JSON.stringify(users));
      return true;
    } catch (error) {
      console.error('Ошибка сохранения пользователей:', error);
      return false;
    }
  },

  getTrips() {
    try {
      const stored = localStorage.getItem('travelTrips');
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Ошибка загрузки путешествий:', error);
      return [];
    }
  },

  saveTrips(trips) {
    try {
      localStorage.setItem('travelTrips', JSON.stringify(trips));
      return true;
    } catch (error) {
      console.error('Ошибка сохранения путешествий:', error);
      return false;
    }
  }
};
