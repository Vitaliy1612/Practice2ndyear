// Инициализация данных
let books = JSON.parse(localStorage.getItem('books')) || [
    {
        id: 1,
        title: '1984',
        author: 'Джордж Оруэлл',
        year: 1949,
        category: 'Антиутопия',
        purchasePrice: 300,
        rentPrice: 100,
        available: true,
        status: 'в наличии'
    },
    {
        id: 2,
        title: 'Мастер и Маргарита',
        author: 'Михаил Булгаков',
        year: 1966,
        category: 'Роман',
        purchasePrice: 400,
        rentPrice: 150,
        available: true,
        status: 'в наличии'
    }
];

let userRentals = JSON.parse(localStorage.getItem('userRentals')) || [];
let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
let isAdmin = false;

// Элементы DOM
const userInterface = document.getElementById('userInterface');
const adminInterface = document.getElementById('adminInterface');
const loginBtn = document.getElementById('loginBtn');
const switchToAdmin = document.getElementById('switchToAdmin');
const logoutBtn = document.getElementById('logoutBtn');
const booksList = document.getElementById('booksList');
const booksTbody = document.getElementById('booksTbody');
const rentModal = document.getElementById('rentModal');
const bookModal = document.getElementById('bookModal');
const authModal = document.getElementById('authModal');

// Инициализация приложения
function init() {
    // Загружаем книги из localStorage
    const savedBooks = localStorage.getItem('books');
    if (savedBooks) {
        books = JSON.parse(savedBooks);
    }

    // Загружаем аренды пользователя
    const savedRentals = localStorage.getItem('userRentals');
    if (savedRentals) {
        userRentals = JSON.parse(savedRentals);
    }

    // ОБЯЗАТЕЛЬНО обновляем все интерфейсы после загрузки данных
    refreshAllInterfaces();
}

// Запускаем инициализацию при загрузке DOM
document.addEventListener('DOMContentLoaded', init);


// Настройка обработчиков событий
function setupEventListeners() {
    loginBtn.addEventListener('click', showAuthModal);
    switchToAdmin.addEventListener('click', switchToAdminMode);
    logoutBtn.addEventListener('click', logout);

    // Фильтры и сортировка
    document.getElementById('categoryFilter').addEventListener('change', applyFilters);
    document.getElementById('authorFilter').addEventListener('input', applyFilters);
    document.getElementById('yearFilter').addEventListener('input', applyFilters);
    document.getElementById('sortBy').addEventListener('change', applyFilters);

    // Модальные окна
    document.querySelectorAll('.close').forEach(btn => {
        btn.addEventListener('click', closeModals);
    });

    document.getElementById('addBookBtn').addEventListener('click', () => showBookModal());
    document.getElementById('bookForm').addEventListener('submit', saveBook);
    document.getElementById('authForm').addEventListener('submit', handleAuth);
    document.getElementById('confirmRent').addEventListener('click', confirmRent);
}

// Обновление интерфейса
function updateUI() {
    if (currentUser) {
        loginBtn.style.display = 'none';
        logoutBtn.style.display = 'inline';

        if (currentUser.role === 'admin') {
            isAdmin = true;
            switchToAdmin.style.display = 'inline';
            adminInterface.style.display = 'block';
            userInterface.style.display = 'none';
            renderAdminBooks();
        } else {
            isAdmin = false;
            switchToAdmin.style.display = 'none';
            userInterface.style.display = 'block';
            adminInterface.style.display = 'none';
            applyFilters();
        }
    } else {
        loginBtn.style.display = 'inline';
        logoutBtn.style.display = 'none';
        switchToAdmin.style.display = 'none';
        userInterface.style.display = 'block';
        adminInterface.style.display = 'none';
    }
}

// Показать модальное окно авторизации
function showAuthModal() {
    authModal.style.display = 'block';
}

// Обработка авторизации
function handleAuth(e) {
    e.preventDefault();

    const formData = new FormData(e.target);
    const username = formData.get('username');
    const password = formData.get('password');
    const role = formData.get('role');

    // В реальном приложении здесь была бы проверка пароля
    currentUser = { username, role };
    localStorage.setItem('currentUser', JSON.stringify(currentUser));

    closeModals();
    updateUI();
}

// Выход из системы
function logout() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    updateUI();
}

// Переключение в режим администратора
function switchToAdminMode() {
    isAdmin = true;
    adminInterface.style.display = 'block';
    userInterface.style.display = 'none';
}

