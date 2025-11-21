import { useEffect, useRef, useState } from "react";
import "./App.css";

const STORAGE_KEY = "todo-storage-v1";
const THEME_KEY = "todo-theme-v1";

export default function App() {
  const [todos, setTodos] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [theme, setTheme] = useState(() => {
    return localStorage.getItem(THEME_KEY) || "light";
  });

  const [text, setText] = useState("");
  const [filter, setFilter] = useState(
    () => window.location.hash.replace("#/", "") || ""
  );
  const [editId, setEditId] = useState(null);
  const [editValue, setEditValue] = useState("");

  const addInputRef = useRef(null);
  const editInputRef = useRef(null);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  }, [todos]);

  useEffect(() => {
    const handleHash = () => {
      setFilter(window.location.hash.replace("#/", "") || "");
    };
    window.addEventListener("hashchange", handleHash);
    handleHash();
    return () => window.removeEventListener("hashchange", handleHash);
  }, []);

  useEffect(() => {
    addInputRef.current?.focus();
  }, []);

  useEffect(() => {
    if (editId !== null) {
      editInputRef.current?.focus();
      editInputRef.current?.select();
    }
  }, [editId]);

  const handleAdd = () => {
    const value = text.trim();
    if (!value) return;

    const newTodo = {
      id: Date.now() + Math.random(),
      text: value,
      completed: false,
    };

    setTodos((prev) => [newTodo, ...prev]);
    setText("");
  };

  const handleToggle = (id) => {
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const handleDelete = (id) => {
    setTodos((prev) => prev.filter((t) => t.id !== id));
  };

  const startEdit = (todo) => {
    setEditId(todo.id);
    setEditValue(todo.text);
  };

  const finishEdit = (id) => {
    const trimmed = editValue.trim();
    if (!trimmed) {
      handleDelete(id);
    } else {
      setTodos((prev) =>
        prev.map((t) => (t.id === id ? { ...t, text: trimmed } : t))
      );
    }
    setEditId(null);
    setEditValue("");
  };

  const clearCompleted = () => {
    setTodos((prev) => prev.filter((t) => !t.completed));
  };

  const itemsLeft = todos.filter((t) => !t.completed).length;

  const visibleTodos = todos.filter((t) => {
    if (filter === "active") return !t.completed;
    if (filter === "completed") return t.completed;
    return true;
  });

  const toggleTheme = () => {
    setTheme((t) => (t === "light" ? "dark" : "light"));
  };

  return (
    <div className="todo-app">
      <button className="theme-btn" onClick={toggleTheme} aria-label="theme">
        {theme === "light" ? "🌙" : "☀"}
      </button>

      <h1 className="title">Todo List</h1>

      <div className="input-row">
        <input
          ref={addInputRef}
          className="new-todo"
          placeholder="Write a new task..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleAdd()}
        />
        <button className="add-btn" onClick={handleAdd}>
          Add
        </button>
      </div>

      <ul className="todo-list">
        {visibleTodos.map((todo) => (
          <li
            key={todo.id}
            className={`todo-item fade-in ${todo.completed ? "completed" : ""}`}
          >
            <input
              type="checkbox"
              checked={todo.completed}
              onChange={() => handleToggle(todo.id)}
            />

            {editId === todo.id ? (
              <input
                ref={editInputRef}
                className="edit-input"
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                onBlur={() => finishEdit(todo.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") finishEdit(todo.id);
                  if (e.key === "Escape") {
                    setEditId(null);
                    setEditValue("");
                  }
                }}
              />
            ) : (
              <label
                onDoubleClick={() => startEdit(todo)}
                className="todo-label"
              >
                {todo.text}
              </label>
            )}

            <div className="actions">
              <button className="edit-btn" onClick={() => startEdit(todo)}>
                edit
              </button>
              <button className="del-btn" onClick={() => handleDelete(todo.id)}>
                clear
              </button>
            </div>
          </li>
        ))}
      </ul>

      {todos.length > 0 && (
        <footer className="footer">
          <span className="count">{itemsLeft} left</span>

          <div className="filters">
            <a className={filter === "" ? "selected" : ""} href="#/">
              All
            </a>
            <a
              className={filter === "active" ? "selected" : ""}
              href="#/active"
            >
              Active
            </a>
            <a
              className={filter === "completed" ? "selected" : ""}
              href="#/completed"
            >
              Completed
            </a>
          </div>

          <button className="clear-btn" onClick={clearCompleted}>
            Clear completed
          </button>
        </footer>
      )}
    </div>
  );
}
