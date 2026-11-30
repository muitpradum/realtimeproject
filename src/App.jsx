
import ProjectDetails from "./pages/ProjectDetails";
import Projects from "./pages/Projects";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/Login"
import Register from "./pages/Register";

function App() {
  return (
    <>
      <BrowserRouter>
        <Route path="/" element={<Home />} />
        <Routes>

          {/* All Projects */}
          <Route
            path="/projects"
            element={<Projects />}
          />

          {/* Single Project Details + TaskBoard */}
          <Route
            path="/projects/:id"
            element={<ProjectDetails />}
          />
          <Route path='/login' element={<Login />} />
          <Route path='/register' element={<Register />} />

        </Routes>
      </BrowserRouter>
    </>
  );
}

export default App;



