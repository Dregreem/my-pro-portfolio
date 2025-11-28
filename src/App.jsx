import React, { useRef, useState, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Environment, MeshDistortMaterial, ContactShadows, Stars, Html } from '@react-three/drei';

// --- STİL ZORLAMA ---
const globalStyles = `
  html, body, #root {
    width: 100%;
    height: 100%;
    margin: 0;
    padding: 0;
    background-color: #020617;
    overflow: hidden;
  }
  ::-webkit-scrollbar { width: 6px; }
  ::-webkit-scrollbar-track { background: #0f172a; }
  ::-webkit-scrollbar-thumb { background: #38bdf8; border-radius: 4px; }
`;

// --- TEMA ---
const theme = {
  bg: "#020617",           
  cardBg: "rgba(30, 41, 59, 0.6)", 
  textMain: "#f8fafc",     
  textSub: "#cbd5e1",      
  primary: "#38bdf8",      
  accent: "#f59e0b",
  border: "rgba(255, 255, 255, 0.1)" 
};

// ==========================================
// 3D OBJELER
// ==========================================

// 1. OBJE: NEURAL DODECAHEDRON (Teori)
function NeuralDodecahedron({ visible }) {
  const group = useRef();
  useFrame((state, delta) => {
    if (group.current) {
        group.current.rotation.y += delta * 0.1;
        const targetScale = visible ? 2.5 : 0.01; 
        group.current.scale.lerp({ x: targetScale, y: targetScale, z: targetScale }, 0.1);
    }
  });

  return (
    <group ref={group}>
      <Float speed={2} rotationIntensity={0.2} floatIntensity={0.5}>
        <mesh>
            <dodecahedronGeometry args={[1, 0]} />
            <meshStandardMaterial color={theme.primary} wireframe={true} emissive={theme.primary} emissiveIntensity={0.5} />
        </mesh>
        <mesh scale={0.5}>
            <sphereGeometry args={[1, 32, 32]} />
            <meshBasicMaterial color={theme.primary} />
        </mesh>
      </Float>
    </group>
  );
}

// 2. OBJE: DIGITAL POINT SPHERE (Pratik)
function PointSphere({ visible }) {
  const group = useRef();
  
  useFrame((state, delta) => { 
      if (group.current) {
          group.current.rotation.y += delta * 0.05;
          const targetScale = visible ? 2.2 : 0.01;
          group.current.scale.lerp({ x: targetScale, y: targetScale, z: targetScale }, 0.1);
      }
  });

  return (
    <group ref={group} scale={0}>
      <Float speed={2} rotationIntensity={0.2} floatIntensity={0.5}>
        <points>
            <sphereGeometry args={[2, 64, 64]} />
            <pointsMaterial color={theme.primary} size={0.03} sizeAttenuation={true} transparent={true} opacity={0.8} />
        </points>
        <mesh rotation={[Math.PI / 3, 0, 0]}>
            <torusGeometry args={[3, 0.015, 16, 100]} />
            <meshStandardMaterial color={theme.accent} emissive={theme.accent} emissiveIntensity={2} toneMapped={false}/>
        </mesh>
        <mesh rotation={[-Math.PI / 4, 0, 0]}>
            <torusGeometry args={[2.5, 0.005, 16, 100]} />
            <meshStandardMaterial color={theme.primary} emissive={theme.primary} emissiveIntensity={1} transparent opacity={0.3}/>
        </mesh>
      </Float>
    </group>
  );
}

// --- SAHNE YÖNETİCİSİ ---
function Scene({ scrollRatio }) {
  const showPoints = scrollRatio > 0.35;
  return (
    <>
      <NeuralDodecahedron visible={!showPoints} />
      <PointSphere visible={showPoints} />
    </>
  );
}

