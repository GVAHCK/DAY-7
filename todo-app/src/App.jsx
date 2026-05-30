import { useEffect, useMemo, useRef, useState } from "react";

const filters = ["all", "active", "completed"];

function App() {
  const inputRef = useRef(null);
  const editRef = useRef(null);
  const [todoText, setTodoText] = useState("");
  const [todos, setTodos] = useState(() => {
    const savedTodos = localStorage.getItem("todos");
    return savedTodos ? JSON.parse(savedTodos) : [];
  });
  const [filter, setFilter] = useState("all");
  const [editingId, setEditingId] = useState(null);
  const [editingText, setEditingText] = useState("");

  useEffect(() => {
    localStorage.setItem("todos", JSON.stringify(todos));
  }, [todos]);

  useEffect(() => {
    if (editingId && editRef.current) {
      editRef.current.focus();
    }
  }, [editingId]);

  const activeCount = todos.filter((todo) => !todo.completed).length;
  const completedCount = todos.length - activeCount;

  const visibleTodos = useMemo(() => {
    if (filter === "active") {
      return todos.filter((todo) => !todo.completed);
    }

    if (filter === "completed") {
      return todos.filter((todo) => todo.completed);
    }

    return todos;
  }, [filter, todos]);

  const addTodo = (event) => {
    event.preventDefault();

    const text = todoText.trim();

    if (!text) {
      inputRef.current.focus();
      return;
    }

    setTodos([
      {
        id: crypto.randomUUID(),
        text,
        completed: false
      },
      ...todos
    ]);
    setTodoText("");
    inputRef.current.focus();
  };

  const toggleTodo = (id) => {
    setTodos(
      todos.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    );
  };

  const deleteTodo = (id) => {
    const shouldDelete = confirm("Delete this todo?");

    if (shouldDelete) {
      setTodos(todos.filter((todo) => todo.id !== id));
    }
  };

  const startEdit = (todo) => {
    setEditingId(todo.id);
    setEditingText(todo.text);
  };

  const saveEdit = (id) => {
    const text = editingText.trim();

    if (!text) {
      return;
    }

    setTodos(
      todos.map((todo) => (todo.id === id ? { ...todo, text } : todo))
    );
    setEditingId(null);
    setEditingText("");
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditingText("");
  };

  const clearCompleted = () => {
    setTodos(todos.filter((todo) => !todo.completed));
  };

  return (
    <main className="page">
      <section className="todo-app">
        <header className="header">
          <div>
            <p className="eyebrow">React Hooks Assignment</p>
            <h1>Todo App</h1>
          </div>
          <span className="badge">{todos.length} tasks</span>
        </header>

        <form className="todo-form" onSubmit={addTodo}>
          <input
            ref={inputRef}
            value={todoText}
            onChange={(event) => setTodoText(event.target.value)}
            placeholder="Add a new todo"
            aria-label="Add a new todo"
          />
          <button type="submit">Add</button>
        </form>

        <div className="stats">
          <span>{activeCount} active</span>
          <span>{completedCount} completed</span>
        </div>

        <div className="filters" aria-label="Todo filters">
          {filters.map((item) => (
            <button
              key={item}
              type="button"
              className={filter === item ? "selected" : ""}
              onClick={() => setFilter(item)}
            >
              {item}
            </button>
          ))}
        </div>

        {visibleTodos.length === 0 ? (
          <div className="empty-state">
            <h2>No todos found</h2>
            <p>Add a task or switch filters to see your todos.</p>
          </div>
        ) : (
          <ul className="todo-list">
            {visibleTodos.map((todo) => (
              <li key={todo.id} className={todo.completed ? "completed" : ""}>
                {editingId === todo.id ? (
                  <form
                    className="edit-form"
                    onSubmit={(event) => {
                      event.preventDefault();
                      saveEdit(todo.id);
                    }}
                  >
                    <input
                      ref={editRef}
                      value={editingText}
                      onChange={(event) => setEditingText(event.target.value)}
                      aria-label="Edit todo"
                    />
                    <button type="submit">Save</button>
                    <button type="button" onClick={cancelEdit}>
                      Cancel
                    </button>
                  </form>
                ) : (
                  <>
                    <label className="todo-item">
                      <input
                        type="checkbox"
                        checked={todo.completed}
                        onChange={() => toggleTodo(todo.id)}
                      />
                      <span>{todo.text}</span>
                    </label>
                    <div className="actions">
                      <button type="button" onClick={() => startEdit(todo)}>
                        Edit
                      </button>
                      <button type="button" onClick={() => deleteTodo(todo.id)}>
                        Delete
                      </button>
                    </div>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}

        {completedCount > 0 && (
          <button className="clear-button" type="button" onClick={clearCompleted}>
            Clear completed
          </button>
        )}
      </section>
    </main>
  );
}

export default App;
