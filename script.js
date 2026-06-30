let posts = [];
let users = [];
let editState = { type: null, index: null };
let deleteState = { type: null, index: null };

function showLoading() {
    document.getElementById('loading-overlay').style.display = 'flex';
}

function hideLoading() {
    document.getElementById('loading-overlay').style.display = 'none';
}

let toastTimer = null;

function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast ${type} visible`;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        toast.className = 'toast';
    }, 3000);
}

async function loadData() {
    showLoading();
    try {
        const [resPosts, resUsers] = await Promise.all([
            fetch('https://jsonplaceholder.typicode.com/posts'),
            fetch('https://jsonplaceholder.typicode.com/users')
        ]);

        if (!resPosts.ok || !resUsers.ok) throw new Error('Resposta inválida da API');

        posts = await resPosts.json();
        users = await resUsers.json();

        renderPosts();
        renderUsers();
    } catch (err) {
        showToast('Falha ao carregar dados. Verifique sua conexão.', 'error');
    } finally {
        hideLoading();
    }
}

function showTab(tab) {
    const postsSection = document.getElementById('posts-section');
    const usersSection = document.getElementById('users-section');
    const tabPosts = document.getElementById('tab-posts');
    const tabUsers = document.getElementById('tab-users');

    if (tab === 'posts') {
        postsSection.style.display = 'block';
        usersSection.style.display = 'none';
        tabPosts.classList.add('active');
        tabPosts.setAttribute('aria-selected', 'true');
        tabUsers.classList.remove('active');
        tabUsers.setAttribute('aria-selected', 'false');
    } else {
        postsSection.style.display = 'none';
        usersSection.style.display = 'block';
        tabUsers.classList.add('active');
        tabUsers.setAttribute('aria-selected', 'true');
        tabPosts.classList.remove('active');
        tabPosts.setAttribute('aria-selected', 'false');
    }
}

function escapeHtml(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function renderPosts() {
    const lista = document.getElementById('posts-list');
    const empty = document.getElementById('posts-empty');

    if (posts.length === 0) {
        lista.innerHTML = '';
        empty.style.display = 'block';
        return;
    }

    empty.style.display = 'none';
    lista.innerHTML = posts.map((post, i) => `
        <li>
            <div class="item-text">
                <strong>${escapeHtml(post.title)}</strong>
                <span>${escapeHtml(post.body)}</span>
            </div>
            <div class="item-actions">
                <button class="btn-edit" onclick="openEditModal('post', ${i})">Editar</button>
                <button class="btn-delete" onclick="openDeleteModal('post', ${i})">Remover</button>
            </div>
        </li>
    `).join('');
}

function renderUsers() {
    const lista = document.getElementById('users-list');
    const empty = document.getElementById('users-empty');

    if (users.length === 0) {
        lista.innerHTML = '';
        empty.style.display = 'block';
        return;
    }

    empty.style.display = 'none';
    lista.innerHTML = users.map((user, i) => `
        <li>
            <div class="item-text">
                <strong>${escapeHtml(user.name)}</strong>
                <span>${escapeHtml(user.email)}</span>
            </div>
            <div class="item-actions">
                <button class="btn-edit" onclick="openEditModal('user', ${i})">Editar</button>
                <button class="btn-delete" onclick="openDeleteModal('user', ${i})">Remover</button>
            </div>
        </li>
    `).join('');
}

function handleAddPost(event) {
    event.preventDefault();

    const titleInput = document.getElementById('post-title');
    const bodyInput = document.getElementById('post-body');
    const title = titleInput.value.trim();
    const body = bodyInput.value.trim();
    let valid = true;

    if (!title) {
        setFieldError('post-title', 'O título é obrigatório.');
        valid = false;
    } else {
        clearFieldError('post-title');
    }

    if (!body) {
        setFieldError('post-body', 'O conteúdo é obrigatório.');
        valid = false;
    } else {
        clearFieldError('post-body');
    }

    if (!valid) return;

    posts.unshift({ title, body });
    renderPosts();

    titleInput.value = '';
    bodyInput.value = '';
    titleInput.focus();
    showToast('Post adicionado com sucesso!');
}

function handleAddUser(event) {
    event.preventDefault();

    const nameInput = document.getElementById('user-name');
    const emailInput = document.getElementById('user-email');
    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    let valid = true;

    if (!name) {
        setFieldError('user-name', 'O nome é obrigatório.');
        valid = false;
    } else {
        clearFieldError('user-name');
    }

    if (!email) {
        setFieldError('user-email', 'O email é obrigatório.');
        valid = false;
    } else if (!isValidEmail(email)) {
        setFieldError('user-email', 'Informe um email válido.');
        valid = false;
    } else {
        clearFieldError('user-email');
    }

    if (!valid) return;

    users.unshift({ name, email });
    renderUsers();

    nameInput.value = '';
    emailInput.value = '';
    nameInput.focus();
    showToast('Usuário adicionado com sucesso!');
}

function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function setFieldError(fieldId, message) {
    const input = document.getElementById(fieldId);
    const error = document.getElementById(fieldId + '-error');
    if (input) input.classList.add('invalid');
    if (error) error.textContent = message;
}

function clearFieldError(fieldId) {
    const input = document.getElementById(fieldId);
    const error = document.getElementById(fieldId + '-error');
    if (input) input.classList.remove('invalid');
    if (error) error.textContent = '';
}

function openEditModal(type, index) {
    editState = { type, index };

    document.getElementById('modal-edit-content').style.display = 'block';
    document.getElementById('modal-delete-content').style.display = 'none';

    if (type === 'post') {
        document.getElementById('modal-edit-title').textContent = 'Editar Post';
        document.getElementById('modal-fields').innerHTML = `
            <div class="field-group">
                <label for="edit-field-1">Título</label>
                <input id="edit-field-1" type="text" />
                <span class="field-error" id="edit-field-1-error"></span>
            </div>
            <div class="field-group">
                <label for="edit-field-2">Conteúdo</label>
                <textarea id="edit-field-2"></textarea>
                <span class="field-error" id="edit-field-2-error"></span>
            </div>
        `;
        document.getElementById('edit-field-1').value = posts[index].title;
        document.getElementById('edit-field-2').value = posts[index].body;
    } else {
        document.getElementById('modal-edit-title').textContent = 'Editar Usuário';
        document.getElementById('modal-fields').innerHTML = `
            <div class="field-group">
                <label for="edit-field-1">Nome</label>
                <input id="edit-field-1" type="text" />
                <span class="field-error" id="edit-field-1-error"></span>
            </div>
            <div class="field-group">
                <label for="edit-field-2">Email</label>
                <input id="edit-field-2" type="email" />
                <span class="field-error" id="edit-field-2-error"></span>
            </div>
        `;
        document.getElementById('edit-field-1').value = users[index].name;
        document.getElementById('edit-field-2').value = users[index].email;
    }

    document.getElementById('modal-overlay').style.display = 'flex';
    document.getElementById('edit-field-1').focus();
}

function saveEdit() {
    const field1 = document.getElementById('edit-field-1').value.trim();
    const field2 = document.getElementById('edit-field-2').value.trim();
    const { type, index } = editState;
    let valid = true;

    if (!field1) {
        document.getElementById('edit-field-1-error').textContent =
            type === 'post' ? 'O título é obrigatório.' : 'O nome é obrigatório.';
        document.getElementById('edit-field-1').classList.add('invalid');
        valid = false;
    } else {
        document.getElementById('edit-field-1-error').textContent = '';
        document.getElementById('edit-field-1').classList.remove('invalid');
    }

    if (!field2) {
        document.getElementById('edit-field-2-error').textContent =
            type === 'post' ? 'O conteúdo é obrigatório.' : 'O email é obrigatório.';
        document.getElementById('edit-field-2').classList.add('invalid');
        valid = false;
    } else if (type === 'user' && !isValidEmail(field2)) {
        document.getElementById('edit-field-2-error').textContent = 'Informe um email válido.';
        document.getElementById('edit-field-2').classList.add('invalid');
        valid = false;
    } else {
        document.getElementById('edit-field-2-error').textContent = '';
        document.getElementById('edit-field-2').classList.remove('invalid');
    }

    if (!valid) return;

    if (type === 'post') {
        posts[index].title = field1;
        posts[index].body = field2;
        renderPosts();
    } else {
        users[index].name = field1;
        users[index].email = field2;
        renderUsers();
    }

    closeModal();
    showToast(type === 'post' ? 'Post atualizado com sucesso!' : 'Usuário atualizado com sucesso!');
}

function openDeleteModal(type, index) {
    deleteState = { type, index };

    document.getElementById('modal-edit-content').style.display = 'none';
    document.getElementById('modal-delete-content').style.display = 'block';

    const name = type === 'post' ? posts[index].title : users[index].name;
    document.getElementById('modal-delete-msg').textContent =
        `Tem certeza que deseja remover "${name}"? Esta ação não pode ser desfeita.`;

    document.getElementById('modal-overlay').style.display = 'flex';
}

function confirmDeleteAction() {
    const { type, index } = deleteState;

    if (type === 'post') {
        posts.splice(index, 1);
        renderPosts();
        showToast('Post removido.', 'info');
    } else {
        users.splice(index, 1);
        renderUsers();
        showToast('Usuário removido.', 'info');
    }

    closeModal();
}

function closeModal() {
    document.getElementById('modal-overlay').style.display = 'none';
    editState = { type: null, index: null };
    deleteState = { type: null, index: null };
}

document.getElementById('modal-overlay').addEventListener('click', function (e) {
    if (e.target === this) closeModal();
});

document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeModal();
});

showTab('posts');
loadData();