// --- PROJE KARTI ---
const ProjectCard = ({ title, role, date, description, tags }) => (
  <div style={{ 
      marginBottom: '4rem', padding: '2.5rem', backgroundColor: theme.cardBg, borderRadius: '1rem', 
      border: `1px solid ${theme.border}`, backdropFilter: 'blur(10px)', 
      transition: 'transform 0.3s ease, border-color 0.3s ease',
      cursor: 'default', position: 'relative', zIndex: 10
  }}
  onMouseEnter={(e) => { e.currentTarget.style.borderColor = theme.primary; }}
  onMouseLeave={(e) => { e.currentTarget.style.borderColor = theme.border; }}
  >
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '1rem', borderBottom: `1px solid ${theme.border}`, paddingBottom: '1rem' }}>
        <div>
            <h3 style={{ fontSize: '1.5rem', fontWeight: '700', color: theme.textMain, margin: 0 }}>{title}</h3>
            <p style={{ fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '1px', color: theme.primary, marginTop: '0.5rem', fontWeight: '600' }}>
                {role}
            </p>
        </div>
        <span style={{ fontSize: '0.75rem', fontFamily: 'monospace', color: theme.textSub, border: `1px solid ${theme.border}`, padding: '4px 8px', borderRadius: '4px', whiteSpace: 'nowrap', marginLeft: '10px' }}>{date}</span>
    </div>

    <div style={{ fontSize: '0.9rem', lineHeight: '1.7', color: '#cbd5e1', marginBottom: '1.5rem' }}>
        {description}
    </div>

    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '1rem' }}>
        {tags.map((tag, i) => (
            <span key={i} style={{ fontSize: '0.75rem', padding: '4px 12px', background: 'rgba(56, 189, 248, 0.1)', borderRadius: '4px', color: theme.primary, border: `1px solid ${theme.primary}` }}>
                {tag}
            </span>
        ))}
    </div>
  </div>
);

