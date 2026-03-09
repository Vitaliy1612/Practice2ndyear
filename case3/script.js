(function() {
    // Инициализация данных
    let users = JSON.parse(localStorage.getItem('users')) || [];
    let posts = JSON.parse(localStorage.getItem('posts')) || [];
    let currentUser = JSON.parse(localStorage.getItem('currentUser'));
    let isRegisterMode = false;
    let sortByTag = ''; // Для сортировки по тегу

    // Добавляем поле для подписок в объекты пользователей (если его нет)
    users.forEach(user => {
        if (!user.subscriptions) user.subscriptions = [];
        if (!user.followers) user.followers = [];
    });

    // Обновление фильтра тегов
    function updateTagFilter() {
        const tagFilter = document.getElementById('tagFilter');
        if (!tagFilter) return;

        // Очищаем текущие опции
        tagFilter.innerHTML = '<option value="">Все теги</option>';

        // Получаем уникальные теги
        const uniqueTags = getUniqueTags();

        // Добавляем теги в фильтр
        uniqueTags.forEach(tag => {
            const option = document.createElement('option');
            option.value = tag;
            option.textContent = tag;
            tagFilter.appendChild(option);
        });
    }

    // Получение уникальных тегов для сортировки
    function getUniqueTags() {
        const allTags = posts.flatMap(post => post.tags || []);
        return [...new Set(allTags)].filter(tag => tag);
    }

    // Функция показа модального окна авторизации
    function showAuthModal() {
        document.getElementById('authModal').style.display = 'block';
    }

    // Функция показа модального окна создания поста
    function showPostModal() {
        document.getElementById('postModal').style.display = 'block';
    }

    // Функция скрытия всех модальных окон
    function hideModals() {
        document.getElementById('authModal').style.display = 'none';
        document.getElementById('postModal').style.display = 'none';
    }

    // Функция обновления интерфейса
    function updateUI() {
        const userInfo = document.getElementById('userInfo');
        const logoutLink = document.getElementById('logoutLink');
        const createPostBtn = document.getElementById('createPostButton');

        if (currentUser) {
            userInfo.textContent = 'Пользователь: ' + currentUser.username;
            logoutLink.style.display = 'inline';
            createPostBtn.style.display = 'inline';
        } else {
            userInfo.textContent = 'Гость';
            logoutLink.style.display = 'none';
            createPostBtn.style.display = 'none';
        }

        renderPosts();
        updateTagFilter();
        renderUserList(); // Обновляем список пользователей с кнопками подписки
    }

    // Отображение списка пользователей для подписки
    function renderUserList() {
        const userListContainer = document.getElementById('userList');
        if (!userListContainer) return;

        userListContainer.innerHTML = '';

        users.forEach(user => {
            if (user.username === currentUser?.username) return; // Не показываем текущего пользователя

            const isSubscribed = currentUser?.subscriptions?.includes(user.username);

            const userHTML = `
                <div class="user-item">
                    <span>${user.username}</span>
                    <button class="subscribe-btn ${isSubscribed ? 'subscribed' : ''}"
                    data-username="${user.username}">
                ${isSubscribed ? 'Отписаться' : 'Подписаться'}
            </button>
            <small>Подписчиков: ${user.followers?.length || 0}</small>
        </div>
    `;

            userListContainer.insertAdjacentHTML('beforeend', userHTML);
        });

        // Назначаем обработчики для кнопок подписки
        document.querySelectorAll('.subscribe-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                toggleSubscription(this.getAttribute('data-username'));
            });
        });
    }

    // Переключение подписки на пользователя
    function toggleSubscription(targetUsername) {
        if (!currentUser) {
            alert('Для подписки необходимо войти в систему!');
            return;
        }

        const targetUser = users.find(u => u.username === targetUsername);
        if (!targetUser) return;

        const isSubscribed = currentUser.subscriptions.includes(targetUsername);

        if (isSubscribed) {
            // Отписываемся
            currentUser.subscriptions = currentUser.subscriptions.filter(u => u !== targetUsername);
            targetUser.followers = targetUser.followers.filter(u => u !== currentUser.username);
            alert(`Вы отписались от ${targetUsername}`);
        } else {
            // Подписываемся
            currentUser.subscriptions.push(targetUsername);
            targetUser.followers.push(currentUser.username);
            alert(`Вы подписались на ${targetUsername}`);
        }

        // Сохраняем изменения
        localStorage.setItem('users', JSON.stringify(users));
        renderUserList();
        renderPosts(); // Обновляем ленту — теперь будут показываться посты только от подписок (если фильтр активен)
    }

    // Настройка обработчиков событий
    function setupEventListeners() {
        // Авторизация/регистрация
        const authForm = document.getElementById('authForm');
        if (authForm) {
            authForm.addEventListener('submit', handleAuth);
        }

        const switchToRegister = document.getElementById('switchToRegister');
        if (switchToRegister) {
            switchToRegister.addEventListener('click', switchAuthMode);
        }

        // Форма создания поста
        const postForm = document.getElementById('postForm');
        if (postForm) {
            postForm.addEventListener('submit', createPost);
        }

        // Закрытие модальных окон
        document.querySelectorAll('.close').forEach(closeBtn => {
            closeBtn.addEventListener('click', hideModals);
        });

        // Навигация
        const loginLink = document.getElementById('loginLink');
        const registerLink = document.getElementById('registerLink');
        const logoutLink = document.getElementById('logoutLink');
        const createPostBtn = document.getElementById('createPostButton');

        if (loginLink) {
            loginLink.addEventListener('click', function(e) {
                e.preventDefault();
                showAuthModal();
            });
        }
        if (registerLink) {
            registerLink.addEventListener('click', function(e) {
                e.preventDefault();
                showAuthModal();
            });
        }
        if (logoutLink) {
            logoutLink.addEventListener('click', logout);
        }
        if (createPostBtn) {
            createPostBtn.addEventListener('click', showPostModal);
        }

        // Обработчик сортировки по тегам
        const tagFilter = document.getElementById('tagFilter');
        if (tagFilter) {
            tagFilter.addEventListener('change', function() {
                sortByTag = this.value;
                renderPosts();
            });
        }
    }

    // Переключение между режимами входа и регистрации
    function switchAuthMode() {
        isRegisterMode = !isRegisterMode;

        const title = document.getElementById('authTitle');
        const submitBtn = document.getElementById('authSubmit');
        const switchText = document.getElementById('switchText');

        if (isRegisterMode) {
            title.textContent = 'Регистрация';
            submitBtn.textContent = 'Зарегистрироваться';
            switchText.innerHTML = 'Уже есть аккаунт? <a href="#" id="switchToLogin">Войдите</a>';

            // Обновляем обработчик для новой ссылки
            const switchToLogin = document.getElementById('switchToLogin');
            if (switchToLogin) {
                switchToLogin.addEventListener('click', switchAuthMode);
            }
        } else {
            title.textContent = 'Авторизация';
            submitBtn.textContent = 'Войти';
            switchText.textContent = 'Нет аккаунта? Зарегистрируйтесь';
        }
    }

    // Обработка авторизации/регистрации
    function handleAuth(e) {
        e.preventDefault();

        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;

        if (isRegisterMode) {
            // Режим регистрации
            if (users.find(u => u.username === username)) {
                alert('Пользователь с таким именем уже существует!');
                return;
            }

            users.push({
                username,
                password,
                subscriptions: [],
                followers: []
            });
            localStorage.setItem('users', JSON.stringify(users));
			            alert('Регистрация успешна! Теперь войдите в систему.');
            switchAuthMode();
        } else {
            // Режим входа
            const user = users.find(u => u.username === username && u.password === password);
            if (user) {
                currentUser = user;
                localStorage.setItem('currentUser', JSON.stringify(user));
                alert('Добро пожаловать, ' + username + '!');
            } else {
                alert('Неверное имя пользователя или пароль!');
                return;
            }
        }

        hideModals();
        updateUI();
    }

    // Выход из системы
    function logout() {
        currentUser = null;
        localStorage.removeItem('currentUser');
        updateUI();
        alert('Вы вышли из системы');
    }

    // Создание нового поста с тегами
    function createPost(e) {
        e.preventDefault();

        const content = document.getElementById('postContent').value.trim();
        // Обработка тегов: разделяем по запятым, убираем пробелы
        const tags = document.getElementById('tags').value
            ? document.getElementById('tags').value.split(',').map(t => t.trim()).filter(t => t)
            : [];
        const isPrivate = document.getElementById('privatePost').checked;

        if (!content) {
            alert('Пожалуйста, введите текст поста!');
            return;
        }

        posts.push({
            id: Date.now(),
            author: currentUser.username,
            content,
            tags, // Сохраняем теги
            isPrivate,
            comments: [],
            createdAt: new Date().toLocaleString()
        });

        localStorage.setItem('posts', JSON.stringify(posts));
        document.getElementById('postForm').reset();
        hideModals();
        renderPosts();
        updateTagFilter(); // Обновляем фильтр тегов после добавления нового поста
        alert('Пост успешно опубликован!');
    }

    // Редактирование поста с возможностью изменения тегов
    function editPost(postId) {
        const post = posts.find(p => p.id === postId);
        if (!post) {
            alert('Пост не найден!');
            return;
        }

        const newContent = prompt('Редактирование поста:', post.content);
        if (newContent === null) return;

        if (!newContent || newContent.trim() === '') {
            alert('Текст поста не может быть пустым!');
            return;
        }

        post.content = newContent.trim();

        // Предлагаем отредактировать теги
        const newTagsInput = prompt('Введите новые теги (через запятую):', post.tags.join(', '));
        if (newTagsInput !== null) {
            post.tags = newTagsInput
                ? newTagsInput.split(',').map(t => t.trim()).filter(t => t)
                : [];
        }

        localStorage.setItem('posts', JSON.stringify(posts));
        renderPosts();
        updateTagFilter(); // Обновляем фильтр тегов после редактирования
        alert('Пост отредактирован!');
    }

    // Удаление поста
    function deletePost(postId) {
        if (!confirm('Вы уверены, что хотите удалить этот пост?')) return;

        posts = posts.filter(p => p.id !== postId);
        localStorage.setItem('posts', JSON.stringify(posts));
        renderPosts();
        updateTagFilter(); // Обновляем фильтр тегов после удаления
        alert('Пост удалён!');
    }

    // Добавление комментария
    function addComment(postId) {
        const commentText = prompt('Введите ваш комментарий:');

        if (commentText === null) return; // Пользователь нажал «Отмена»
        if (!commentText || commentText.trim() === '') {
            alert('Текст комментария не может быть пустым!');
            return;
        }

        // Находим пост по ID
        const post = posts.find(p => p.id === postId);
        if (!post) {
            alert('Пост не найден!');
            return;
        }

        // Добавляем комментарий
        post.comments.push({
            author: currentUser.username,
            text: commentText.trim(),
            createdAt: new Date().toLocaleString()
        });

        // Сохраняем в localStorage
        localStorage.setItem('posts', JSON.stringify(posts));

        // Обновляем отображение
        renderPosts();
        alert('Комментарий добавлен!');
    }

    // Отображение постов с комментариями и тегами
    function renderPosts() {
        const container = document.getElementById('postsContainer');
        if (!container) return;

        container.innerHTML = '';

        // Фильтрация по подпискам (если пользователь хочет видеть только посты от подписок)
        let filteredPosts = posts.filter(post =>
            !post.isPrivate || post.author === currentUser?.username
        );

        // Если есть подписки и пользователь хочет фильтровать по ним
        if (currentUser && currentUser.subscriptions && currentUser.subscriptions.length > 0) {
            filteredPosts = filteredPosts.filter(post =>
                currentUser.subscriptions.includes(post.author)
            );
        }

        // Сортировка по тегу, если выбран
        if (sortByTag) {
            filteredPosts = filteredPosts.filter(post =>
                post.tags.includes(sortByTag)
            );
        }

        // Сортируем по дате (новые сначала)
        filteredPosts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

        filteredPosts.forEach(post => {
            // Формируем HTML для комментариев
            let commentsHTML = '';
            if (post.comments && post.comments.length > 0) {
                commentsHTML = post.comments.map(comment => `
                    <div class="comment">
                <strong>${comment.author}</strong>
                <span>${comment.createdAt}</span>
                <p>${comment.text}</p>
            </div>
        `).join('');
            } else {
                commentsHTML = '<div class="no-comments">Пока нет комментариев</div>';
            }

            // Формируем HTML для тегов
            const tagsHTML = post.tags && post.tags.length > 0
                ? post.tags.map(tag => `<span class="tag">${tag}</span>`).join('')
                : '<span class="no-tags">Без тегов</span>';

            // Создаём HTML для поста
            const postHTML = `
                <div class="post" data-id="${post.id}">
            <div class="post-header">
                <h3>${post.author}</h3>
                <small>${post.createdAt}</small>
                ${post.isPrivate ? '<span class="private-tag">Приватный</span>' : ''}
            </div>
            <div class="post-content">${post.content}</div>
            <div class="post-tags">${tagsHTML}</div>
            <div class="comments">${commentsHTML}</div>
            <div class="post-actions">
                ${currentUser && currentUser.username === post.author
                    ? `
                <button class="action-btn edit-btn" data-post-id="${post.id}">Редактировать</button>
                <button class="action-btn delete-btn" data-post-id="${post.id}">Удалить</button>
            `
            : ''
        }
                <button class="action-btn comment-btn" data-post-id="${post.id}">Добавить комментарий</button>
            </div>
        </div>
    `;

            container.insertAdjacentHTML('beforeend', postHTML);
        });

        // Назначаем обработчики событий для кнопок внутри постов
        document.querySelectorAll('.edit-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                editPost(parseInt(this.getAttribute('data-post-id')));
            });
        });

        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                deletePost(parseInt(this.getAttribute('data-post-id')));
            });
        });

        document.querySelectorAll('.comment-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                addComment(parseInt(this.getAttribute('data-post-id')));
            });
        });
    }

    // Инициализация приложения при загрузке
    function init() {
        setupEventListeners();
        updateUI();
    }

    // Запускаем приложение после загрузки DOM
    document.addEventListener('DOMContentLoaded', init);
})();
