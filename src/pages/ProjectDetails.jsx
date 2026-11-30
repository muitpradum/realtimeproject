import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import TaskBoard from "../component/TaskBoard";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

function renderActivityText(item) {
    const user = item.userName || item.user?.name || "Someone";
    const title = item.targetTitle || item.taskTitle || item.title || "an item";
    const action = (item.action || item.type || "").toLowerCase();

    if (action === "created") {
        return (
            <span>
                <strong className="font-semibold text-gray-900">{user}</strong>{" "}
                created <strong className="font-medium text-gray-800">"{title}"</strong>
            </span>
        );
    }

    if (action === "status_changed" || action === "status-changed") {
        const fromStatus = item.fromStatus || item.oldStatus || "UNKNOWN";
        const toStatus = item.toStatus || item.newStatus || "UNKNOWN";

        return (
            <div>
                <p>
                    <strong className="font-semibold text-gray-900">{user}</strong>{" "}
                    changed <strong className="font-medium text-gray-800">"{title}"</strong>
                </p>
                <p className="text-xs text-gray-500 mt-0.5">
                    from <span className="font-semibold text-gray-700">{fromStatus}</span>{" "}
                    → <span className="font-semibold text-blue-600">{toStatus}</span>
                </p>
            </div>
        );
    }

    if (action === "completed") {
        return (
            <span>
                <strong className="font-semibold text-gray-900">{user}</strong>{" "}
                completed <strong className="font-medium text-gray-800">"{title}"</strong>
            </span>
        );
    }

    return (
        <span>
            <strong className="font-semibold text-gray-900">{user}</strong>{" "}
            {item.message || action || "updated the project"}
        </span>
    );
}

function ProjectDetails() {
    // Get project ID from URL
    const { id } = useParams();

    const [activities, setActivities] = useState([]);
    const [activeUsers, setActiveUsers] = useState([]);
    const [project, setProject] = useState(null);
    const [loading, setLoading] = useState(true);

    const token = localStorage.getItem("token");

    const fetchActivities = async () => {
        try {
            const res = await axios.get(
                `${API}/api/activities/project/${id}`,
                token
                    ? { headers: { Authorization: `Bearer ${token}` } }
                    : undefined
            );

            const list = Array.isArray(res.data)
                ? res.data
                : res.data?.activities || [];

            setActivities(list);
        } catch (error) {
            console.log("Activity error:", error);
        }
    };

    useEffect(() => {
        if (!id) return;

        fetchActivities();

        const interval = setInterval(fetchActivities, 3000);

        return () => clearInterval(interval);
    }, [id, token]);

    // Fetch project details
    const fetchProject = async () => {
        try {
            const response = await axios.get(
                `${API}/api/projects/${id}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setProject(response.data.project);
        } catch (error) {
            console.error("Project error:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (id && token) {
            fetchProject();
        }
    }, [id, token]);

    // Track & fetch active users inside this project
    useEffect(() => {
        if (!id || !token) return;

        const authHeaders = {
            headers: { Authorization: `Bearer ${token}` }
        };

        const sendHeartbeat = async () => {
            try {
                await axios.post(
                    `${API}/api/projects/${id}/presence/heartbeat`,
                    {},
                    authHeaders
                );
            } catch (error) {
                console.log("Heartbeat error:", error);
            }
        };

        const fetchActiveUsers = async () => {
            try {
                const res = await axios.get(
                    `${API}/api/projects/${id}/active-users`,
                    authHeaders
                );
                setActiveUsers(res.data.users || []);
            } catch (error) {
                console.log("Active users error:", error);
            }
        };

        // Initial ping + fetch right away
        sendHeartbeat();
        fetchActiveUsers();

        // Keep presence alive & refresh active list every 3s
        const heartbeatInterval = setInterval(sendHeartbeat, 5000);
        const usersInterval = setInterval(fetchActiveUsers, 3000);

        return () => {
            clearInterval(heartbeatInterval);
            clearInterval(usersInterval);

            // Notify backend when leaving this project view
            axios.post(
                `${API}/api/projects/${id}/presence/leave`,
                {},
                authHeaders
            ).catch(() => {});
        };
    }, [id, token]);

    if (loading) {
        return <h2 className="p-6">Loading project...</h2>;
    }

    if (!project) {
        return <h2 className="p-6">Project not found.</h2>;
    }

    return (
        <div className="min-h-screen bg-gray-50 p-6">

            {/* Back Button */}
            <Link
                to="/projects"
                className="text-blue-600 mb-4 inline-block"
            >
                ← Back to Projects
            </Link>

            {/* Project Information */}
            <div className="bg-white shadow rounded-lg p-6 mb-6">

                <h1 className="text-3xl font-bold mb-3">
                    {project.name}
                </h1>

                <p className="text-gray-600 mb-4">
                    {project.description}
                </p>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">

                    <div>
                        <p className="text-gray-500 text-sm">Status</p>
                        <p className="font-semibold">
                            {project.status}
                        </p>
                    </div>

                    <div>
                        <p className="text-gray-500 text-sm">Priority</p>
                        <p className="font-semibold">
                            {project.priority}
                        </p>
                    </div>

                    <div>
                        <p className="text-gray-500 text-sm">Created Date</p>
                        <p className="font-semibold">
                            {new Date(project.createdAt).toLocaleDateString()}
                        </p>
                    </div>

                    <div>
                        <p className="text-gray-500 text-sm">Project Members</p>
                        <p className="font-semibold">
                            {project.members?.length || 0}
                        </p>
                    </div>

                </div>

                {/* Active Project Members */}
                <div className="mt-6 pt-4 border-t border-gray-200">
                    <h3 className="text-sm font-semibold text-gray-700 mb-2">
                        Project Members ({activeUsers.length} online)
                    </h3>

                    {activeUsers.length === 0 ? (
                        <p className="text-sm text-gray-400">No one else active right now.</p>
                    ) : (
                        <ul className="space-y-1">
                            {activeUsers.map((user) => (
                                <li
                                    key={user._id || user.id}
                                    className="flex items-center gap-2 text-sm font-medium text-gray-800"
                                >
                                    <span>🟢</span>
                                    <span>{user.name}</span>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

            </div>

            {/* Project Activity */}
            <div className="bg-white shadow rounded-lg p-6 mb-6">

                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-bold text-gray-900">
                        Project Activity
                    </h2>
                    <span className="text-xs text-gray-400">
                        Updates every 3s
                    </span>
                </div>

                {activities.length === 0 ? (
                    <p className="text-sm text-gray-400">
                        No recent project activity.
                    </p>
                ) : (
                    <ul className="divide-y divide-gray-100">
                        {activities.map((item, idx) => (
                            <li
                                key={item._id || item.id || idx}
                                className="py-3 flex items-start justify-between gap-4 text-sm text-gray-700"
                            >
                                <div>{renderActivityText(item)}</div>

                                {item.createdAt && (
                                    <span className="text-xs text-gray-400 shrink-0">
                                        {new Date(item.createdAt).toLocaleTimeString([], {
                                            hour: "2-digit",
                                            minute: "2-digit"
                                        })}
                                    </span>
                                )}
                            </li>
                        ))}
                    </ul>
                )}

            </div>

            {/* Task Management */}
            <div className="bg-white shadow rounded-lg p-6">

                <h2 className="text-2xl font-bold mb-5">
                    Project Tasks
                </h2>

                {/* TaskBoard Component */}
                <TaskBoard projectId={id} />

            </div>

        </div>
    );
}

export default ProjectDetails;