import React from "react";
import { FiGithub } from "react-icons/fi";
import { motion } from "framer-motion";

const projectData = [
  {
    image: "/stocksense.jpg",
    title: "StockSense",
    subtitle: "Stock Market Learning Platform",
    description: "Full-stack stock market learning and paper trading platform with real-time market data, technical analysis, interactive charts, and an AI mentor powered by Groq's LLaMA model.",
    tags: ["Django", "DRF", "React", "PostgreSQL", "Python", "ApexCharts", "Groq API", "LLaMA"],
    github: "https://github.com/PatelPranshu21/StockSense.git",
  },
  {
    image: "https://images.unsplash.com/photo-1587620498306-444737c15555?auto=format&fit=crop&q=80&w=800",
    title: "HireFlow AI",
    subtitle: "Job Application Assistant Platform",
    description: "Full-stack job application platform assisting users with resume analysis, cover letter generation, job matching, and AI mock interviews with JWT & Google OAuth.",
    tags: ["TypeScript", "React", "Express.js", "PostgreSQL", "JWT", "OAuth"],
    github: "https://github.com/PatelPranshu21/HireFlowAi.git",
  },
  {
    image: "https://images.unsplash.com/photo-1618401471353-b98afee0b2eb?auto=format&fit=crop&q=80&w=800",
    title: "GitHub Analyzer",
    subtitle: "Repository Insights & Analytics",
    description: "Full-stack application analyzing GitHub repositories and displaying deep repository insights with REST APIs built in Django REST Framework & React frontend.",
    tags: ["Node.js", "Express.js", "React", "Vite", "Django REST Framework"],
    github: "https://github.com/PatelPranshu21/GitHub-Analyzer.git",
  },
  {
    image: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&q=80&w=800",
    title: "StudyBuddy",
    subtitle: "Peer Match System",
    description: "Platform to connect students based on academic interests and requirements, featuring user authentication, profile management, and smart matching functionality.",
    tags: ["Django", "PostgreSQL", "HTML", "CSS", "Bootstrap"],
    github: "https://github.com/PatelPranshu21/StudyBuddy.git",
  },
];

const Portfolio = () => {
  return (
    <section id="portfolio" className="bg-[#020202] py-24 px-6 md:px-12 lg:px-24">
      <div className="max-w-7xl mx-auto text-center mb-20">
        <motion.p 
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          className="text-blue-500 font-mono tracking-[0.4em] uppercase text-[10px] mb-4"
        >
          Project Showcase
        </motion.p>
        <motion.h2 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          className="text-4xl md:text-6xl font-black text-white mb-8 uppercase tracking-tighter"
        >
          Featured Projects<span className="text-blue-500">.</span>
        </motion.h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        {projectData.map((project, index) => (
          <motion.div
            key={project.title}
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            whileHover={{ y: -6 }}
            className="group relative overflow-hidden rounded-[2rem] bg-white/5 border border-white/10 flex flex-col justify-between"
          >
            <div>
              <div className="relative overflow-hidden aspect-[16/9] rounded-[1.5rem] m-3 bg-black">
                <img 
                  src={project.image} 
                  alt={project.title} 
                  className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-blue-500/10 opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>

              <div className="p-8">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-2xl font-black text-white tracking-tight uppercase">{project.title}</h3>
                </div>
                <p className="text-blue-400 font-mono text-[10px] uppercase tracking-widest mb-4">{project.subtitle}</p>
                <p className="text-gray-400 text-xs font-light leading-relaxed mb-6">{project.description}</p>
                <div className="flex flex-wrap gap-2 mb-6">
                  {project.tags.map((tag) => (
                    <span key={tag} className="text-[9px] uppercase tracking-widest font-mono px-3 py-1 bg-white/10 text-blue-300 rounded-full">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-8 pt-0">
              <a 
                href={project.github} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="w-full py-3.5 px-6 bg-white/5 text-white font-mono text-[10px] uppercase tracking-[0.3em] rounded-xl hover:bg-blue-600 hover:border-blue-500 transition-all border border-white/10 flex items-center justify-center space-x-3 group/btn"
              >
                <FiGithub size={16} />
                <span>View Source Code</span>
              </a>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
};

export default Portfolio;
