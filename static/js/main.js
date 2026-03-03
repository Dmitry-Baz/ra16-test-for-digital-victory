const API_BASE = ""; 

const usersTableBody = document.getElementById("usersTableBody");
const loadingMessage = document.getElementById("loadingMessage");
const emptyMessage = document.getElementById("emptyMessage");
const addUserForm = document.getElementById("addUserForm");
const formMessage = document.getElementById("formMessage");

const userModal = new bootstrap.Modal(document.getElementById("userModal"));


async function fetchUsers() {
  try {
    const response = await fetch(`${API_BASE}/users`);

    if (!response.ok) {
      throw new Error("Ошибка загрузки данных");
    }

    const users = await response.json();
    renderUsers(users);
  } catch (error) {
    console.error("Ошибка:", error);
    usersTableBody.innerHTML = `
            <tr>
                <td colspan="4" class="text-danger text-center">
                    Ошибка загрузки данных: ${error.message}
                </td>
            </tr>
        `;
  } finally {
    loadingMessage.classList.add("d-none");
  }
}

function renderUsers(users) {
  usersTableBody.innerHTML = "";

  if (users.length === 0) {
    emptyMessage.classList.remove("d-none");
    return;
  }

  emptyMessage.classList.add("d-none");

  users.forEach((user) => {
    const row = document.createElement("tr");
    row.innerHTML = `
            <td>${user.id}</td>
            <td>${escapeHtml(user.name)}</td>
            <td>${escapeHtml(user.email)}</td>
            <td>
                <button class="btn btn-sm btn-info" onclick="showUserDetails(${
                  user.id
                })">
                    Подробнее
                </button>
            </td>
        `;
    usersTableBody.appendChild(row);
  });
}


async function showUserDetails(userId) {
  try {
    const response = await fetch(`${API_BASE}/users/${userId}`);

    if (!response.ok) {
      if (response.status === 404) {
        alert("Пользователь не найден");
        return;
      }
      throw new Error("Ошибка загрузки данных");
    }

    const user = await response.json();

    document.getElementById("modalUserId").textContent = user.id;
    document.getElementById("modalUserName").textContent = user.name;
    document.getElementById("modalUserEmail").textContent = user.email;

    userModal.show();
  } catch (error) {
    console.error("Ошибка:", error);
    alert("Ошибка загрузки данных пользователя");
  }
}


addUserForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const name = document.getElementById("userName").value.trim();
  const email = document.getElementById("userEmail").value.trim();

  if (!name || !email) {
    showFormMessage("Имя и email обязательны", "danger");
    return;
  }

  try {
    const response = await fetch(`${API_BASE}/users`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ name, email }),
    });

    const data = await response.json();

    if (response.ok) {
      showFormMessage("Пользователь успешно добавлен!", "success");
      addUserForm.reset();
      fetchUsers(); 
    } else {
      showFormMessage(data.error || "Ошибка при добавлении", "danger");
    }
  } catch (error) {
    console.error("Ошибка:", error);
    showFormMessage("Ошибка соединения с сервером", "danger");
  }
});

function showFormMessage(message, type) {
  formMessage.innerHTML = `
        <div class="alert alert-${type} alert-dismissible fade show" role="alert">
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
        </div>
    `;

  setTimeout(() => {
    formMessage.innerHTML = "";
  }, 5000);
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

document.addEventListener("DOMContentLoaded", () => {
  fetchUsers();
});
