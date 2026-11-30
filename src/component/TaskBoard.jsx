
import React, { useEffect, useState } from "react";
import axios from "axios";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

const columns = ["TODO", "IN PROGRESS", "COMPLETED"];

const TaskBoard = ({ projectId }) => {
    const [tasks, setTasks] = useState([]);
    const [showForm, setShowForm] = useState(false);

    const [form, setForm] = useState({
        title: "",
        description: "",
        priority: "MEDIUM",
        dueDate: ""
    });

    const token = localStorage.getItem("token");

    const config = {
        headers: {
            Authorization: `Bearer ${token}`
        }
    };

    // FETCH TASKS
    const fetchTasks = async () => {
        try {
            const res = await axios.get(
                `${API}/api/tasks/${projectId}`,
                config
            );

            setTasks(res.data.tasks);
        } catch (error) {
            console.error(error);
        }
    };

    useEffect(() => {
        if (projectId && token) {
            fetchTasks();
        }
    }, [projectId]);

    // CREATE TASK
    const createTask = async (e) => {
        e.preventDefault();

        try {
            await axios.post(
                `${API}/api/tasks/${projectId}`,
                form,
                config
            );

            setForm({
                title: "",
                description: "",
                priority: "MEDIUM",
                dueDate: ""
            });

            setShowForm(false);
            fetchTasks();

        } catch (error) {
            alert(error.response?.data?.message || "Task creation failed");
        }
    };

    // UPDATE STATUS
    const updateStatus = async (taskId, status) => {
        try {
            await axios.put(
                `${API}/api/tasks/${projectId}/${taskId}`,
                { status },
                config
            );

            fetchTasks();

        } catch (error) {
            alert("Unable to update task status");
        }
    };

    // DELETE TASK
    const deleteTask = async (taskId) => {
        if (!window.confirm("Delete this task?")) return;

        try {
            await axios.delete(
                `${API}/api/tasks/${projectId}/${taskId}`,
                config
            );

            fetchTasks();

        } catch (error) {
            alert("Unable to delete task");
        }
    };

    return (
        <div className="p-6">

            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">
                    Project Tasks
                </h2>

                <button
                    onClick={() => setShowForm(!showForm)}
                    className="bg-blue-600 text-white px-4 py-2 rounded"
                >
                    + Add Task
                </button>
            </div>

            {showForm && (
                <form
                    onSubmit={createTask}
                    className="bg-white shadow p-5 rounded-lg mb-6 space-y-3"
                >
                    <input
                        type="text"
                        placeholder="Task title"
                        required
                        value={form.title}
                        onChange={(e) =>
                            setForm({...form, title: e.target.value})
                        }
                        className="w-full border p-2 rounded"
                    />

                    <textarea
                        placeholder="Task description"
                        value={form.description}
                        onChange={(e) =>
                            setForm({...form, description: e.target.value})
                        }
                        className="w-full border p-2 rounded"
                    />

                    <select
                        value={form.priority}
                        onChange={(e) =>
                            setForm({...form, priority: e.target.value})
                        }
                        className="w-full border p-2 rounded"
                    >
                        <option value="LOW">Low</option>
                        <option value="MEDIUM">Medium</option>
                        <option value="HIGH">High</option>
                    </select>

                    <input
                        type="date"
                        value={form.dueDate}
                        onChange={(e) =>
                            setForm({...form, dueDate: e.target.value})
                        }
                        className="w-full border p-2 rounded"
                    />

                    <button
                        type="submit"
                        className="bg-green-600 text-white px-4 py-2 rounded"
                    >
                        Create Task
                    </button>
                </form>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

                {columns.map((column) => (
                    <div
                        key={column}
                        className="bg-gray-100 rounded-lg p-4 min-h-64"
                    >
                        <h3 className="font-bold mb-4">
                            {column}
                            {" "}
                            ({tasks.filter(t => t.status === column).length})
                        </h3>

                        {tasks
                            .filter(task => task.status === column)
                            .map(task => (
                                <div
                                    key={task._id}
                                    className="bg-white rounded-lg shadow p-4 mb-3"
                                >
                                    <h4 className="font-semibold">
                                        {task.title}
                                    </h4>

                                    <p className="text-gray-600 text-sm my-2">
                                        {task.description}
                                    </p>

                                    <p className="text-sm">
                                        Priority: {task.priority}
                                    </p>

                                    <p className="text-sm">
                                        Assigned: {task.assignedTo?.name || "Unassigned"}
                                    </p>

                                    <p className="text-sm">
                                        Due: {task.dueDate
                                            ? new Date(task.dueDate).toLocaleDateString()
                                            : "Not set"}
                                    </p>

                                    <select
                                        value={task.status}
                                        onChange={(e) =>
                                            updateStatus(task._id, e.target.value)
                                        }
                                        className="border rounded p-1 mt-3 w-full"
                                    >
                                        {columns.map(status => (
                                            <option key={status} value={status}>
                                                {status}
                                            </option>
                                        ))}
                                    </select>

                                    <button
                                        onClick={() => deleteTask(task._id)}
                                        className="text-red-600 text-sm mt-3"
                                    >
                                        Delete Task
                                    </button>
                                </div>
                            ))}
                    </div>
                ))}

            </div>
        </div>
    );
};

export default TaskBoard;
