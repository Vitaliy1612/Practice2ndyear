let currentUser = null;

function init() {
  initializeStorage();

  const savedUser = localStorage.getItem('currentUser');
  if (savedUser) {
    currentUser = savedUser;
    showLoggedIn();
  } else {
    document.getElementById('loginModal').style.display = 'block';
  }

  loadTrips();
  populateAuthorFilter();
}

function initializeStorage() {
  if (!localStorage.getItem('travelUsers')) {
    Storage.saveUsers([]);
  }
  if (!localStorage.getItem('travelTrips')) {
    addDemoTrips(); // Добавляем демо‑данные при первом запуске
  }
}

function addDemoTrips() {
  const demoTrips = [
    {
      id: Date.now() + 1,
      title: "Путешествие в Париж",
      location: "Париж, Франция",
      cost: 50000,
      description: "Посещение Эйфелевой башни и Лувра",
      safetyRating: 4,
      author: "Анна",
      image: "image/demo/demo-paris.jpg",
      createdAt: new Date().toLocaleDateString('ru-RU')
    },
    {
      id: Date.now() + 2,
      title: "Токийский экспресс",
      location: "Токио, Япония",
      cost: 80000,
      description: "Футуристический город и традиционная культура",
      safetyRating: 5,
      author: "Иван",
      image: "image/demo/demo-tokyo.jpg",
      createdAt: new Date().toLocaleDateString('ru-RU')
    }
  ];
  Storage.saveTrips(demoTrips);
}

function login() {
  const usernameInput = document.getElementById('username');
  const errorElement = document.getElementById('loginError');

  errorElement.style.display = 'none';
  errorElement.textContent = '';

  const username = usernameInput.value.trim();

  if (!username) {
    showLoginError('Пожалуйста, введите имя пользователя');
    usernameInput.focus();
    return;
  }

  if (username.length < 2) {
    showLoginError('Имя пользователя должно содержать минимум 2 символа');
    usernameInput.focus();
    return;
  }

  currentUser = username;

  try {
    localStorage.setItem('currentUser', username);
  } catch (error) {
    console.error('Ошибка сохранения текущего пользователя:', error);
    alert('Произошла ошибка при входе. Попробуйте снова.');
    return;
  }

  let users = Storage.getUsers();
  const userExists = users.some(user => user.toLowerCase() === username.toLowerCase());

  if (!userExists) {
    users.push(username);
    if (!Storage.saveUsers(users)) {
      alert('Не удалось сохранить пользователя. Проверьте настройки браузера.');
      return;
    }
  }

  showLoggedIn();
  document.getElementById('loginModal').style.display = 'none';
  usernameInput.value = '';
}

function showLoggedIn() {
  document.getElementById('userGreeting').textContent = `Привет, ${currentUser}!`;
  document.getElementById('addTripBtn').style.display = 'block';
  document.getElementById('loginBtn').style.display = 'none';
}

function loadTrips() {
  const trips = Storage.getTrips();
  const tripsList = document.getElementById('tripsList');
  tripsList.innerHTML = '';

  if (trips.length === 0) {
    tripsList.innerHTML = '<p>Путешествий пока нет. Добавьте первое!</p>';
    return;
  }

  trips.forEach(trip => {
    const tripCard = createTripCard(trip);
    tripsList.appendChild(tripCard);
  });
}

function createTripCard(trip) {
  const card = document.createElement('div');
  card.className = 'trip-card';

  let imageHTML = '';
if (trip.image) {
  imageHTML = `<img src="${trip.image}" alt="${trip.title}" class="trip-image">`;
} else {
  imageHTML = `<div class="trip-image no-image" title="Изображение не загружено"></div>`;
}


  let deleteButton = '';
  if (currentUser === trip.author) {
    deleteButton = `<button class="delete-btn" onclick="deleteTrip(${trip.id})">Удалить</button>`;
  }

  card.innerHTML = `
    ${imageHTML}
    <h3>${trip.title}</h3>
    <p><strong>Местоположение:</strong> ${trip.location}</p>
    <p><strong>Автор:</strong> ${trip.author}</p>
    <p><strong>Стоимость:</strong> ${trip.cost} руб.</p>
    <p><strong>Безопасность:</strong>
      <span class="safety-rating-${trip.safetyRating}">
        ${getSafetyRatingText(trip.safetyRating)}
      </span>
    </p>
    <p><strong>Дата:</strong> ${trip.createdAt}</p>
    ${trip.description ? `<p><strong>Описание:</strong> ${trip.description}</p>` : ''}
    ${deleteButton}
  `;

  return card;
}
function getSafetyRatingText(rating) {
  const ratings = [
    'Очень опасно',
    'Опасно',
    'Нейтрально',
    'Безопасно',
    'Очень безопасно'
  ];
  return ratings[rating - 1] || 'Неизвестно';
}