// Применение фильтров и сортировки
function applyFilters() {
    const category = document.getElementById('categoryFilter').value;
    const author = document.getElementById('authorFilter').value.toLowerCase();
    const year = document.getElementById('yearFilter').value;
    const sortBy = document.getElementById('sortBy').value;

    let filteredBooks = books.filter(book => {
        return book.available &&
               book.status === 'в наличии' &&
               (category === 'all' || book.category === category) &&
               book.author.toLowerCase().includes(author) &&
               (!year || book.year.toString().includes(year));
    });

    // Сортировка
    switch (sortBy) {
        case 'title':
            filteredBooks.sort((a, b) => a.title.localeCompare(b.title));
            break;
        case 'author':
            filteredBooks.sort((a, b) => a.author.localeCompare(b.author));
            break;
        case 'year':
            filteredBooks.sort((a, b) => a.year - b.year);
            break;
    }

    renderUserBooks(filteredBooks);
}





// Отображение книг для пользователя
function renderUserBooks(booksToRender) {
    booksList.innerHTML = '';

    if (!booksToRender || booksToRender.length === 0) {
        booksList.innerHTML = '<p>Нет книг, соответствующих фильтрам</p>';
        return;
    }

    booksToRender.forEach(book => {
        let buttonHTML = '';

        if (book.status === 'продана') {
            buttonHTML = `<button onclick="cancelPurchase(${book.id})" class="cancel-btn">Отменить покупку</button>`;
        } else if (book.available) {
            buttonHTML = `<button onclick="openRentModal(${book.id})">Арендовать/Купить</button>`;
        } else {
            buttonHTML = '<span class="status-rented">Арендована</span>';
        }

        const card = document.createElement('div');
        card.className = 'book-card';
        card.innerHTML = `
            <h3>${book.title}</h3>
            <p>Автор: ${book.author}</p>
            <p>Год: ${book.year}</p>
            <p>Категория: ${book.category}</p>
            <p>Цена покупки: ${book.purchasePrice} руб.</p>
            <p>Цена аренды: ${book.rentPrice} руб./мес</p>
            ${buttonHTML}
        `;
        booksList.appendChild(card);
    });
}



// Открытие модального окна аренды
function openRentModal(bookId) {
    const book = books.find(b => b.id === bookId);
    if (!book) return;

    document.getElementById('modalBookTitle').textContent = `Аренда/Покупка: ${book.title} (ID: ${bookId})`;

    const rentPrice = document.getElementById('rentPrice');
    rentPrice.innerHTML = `
        <strong>Варианты:</strong><br>
        <label><input type="radio" name="rentPeriod" value="2weeks" checked> 2 недели: ${Math.round(book.rentPrice * 0.5)} руб.</label><br>
        <label><input type="radio" name="rentPeriod" value="1month"> 1 месяц: ${book.rentPrice} руб.</label><br>
        <label><input type="radio" name="rentPeriod" value="3months"> 3 месяца: ${book.rentPrice * 2.5} руб.</label><br>
        <label><input type="radio" name="rentPeriod" value="buy"> Купить: ${book.purchasePrice} руб.</label>
    `;

    rentModal.style.display = 'block';
}


function confirmRent() {
    try {
        // Получаем выбранный период
        const selectedRadio = document.querySelector('input[name="rentPeriod"]:checked');
        if (!selectedRadio) {
            alert('Пожалуйста, выберите вариант аренды или покупки');
            return;
        }
        const selectedPeriod = selectedRadio.value; // Теперь переменная объявлена корректно

        // Извлекаем ID книги из заголовка модального окна
        const modalTitle = document.getElementById('modalBookTitle').textContent;
        const bookIdMatch = modalTitle.match(/ID:\s*(\d+)/);

        if (!bookIdMatch) {
            console.error('Не удалось извлечь ID книги из заголовка:', modalTitle);
            alert('Ошибка: не удалось определить книгу для операции');
            return;
        }

        const bookId = parseInt(bookIdMatch[1], 10);
        const book = books.find(b => b.id === bookId);

        if (!book) {
            alert('Книга не найдена в базе данных');
            return;
        }

        let message = '';

        if (selectedPeriod === 'buy') {
            // Логика покупки
            book.available = false;
            book.status = 'продана';
            message = `Поздравляем! Вы приобрели книгу "${book.title}". Спасибо за покупку!`;
        } else {
            // Логика аренды
            const rentalInfo = {
                bookId: book.id,
                bookTitle: book.title,
                period: selectedPeriod,
                startDate: new Date(),
                endDate: calculateEndDate(selectedPeriod),
                returned: false
            };

            userRentals.push(rentalInfo);
            book.available = false;
            book.status = 'арендована';
            message = `Книга "${book.title}" успешно арендована на ${getPeriodText(selectedPeriod)}!`;
        }

        // Сохраняем изменения
        saveBooksToStorage();
        localStorage.setItem('userRentals', JSON.stringify(userRentals));

        // Обновляем интерфейс
        closeModals();
        applyFilters(); // Обновляем отображение книг
        alert(message);

    } catch (error) {
        console.error('Критическая ошибка в confirmRent:', error);
        alert('Произошла ошибка при обработке операции. Проверьте консоль для деталей.');
    }
}