// ==========================================
// ANA UYGULAMA
// ==========================================
export default function App() {
  const [scrollRatio, setScrollRatio] = useState(0);
  const scrollRef = useRef();

  const handleScroll = () => {
    if (scrollRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;
      const ratio = scrollTop / (scrollHeight - clientHeight);
      setScrollRatio(ratio);
    }
  };

  return (
    <>
      <style>{globalStyles}</style>

      {/* ANA KAPLAYICI */}
      <div style={{ position: 'relative', width: '100vw', height: '100vh', backgroundColor: theme.bg, overflow: 'hidden' }}>
        
        {/* KATMAN 0: ARKA PLAN RESMİ (DÜZELTİLDİ: zIndex: 0) */}
        <div style={{ 
            position: 'absolute', top: 0, left: 0, width: '50%', height: '100%', 
            backgroundImage: 'url("/bg-profile.jpeg")', 
            backgroundSize: 'cover', backgroundPosition: 'center',
            opacity: 0.2, zIndex: 0, 
            filter: 'grayscale(100%) contrast(1.2) blur(2px)' 
        }}></div>

        {/* KATMAN 1: 3D ARKA PLAN (SAĞ TARAFTAKİ ALAN) */}
        <div style={{ position: 'absolute', top: 0, right: 0, width: '50%', height: '100%', zIndex: 1 }}>
            <Canvas shadows camera={{ position: [0, 0, 6], fov: 45 }}>
              <Suspense fallback={<Html center><span style={{color:'white'}}>Loading...</span></Html>}>
                  <Environment preset="city" blur={1} />
                  <ambientLight intensity={1} />
                  <spotLight position={[10, 10, 10]} intensity={3} color={theme.primary} />
                  <pointLight position={[-10, -10, -5]} intensity={3} color={theme.accent} />
                  <group position={[0, 0, 0]}>
                      <Scene scrollRatio={scrollRatio} />
                  </group>
              </Suspense>
              <Stars radius={100} depth={50} count={3000} factor={4} saturation={0} fade speed={1} />
              <ContactShadows position={[0, -2.5, 0]} opacity={0.5} scale={10} blur={2.5} color="#000000" />
            </Canvas>
        </div>

        {/* KATMAN 2: YAZI İÇERİĞİ (KAYDIRILABİLİR & EN ÜSTTE) */}
        <div 
          ref={scrollRef}
          onScroll={handleScroll}
          style={{ 
              position: 'absolute', top: 0, left: 0, 
              width: '100%', height: '100%', 
              overflowY: 'auto', zIndex: 10, // EN ÜSTTE OLMALI
              scrollBehavior: 'smooth' 
          }}
        >
          {/* İçerik Kapsayıcısı */}
          <div style={{ width: '100%', maxWidth: '750px', padding: '4rem 2rem', marginLeft: '5%', position: 'relative' }}>
              
              {/* HERO SECTION */}
              <section style={{ minHeight: '90vh', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                  
                  {/* PROFİL FOTOĞRAFI - BOYUT DÜZELTİLDİ */}
                  <div style={{ 
                      width: '180px', height: '180px', borderRadius: '50%', overflow: 'hidden', 
                      marginBottom: '2rem', border: `4px solid ${theme.primary}`,
                      boxShadow: `0 0 40px ${theme.primary}50`, 
                      background: '#1e293b', display: 'flex', alignItems: 'center', justifyContent: 'center'
                  }}>
                      {/* RESİM UZANTISI DÜZELTİLDİ: /profile.jpeg */}
                      <img 
                        src="/profile.jpeg" 
                        alt="Kerem Bayer" 
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        // Hata durumunda (resim yüklenmezse) KB yazısını göster
                        onError={(e) => {e.target.style.display='none'; e.target.parentElement.innerText='KB'; e.target.parentElement.style.color='white'; e.target.parentElement.style.fontSize='3rem';}}
                      />
                  </div>

                  {/* BAŞLIK VE İLETİŞİM */}
                  <p style={{ color: theme.accent, letterSpacing: '2px', fontSize: '0.85rem', fontWeight: 'bold', marginBottom: '1rem', textTransform: 'uppercase' }}>
                      R&D Engineer Portfolio
                  </p>
                  
                  <h1 style={{ fontSize: '4.5rem', fontWeight: '800', lineHeight: '1', marginBottom: '1.5rem', color: theme.textMain, letterSpacing: '-0.02em' }}>
                      KEREM<br/>BAYER
                  </h1>
                  
                  <p style={{ fontSize: '1.25rem', fontWeight: '300', color: theme.textSub, marginBottom: '2.5rem', maxWidth: '500px', lineHeight: '1.6' }}>
                      Mechatronics Engineer bridging <strong style={{ color: 'white' }}>AI Research</strong> with <strong style={{ color: 'white' }}>Autonomous Systems</strong>.
                  </p>
                  
                  {/* İLETİŞİM BUTONLARI */}
                  <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                      <a href="mailto:bayer_kerem@yahoo.com" style={{ textDecoration: 'none' }}>
                          <button style={{ padding: '12px 32px', backgroundColor: theme.primary, color: '#020617', border: 'none', borderRadius: '50px', fontWeight: 'bold', fontSize: '0.9rem', cursor: 'pointer' }}>Email Me</button>
                      </a>
                      <a href="https://www.linkedin.com/in/kerem-bayer-b7183716b" target="_blank" rel="noreferrer" style={{ textDecoration: 'none' }}>
                          <button style={{ padding: '12px 32px', border: `1px solid ${theme.textSub}`, backgroundColor: 'transparent', color: theme.textMain, borderRadius: '50px', fontWeight: 'bold', fontSize: '0.9rem', cursor: 'pointer' }}>LinkedIn Profile</button>
                      </a>
                  </div>
                  <div style={{ marginTop: '1.5rem', color: theme.textSub, fontSize: '0.9rem', fontFamily: 'monospace' }}>
                      📞 +90 546 114 40 20
                  </div>
              </section>

              {/* BACKGROUND (Education) */}
              <section style={{ marginBottom: '8rem' }}>
                  <h2 style={{ fontSize: '0.9rem', fontWeight: 'bold', letterSpacing: '2px', color: theme.textSub, marginBottom: '3rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ width: '30px', height: '1px', background: theme.textSub }}></span> EDUCATION
                  </h2>

                  <ProjectCard 
                    title="Yildiz Technical University"
                    role="B.Sc. Mechatronics Engineering"
                    date="2022 — 2027"
                    description={
                        <>
                            <div style={{ display: 'inline-block', padding: '6px 12px', backgroundColor: 'rgba(74, 222, 128, 0.1)', color: '#4ade80', borderRadius: '4px', fontSize: '0.8rem', fontWeight: 'bold', marginBottom: '1rem' }}>
                                GPA: 3.76 / 4.00 (High Honor Student)
                            </div>
                            <p>
                                <strong>Relevant Coursework:</strong> Artificial Intelligence, Machine Learning, Optical Engineering, Control Systems, Image Processing, Embedded Systems, Advanced Robotics.
                            </p>
                            <p style={{ marginTop: '0.5rem', fontStyle: 'italic' }}>
                                <strong>Focus:</strong> Specializing in the intersection of AI and hardware systems, building a strong theoretical foundation for R&D applications.
                            </p>
                        </>
                    }
                    tags={['Artificial Intelligence', 'Control Systems', 'Advanced Robotics', 'Embedded Systems', 'Machine Learning']}
                  />

                  <ProjectCard 
                    title="Technische Universität Darmstadt"
                    role="Exchange Student (TU9)"
                    date="Mar 2025 — Sep 2025"
                    description={
                        <>
                            <p style={{ marginBottom: '1rem' }}>Completed an intensive exchange semester at TU Darmstadt (TU9), focusing on interdisciplinary engineering.</p>
                            <p style={{ color: theme.primary, fontSize: '0.8rem', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Advanced Coursework & Key Takeaways:</p>
                            <ul style={{ paddingLeft: '1.2rem', listStyleType: 'disc', color: theme.textSub }}>
                                <li style={{ marginBottom: '0.5rem' }}><strong>Physics-Aware Machine Learning:</strong> Integrated physical laws (differential equations) into Deep Learning models to improve generalization—directly supporting my current R&D focus on AI-driven physical analysis.</li>
                                <li style={{ marginBottom: '0.5rem' }}><strong>Biofabrication & 3D-Bioprinting:</strong> Explored additive manufacturing for biological structures, bridging mechanical engineering and biotechnology.</li>
                                <li style={{ marginBottom: '0.5rem' }}><strong>Avionics System Safety:</strong> Analyzed safety-critical architectures and certification standards in aerospace, focusing on reliability in complex systems.</li>
                                <li style={{ marginBottom: '0.5rem' }}><strong>Measurement Techniques & Sensors:</strong> Dive in advanced statistical methods for sensor data processing and experimental validation, essential for precision engineering.</li>
                                <li><strong>Trends in Automotive Engineering:</strong> Examined future mobility solutions, focusing on electric powertrains and autonomous driving technologies.</li>
                            </ul>
                        </>
                    }
                    tags={['Physics-ML', 'Avionics', 'Biofabrication', 'Sensor Fusion', 'Automotive Engineering']}
                  />
              </section>

              {/* SELECTED WORK (Projects) */}
              <section style={{ marginBottom: '8rem' }}>
                  <h2 style={{ fontSize: '0.9rem', fontWeight: 'bold', letterSpacing: '2px', color: theme.textSub, marginBottom: '3rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ width: '30px', height: '1px', background: theme.textSub }}></span> SELECTED WORK
                  </h2>

                  <ProjectCard 
                    title="ASIL Laboratory"
                    role="Undergraduate Researcher"
                    date="June 2024 — Present"
                    description={
                        <>
                            <p style={{ marginBottom: '1.5rem' }}>Conducting advanced research on enhancing optical imaging systems through Artificial Intelligence and developing non-invasive analysis methods.</p>
                            
                            <div style={{ padding: '1rem', borderLeft: `2px solid ${theme.primary}`, background: 'rgba(56, 189, 248, 0.05)', marginBottom: '1rem' }}>
                                <strong style={{ color: theme.primary, display: 'block', fontSize: '0.8rem', marginBottom: '0.5rem', textTransform: 'uppercase' }}>LEAD AUTHOR (PREPRINT)</strong>
                                <em style={{ display: 'block', marginBottom: '0.5rem', color: theme.textMain }}>"Super-Resolution for Interferometric Imaging: Model Comparisons and Performance Analysis"</em>
                                <p style={{ fontSize: '0.85rem', opacity: 0.9, textAlign: 'justify', lineHeight: '1.6' }}>
                                    <strong>ABSTRACT:</strong> This study investigates the application of Super-Resolution techniques in holographic microscopy to enhance quantitative phase imaging. An off-axis Mach-Zehnder interferometric setup was employed to capture interferograms. The study evaluates two Super-Resolution models, RCAN and Real-ESRGAN, for their effectiveness in reconstructing high-resolution interferograms from a microparticle-based dataset.
                                </p>
                            </div>

                            <div style={{ padding: '1rem', borderLeft: `2px solid ${theme.accent}`, background: 'rgba(245, 158, 11, 0.05)', marginBottom: '1rem' }}>
                                <strong style={{ color: theme.accent, display: 'block', fontSize: '0.8rem', marginBottom: '0.5rem', textTransform: 'uppercase' }}>PROJECT LEAD (TÜBİTAK 2209-A)</strong>
                                <p style={{ fontSize: '0.85rem', opacity: 0.9 }}>
                                    Principal Investigator for the funded project: <em>"AI-Assisted Acousto-Holographic Vibration Analysis and Cell Stiffness Calculation Model."</em> Developing a novel method to analyze cell mechanics using holographic data.
                                </p>
                            </div>
                        </>
                    }
                    tags={['Deep Learning', 'Python', 'PyTorch', 'Research', 'Optical Systems', 'Computer Vision']}
                  />

                  <ProjectCard 
                    title="Letna Marine"
                    role="Engineering Intern"
                    date="Jan 2024 — Feb 2024"
                    description={
                        <>
                            <p style={{ marginBottom: '1rem' }}>Completed the mandatory workshop internship focused on manufacturing processes of ROV (Underwater Drone) systems.</p>
                            <p style={{ color: theme.primary, fontSize: '0.8rem', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Key Learnings & Activities:</p>
                            <ul style={{ paddingLeft: '1.2rem', listStyleType: 'disc', color: theme.textSub }}>
                                <li style={{ marginBottom: '0.5rem' }}><strong>Manufacturing Processes:</strong> Gained practical understanding of production techniques, part machining, and material selection for underwater applications.</li>
                                <li style={{ marginBottom: '0.5rem' }}><strong>Assembly & Prototyping:</strong> Assisted in the mechanical assembly and integration of ROV components, translating technical drawings into physical products.</li>
                                <li><strong>Workshop Operations:</strong> Observed and participated in the daily workflow of an active engineering workshop under the guidance of industry experts.</li>
                            </ul>
                        </>
                    }
                    tags={['CNC Machining', 'ROV Systems', 'Manufacturing', 'Technical Drawing', 'Prototyping']}
                  />

                  <ProjectCard 
                    title="YTU Starloop"
                    role="Mechanical Design Engineer"
                    date="Dec 2022 — May 2023"
                    description={
                        <>
                            <p style={{ marginBottom: '1rem', fontStyle: 'italic', color: '#94a3b8' }}>"Played a dual role combining technical execution with strategic resource management for the Hyperloop pod prototype, competing in TEKNOFEST, Canadian Hyperloop Conference, and European Hyperloop Week."</p>
                            <p style={{ color: theme.primary, fontSize: '0.8rem', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Key Responsibilities:</p>
                            <ul style={{ paddingLeft: '1.2rem', listStyleType: 'disc', color: theme.textSub }}>
                                <li style={{ marginBottom: '0.5rem' }}><strong>Project Coordination & Reporting:</strong> Orchestrated the planning, compilation, and submission of 6 comprehensive Technical Design Reports (TDR) throughout the season. Coordinated workflows across mechanical, electronics, and software sub-teams to consolidate complex data into a unified standard, which was decisive for passing global elimination stages.</li>
                                <li style={{ marginBottom: '0.5rem' }}><strong>Mechanical Design & Analysis:</strong> Designed the vehicle shell and chassis integration using SolidWorks. Conducted Finite Element Analysis (FEA) using ANSYS to ensure structural integrity under high-stress conditions.</li>
                                <li style={{ marginBottom: '0.5rem' }}><strong>Manufacturing Oversight:</strong> Managed the production timeline, translating CAD designs into reality for chassis, suspension, and propulsion interfaces while resolving real-time manufacturing bottlenecks.</li>
                                <li><strong>Strategic Partnerships:</strong> Secured vital manufacturing support and material sponsorship from industry leaders like Repkon and Sabancı, managing supply chains under strict student budget constraints.</li>
                            </ul>
                        </>
                    }
                    tags={['SolidWorks', 'ANSYS (FEA)', 'Project Management', 'Team Leadership', 'Strategic Planning']}
                  />
              </section>

              {/* FOOTER */}
              <div style={{ paddingBottom: '4rem', paddingTop: '2rem', borderTop: '1px solid #334155', textAlign: 'center' }}>
                  <h2 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '1.5rem', color: theme.textMain }}>Let's work together.</h2>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                          <a href="mailto:bayer_kerem@yahoo.com" style={{ textDecoration: 'none', padding: '12px 30px', background: theme.textMain, color: theme.bg, borderRadius: '50px', fontWeight: 'bold' }}>
                              Email Me
                          </a>
                          <a href="https://www.linkedin.com/in/kerem-bayer-b7183716b" target="_blank" rel="noreferrer" style={{ textDecoration: 'none', padding: '12px 30px', border: `1px solid ${theme.textMain}`, color: theme.textMain, borderRadius: '50px', fontWeight: 'bold' }}>
                              LinkedIn
                          </a>
                      </div>
                      
                      <div style={{ fontSize: '0.9rem', color: theme.textSub, marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                          <span>✉️ bayer_kerem@yahoo.com</span>
                          <span>📞 +90 546 114 40 20</span>
                      </div>
                  </div>

                  <p style={{ marginTop: '1rem', fontSize: '0.8rem', color: '#64748b' }}>© 2025 Kerem Bayer</p>
              </div>
          </div>
        </div>
        
      </div>
    </>
  );
}