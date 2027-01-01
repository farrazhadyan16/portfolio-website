import { useState, useEffect } from 'react';
import api from '../api/client';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import About from '../components/About';
import Experiences from '../components/Experiences';
import Skills from '../components/Skills';
import Projects from '../components/Projects';
import ProjectModal from '../components/ProjectModal';
import Contact from '../components/Contact';
import Footer from '../components/Footer';

export default function Home() {
  const [bio, setBio] = useState(null);
  const [projects, setProjects] = useState([]);
  const [experiences, setExperiences] = useState([]);
  const [skills, setSkills] = useState([]);
  const [contact, setContact] = useState(null);
  const [openProject, setOpenProject] = useState(null);

  useEffect(() => {
    Promise.allSettled([
      api.get('/bio'),
      api.get('/projects'),
      api.get('/experiences'),
      api.get('/skills'),
      api.get('/contact'),
    ]).then(([bioRes, projRes, expRes, skillRes, contactRes]) => {
      if (bioRes.status === 'fulfilled') setBio(bioRes.value.data);
      if (projRes.status === 'fulfilled') setProjects(projRes.value.data);
      if (expRes.status === 'fulfilled') setExperiences(expRes.value.data);
      if (skillRes.status === 'fulfilled') setSkills(skillRes.value.data);
      if (contactRes.status === 'fulfilled') setContact(contactRes.value.data);
    });
  }, []);

  return (
    <>
      <Navbar bio={bio} />
      <Hero bio={bio} projects={projects} onOpenProject={setOpenProject} />
      <About bio={bio} />
      <Skills skills={skills} bio={bio} />
      <Projects projects={projects} bio={bio} onOpenProject={setOpenProject} />
      <Experiences experiences={experiences} bio={bio} />
      <Contact contact={contact} bio={bio} />
      <Footer bio={bio} />
      <ProjectModal project={openProject} onClose={() => setOpenProject(null)} />
    </>
  );
}
