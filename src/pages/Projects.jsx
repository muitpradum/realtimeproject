
import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

function Projects() {

    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);

    const token = localStorage.getItem("token");

    // GET ALL PROJECTS
    const fetchProjects = async () => {
        try {
            const response = await axios.get(
                `${API}/api/projects`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setProjects(response.data.projects);

        } catch (error) {
            console.error("Error fetching projects:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProjects();
    }, []);

    if (loading) {
        return <h2 className="p-6">Loading projects...</h2>;
    }

    return (
        <div className="min-h-screen bg-gray-100 p-6">

            <div className="flex justify-between items-center mb-6">

                <h1 className="text-3xl font-bold">
                    My Projects
                </h1>

                <Link
                    to="/create-project"
                    className="bg-blue-600 text-white px-4 py-2 rounded"
                >
                    + Create Project
                </Link>

            </div>

            {projects.length === 0 ? (

                <p className="text-gray-600">
                    No projects found. Create your first project.
                </p>

            ) : (

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

                    {projects.map((project) => (

                        <div
                            key={project._id}
                            className="bg-white shadow rounded-lg p-5"
                        >

                            <h2 className="text-xl font-bold mb-2">
                                {project.name}
                            </h2>

                            <p className="text-gray-600 mb-4">
                                {project.description}
                            </p>

                            <p className="mb-2">
                                Status: {project.status}
                            </p>

                            <p className="mb-4">
                                Priority: {project.priority}
                            </p>

                            {/* VIEW DETAILS BUTTON */}

                            <Link
                                to={`/projects/${project._id}`}
                                className="bg-blue-600 text-white px-4 py-2 rounded inline-block"
                            >
                                View Details
                            </Link>

                        </div>

                    ))}

                </div>

            )}

        </div>
    );
}

export default Projects;