// Вспомогательная функция для текста периода
function getPeriodText(period) {
    const periods = {
        '2weeks': '2 недели',
        '1month': '1 месяц',
        '3months': '3 месяца'
    };
    return periods[period] || 'неизвестный период';
}

// Улучшенная функция расчёта даты окончания
function calculateEndDate(period) {
    if (period === 'buy') return null;

    const startDate = new Date();
    const endDate = new Date(startDate);

    switch (period) {
        case '2weeks':
            endDate.setDate(startDate.getDate() + 14);
            break;
        case '1month':
            endDate.setMonth(startDate.getMonth() + 1);
            break;
        case '3months':
            endDate.setMonth(startDate.getMonth() + 3);
            break;
        default:
            return null;
    }
    return endDate;
}

// Сохранение книг в localStorage с обработкой ошибок
function saveBooksToStorage() {
    try {
        localStorage.setItem('books', JSON.stringify(books));
        console.log('Книги сохранены в localStorage:', books);
    } catch (error) {
        console.error('Ошибка сохранения в localStorage:', error);
        alert('Не удалось сохранить данные. Проверьте настройки браузера.');
    }
}




// Расчёт даты окончания аренды
function calculateEndDate(period) {
    const startDate = new Date();
    const endDate = new Date(startDate);

    switch (period) {
        case '2weeks':
            endDate.setDate(startDate.getDate() + 14);
            break;
        case '1month':
            endDate.setMonth(startDate.getMonth() + 1);
            break;
        case '3months':
            endDate.setMonth(startDate.getMonth() + 3);
            break;
        default:
            // Для покупки дата окончания не нужна
            return null;
    }
    return endDate;
}

// Вспомогательная функция для получения текстового описания периода
function getPeriodText(period) {
    const periods = {
        '2weeks': '2 недели',
        '1month': '1 месяц',
        '3months': '3 месяца'
    };
    return periods[period] || 'неизвестный период';
}

// Показать модальное окно добавления/редактирования книги
function showBookModal(bookId = null) {
    const modal = document.getElementById('bookModal');
    const form = document.getElementById('bookForm');
    const title = document.getElementById('modalTitle');

    if (bookId) {
        // Редактирование существующей книги
        const book = books.find(b => b.id === bookId);
        title.textContent = 'Редактировать книгу';

        form.elements.title.value = book.title;
        form.elements.author.value = book.author;
        form.elements.year.value = book.year;
        form.elements.category.value = book.category;
        form.elements.purchasePrice.value = book.purchasePrice;
        form.elements.rentPrice.value = book.rentPrice;
        form.elements.available.value = book.available.toString();
        form.elements.status.value = book.status;

        form.dataset.bookId = bookId;
    } else {
        // Добавление новой книги
        title.textContent = 'Добавить книгу';
        form.reset();
        delete form.dataset.bookId;
    }

    modal.style.display = 'block';
}

// Сохранение книги (добавление/редактирование)
function saveBook(e) {
    e.preventDefault();

    const form = e.target;
    const bookData = {
        title: form.elements.title.value,
        author: form.elements.author.value,
        year: parseInt(form.elements.year.value),
        category: form.elements.category.value,
        purchasePrice: parseFloat(form.elements.purchasePrice.value),
        rentPrice: parseFloat(form.elements.rentPrice.value),
        available: true, // ОБЯЗАТЕЛЬНО: новая книга доступна
        status: 'в наличии' // ОБЯЗАТЕЛЬНО: статус по умолчанию
    };

    if (form.dataset.bookId) {
        // Редактирование
        const bookId = parseInt(form.dataset.bookId);
        const index = books.findIndex(b => b.id === bookId);

        if (index !== -1) {
            books[index] = { ...books[index], ...bookData };
        }
    } else {
        // Добавление новой книги
        bookData.id = Date.now(); // Уникальный ID
        books.push(bookData);
    }

    // Сохраняем и обновляем интерфейсы
    saveBooksToStorage();
    closeModals();
    refreshAllInterfaces(); // Обновляем ВСЕ интерфейсы

    alert('Книга успешно сохранена!');
}