// Поиск путешествий
function searchTrips() {
  const searchTerm = document.getElementById('searchInput').value.toLowerCase();
  const trips = Storage.getTrips();

  const filteredTrips = trips.filter(trip =>
    trip.title.toLowerCase().includes(searchTerm) ||
    trip.location.toLowerCase().includes(searchTerm) ||
    trip.author.toLowerCase().includes(searchTerm)
  );

  displayFilteredTrips(filteredTrips);
}

// Фильтрация по автору
function filterByAuthor(author) {
  const trips = Storage.getTrips();
  const filteredTrips = author === 'all'
    ? trips
    : trips.filter(trip => trip.author === author);
  displayFilteredTrips(filteredTrips);
}

// Отображение отфильтрованных путешествий
function displayFilteredTrips(trips) {
  const tripsList = document.getElementById('tripsList');
  tripsList.innerHTML = '';

  if (trips.length === 0) {
    tripsList.innerHTML = '<p>Путешествий не найдено</p>';
    return;
  }

  trips.forEach(trip => {
    const tripCard = createTripCard(trip);
    tripsList.appendChild(tripCard);
  });
}

// Создание выпадающего списка авторов для фильтрации
function populateAuthorFilter() {
  const users = Storage.getUsers();
  const filterSelect = document.getElementById('authorFilter');

  filterSelect.innerHTML = '<option value="all">Все пользователи</option>';

  users.forEach(user => {
    const option = document.createElement('option');
    option.value = user;
    option.textContent = user;
    filterSelect.appendChild(option);
  });
}

// Добавление путешествия
function addTrip(event) {
  event.preventDefault();

  if (!currentUser) {
    alert('Сначала войдите в систему');
    closeModals();
    return;
  }

  const formData = {
    id: Date.now(),
    title: document.getElementById('tripTitle').value,
    location: document.getElementById('location').value,
    cost: parseFloat(document.getElementById('cost').value),
    description: document.getElementById('description').value,
    safetyRating: parseInt(document.getElementById('safetyRating').value),
    author: currentUser,
    image: null,
    createdAt: new Date().toLocaleDateString('ru-RU')
  };

  // Обработка изображения
  const imageInput = document.getElementById('image');
  if (imageInput.files && imageInput.files[0]) {
    const reader = new FileReader();
    reader.onload = function(e) {
      formData.image = e.target.result;
      saveTrip(formData);
    };
    reader.readAsDataURL(imageInput.files[0]);
  } else {
    saveTrip(formData);
  }
}

function saveTrip(tripData) {
  const trips = Storage.getTrips();
  trips.push(tripData);

  if (!Storage.saveTrips(trips)) {
    alert('Не удалось сохранить путешествие. Проверьте настройки браузера.');
    return;
  }

  // Очищаем форму и закрываем модальное окно
  document.getElementById('tripForm').reset();
  closeModals();

  // Обновляем отображение
  loadTrips();
  populateAuthorFilter();
  alert('Путешествие успешно добавлено!');
}

// Удаление путешествия
function deleteTrip(tripId) {
  if (!confirm('Вы уверены, что хотите удалить это путешествие?')) {
    return;
  }

  const trips = Storage.getTrips();
  const updatedTrips = trips.filter(trip => trip.id !== tripId);

  if (!Storage.saveTrips(updatedTrips)) {
    alert('Не удалось удалить путешествие.');
    return;
  }

  loadTrips(); // Обновляем отображение
  populateAuthorFilter();
  alert('Путешествие удалено');
}

// Выход из системы
function logout() {
  currentUser = null;
  localStorage.removeItem('currentUser');

  document.getElementById('userGreeting').textContent = '';
  document.getElementById('addTripBtn').style.display = 'none';
  document.getElementById('loginBtn').style.display = 'block';

  // Показываем модальное окно входа
  document.getElementById('loginModal').style.display = 'block';

  loadTrips(); // Перезагружаем список
}

// Закрытие модальных окон
function closeModals() {
  document.getElementById('loginModal').style.display = 'none';
  document.getElementById('addTripModal').style.display = 'none';
}

function showLoginError(message) {
  const errorElement = document.getElementById('loginError');
  errorElement.textContent = message;
  errorElement.style.display = 'block';
}

// Обработчики событий
document.addEventListener('DOMContentLoaded', function() {
  init();

  // Закрытие модальных окон при клике вне их
  window.onclick = function(event) {
    const loginModal = document.getElementById('loginModal');
    const addTripModal = document.getElementById('addTripModal');

    if (event.target === loginModal) {
      loginModal.style.display = 'none';
    }
    if (event.target === addTripModal) {
      addTripModal.style.display = 'none';
    }
  };

  // Обработчик формы добавления путешествия
  document.getElementById('tripForm').addEventListener('submit', addTrip);
});
function openAddTripModal() {
  const modal = document.getElementById('addTripModal');
  if (modal) {
    modal.style.display = 'block';
  } else {
    console.error('Модальное окно добавления путешествия не найдено');
  }
}