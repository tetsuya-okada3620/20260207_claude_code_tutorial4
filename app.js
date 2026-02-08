(function () {
  "use strict";

  var STORAGE_KEY = "todos";
  var todos = [];
  var currentFilter = "all";
  var nextId = 1;

  var input = document.getElementById("todo-input");
  var addBtn = document.getElementById("add-btn");
  var list = document.getElementById("todo-list");
  var countEl = document.getElementById("todo-count");
  var filtersEl = document.querySelector(".filters");

  // --- localStorage ---

  function load() {
    try {
      var data = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (Array.isArray(data)) {
        todos = data;
        nextId = todos.reduce(function (max, t) {
          return t.id > max ? t.id : max;
        }, 0) + 1;
      }
    } catch (e) {
      // ignore
    }
  }

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  }

  // --- 描画 ---

  function render() {
    var filtered = todos.filter(function (t) {
      if (currentFilter === "active") return !t.completed;
      if (currentFilter === "completed") return t.completed;
      return true;
    });

    list.innerHTML = "";

    filtered.forEach(function (todo) {
      var li = document.createElement("li");
      li.className = "todo-item" + (todo.completed ? " completed" : "");
      li.dataset.id = todo.id;

      var cb = document.createElement("input");
      cb.type = "checkbox";
      cb.checked = todo.completed;
      cb.className = "toggle";

      var span = document.createElement("span");
      span.className = "todo-text";
      span.textContent = todo.text;

      var btn = document.createElement("button");
      btn.className = "delete-btn";
      btn.textContent = "\u00d7";

      li.appendChild(cb);
      li.appendChild(span);
      li.appendChild(btn);
      list.appendChild(li);
    });

    var remaining = todos.filter(function (t) { return !t.completed; }).length;
    countEl.textContent = "\u672a\u5b8c\u4e86: " + remaining + "\u4ef6";
  }

  // --- CRUD ---

  function addTodo(text) {
    text = text.trim();
    if (!text) return;
    todos.push({ id: nextId++, text: text, completed: false });
    save();
    render();
  }

  function toggleTodo(id) {
    var todo = todos.find(function (t) { return t.id === id; });
    if (todo) {
      todo.completed = !todo.completed;
      save();
      render();
    }
  }

  function deleteTodo(id) {
    todos = todos.filter(function (t) { return t.id !== id; });
    save();
    render();
  }

  function startEdit(li, id) {
    var todo = todos.find(function (t) { return t.id === id; });
    if (!todo) return;

    var span = li.querySelector(".todo-text");
    var editInput = document.createElement("input");
    editInput.type = "text";
    editInput.className = "edit-input";
    editInput.value = todo.text;

    span.replaceWith(editInput);
    editInput.focus();
    editInput.setSelectionRange(editInput.value.length, editInput.value.length);

    function finishEdit() {
      var newText = editInput.value.trim();
      if (newText) {
        todo.text = newText;
        save();
      }
      render();
    }

    editInput.addEventListener("blur", finishEdit);
    editInput.addEventListener("keydown", function (e) {
      if (e.key === "Enter") {
        editInput.blur();
      } else if (e.key === "Escape") {
        editInput.removeEventListener("blur", finishEdit);
        render();
      }
    });
  }

  // --- イベント ---

  addBtn.addEventListener("click", function () {
    addTodo(input.value);
    input.value = "";
    input.focus();
  });

  input.addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
      addTodo(input.value);
      input.value = "";
    }
  });

  // イベント委譲
  list.addEventListener("click", function (e) {
    var li = e.target.closest(".todo-item");
    if (!li) return;
    var id = Number(li.dataset.id);

    if (e.target.classList.contains("toggle")) {
      toggleTodo(id);
    } else if (e.target.classList.contains("delete-btn")) {
      deleteTodo(id);
    }
  });

  list.addEventListener("dblclick", function (e) {
    var li = e.target.closest(".todo-item");
    if (!li || e.target.classList.contains("toggle") || e.target.classList.contains("delete-btn")) return;
    startEdit(li, Number(li.dataset.id));
  });

  filtersEl.addEventListener("click", function (e) {
    if (!e.target.classList.contains("filter-btn")) return;
    currentFilter = e.target.dataset.filter;
    filtersEl.querySelectorAll(".filter-btn").forEach(function (btn) {
      btn.classList.toggle("active", btn.dataset.filter === currentFilter);
    });
    render();
  });

  // --- 初期化 ---
  load();
  render();
})();