// Отображение книг в админской панели
function renderAdminBooks() {
    booksTbody.innerHTML = '';

    books.forEach(book => {
        let actionButtons = `
            <button onclick="showBookModal(${book.id})">Редактировать</button>
            <button onclick="deleteBook(${book.id})">Удалить</button>
        `;

        // Добавляем кнопку отмены покупки только для проданных книг
        if (book.status === 'продана') {
            actionButtons += `
                <button
                    onclick="cancelPurchase(${book.id})"
                    class="cancel-btn"
                >Отменить покупку</button>
            `;
        }

        const statusClass = book.status === 'продана' ? 'status-sold' :
                         book.status === 'арендована' ? 'status-rented' : 'status-available';

        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${book.title}</td>
            <td>${book.author}</td>
            <td>${book.year}</td>
            <td>${book.category}</td>
            <td>${book.purchasePrice} руб.</td>
            <td>${book.rentPrice} руб./мес</td>
            <td>${book.available ? 'Да' : 'Нет'}</td>
            <td class="${statusClass}">${book.status}</td>
            <td>
                ${actionButtons}
            </td>
        `;
        booksTbody.appendChild(row);
    });
}
function renderUserBooks(booksToRender) {
    booksList.innerHTML = '';

    if (!booksToRender || booksToRender.length === 0) {
        booksList.innerHTML = '<p>Нет книг, соответствующих фильтрам</p>';
        return;
    }

    booksToRender.forEach(book => {
        let buttonHTML = '';

        if (book.status === 'продана') {
            buttonHTML = `<button onclick="cancelPurchase(${book.id})" class="cancel-btn">Отменить покупку</button>`;
        } else if (book.available) {
            buttonHTML = `<button onclick="openRentModal(${book.id})">Арендовать/Купить</button>`;
        } else {
            buttonHTML = '<span class="status-rented">Арендована</span>';
        }

        const card = document.createElement('div');
        card.className = 'book-card';
        card.innerHTML = `
            <h3>${book.title}</h3>
            <p>Автор: ${book.author}</p>
            <p>Год: ${book.year}</p>
            <p>Категория: ${book.category}</p>
            <p>Цена покупки: ${book.purchasePrice} руб.</p>
            <p>Цена аренды: ${book.rentPrice} руб./мес</p>
            ${buttonHTML}
        `;
        booksList.appendChild(card);
    });
}





// Удаление книги
function deleteBook(bookId) {
    if (!confirm('Вы уверены, что хотите удалить эту книгу?')) return;

    books = books.filter(b => b.id !== bookId);
    saveBooksToStorage();
    renderAdminBooks();
}

// Сохранение книг в localStorage
function saveBooksToStorage() {
    localStorage.setItem('books', JSON.stringify(books));
}

// Закрытие всех модальных окон
function closeModals() {
    document.querySelectorAll('.modal').forEach(modal => {
        modal.style.display = 'none';
    });
}

// Проверка напоминаний об окончании аренды
function checkRentalReminders() {
    const today = new Date();
    const reminders = [];

    userRentals.forEach(rental => {
        if (!rental.returned) {
            const daysLeft = Math.ceil((rental.endDate - today) / (1000 * 60 * 60 * 24));

            if (daysLeft <= 3 && daysLeft > 0) {
                reminders.push({
                    bookTitle: rental.bookTitle,
                    daysLeft: daysLeft
                });
            }
        }
    });

    if (reminders.length > 0) {
        let message = 'Напоминания об окончании аренды:\n\n';
        reminders.forEach(r => {
            message += `Книга "${r.bookTitle}" — осталось ${r.daysLeft} дней\n`;
        });
        alert(message);
    }
}

// Периодическая проверка напоминаний (каждые 24 часа)
setInterval(checkRentalReminders, 24 * 60 * 60 * 1000); // 24 часа в миллисекундах

// Проверка при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
    init();
    checkRentalReminders(); // Проверка напоминаний при загрузке
});

// Инициализация приложения
function init() {
    setupEventListeners();
    updateUI();
}
function cancelPurchase(bookId) {
    try {
        const bookIndex = books.findIndex(b => b.id === bookId);
        if (bookIndex === -1) {
            alert('Книга не найдена в базе данных');
            return;
        }

        const book = books[bookIndex];

        // Проверяем, что книга была продана
        if (book.status !== 'продана') {
            alert('Эту книгу нельзя отменить — она не была куплена');
            return;
        }

        console.log('Отмена покупки для книги:', book.title);

        // Восстанавливаем доступность и статус
        books[bookIndex].available = true;
        books[bookIndex].status = 'в наличии';

        // Удаляем из пользовательских аренд/покупок
        userRentals = userRentals.filter(rental => rental.bookId !== bookId);

        // Сохраняем изменения
        saveBooksToStorage();
        localStorage.setItem('userRentals', JSON.stringify(userRentals));

        alert(`Покупка книги "${book.title}" успешно отменена. Книга снова доступна для аренды/покупки.`);

        // Обновляем все интерфейсы
        refreshAllInterfaces();

    } catch (error) {
        console.error('Ошибка при отмене покупки:', error);
        alert('Произошла ошибка при отмене покупки. Проверьте консоль для деталей.');
    }
}
function refreshAllInterfaces() {
    applyFilters();
    renderAdminBooks();
    renderUserBooks(books.filter(book => book.available && book.status === 'в наличии'));
}









// Запуск приложения после загрузки DOM
document.addEventListener('DOMContentLoaded', init);
