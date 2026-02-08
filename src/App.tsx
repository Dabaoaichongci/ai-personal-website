import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Code, Terminal, Cpu, Sparkles, MessageSquare, Mail, Github, Linkedin, ExternalLink, ChevronRight, Menu, X } from 'lucide-react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import * as THREE from 'three';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Utility for cleaner tailwind classes
const cn = (...inputs: any[]) => twMerge(clsx(inputs));

// --- Shaders & Particles ---

// 1. Vertex Shader
const vertexShader = `
  uniform float time;
  uniform float mouseX;
  attribute float size;
  varying vec3 vColor;

  void main() {
    vColor = color;
    vec4 mvPosition = modelViewMatrix * vec4( position, 1.0 );

    // Add some wave-like movement based on position
    float wave = sin(position.x * 0.1 + time * 0.5) * cos(position.z * 0.1 + time * 0.3);
    mvPosition.y += wave * 0.5;

    // React to mouse X
    mvPosition.x += (mouseX * 0.1) * sin(position.z * 0.5 + time);

    gl_PointSize = size * ( 300.0 / -mvPosition.z );
    gl_Position = projectionMatrix * mvPosition;
  }
`;

// 2. Fragment Shader
const fragmentShader = `
  varying vec3 vColor;
  uniform sampler2D pointTexture;

  void main() {
    gl_FragColor = vec4(vColor, 1.0);
    gl_FragColor = gl_FragColor * texture2D(pointTexture, gl_PointCoord);
  }
`;

// 3. Particles Component
const Particles = ({ mouseRef }: { mouseRef: React.MutableRefObject<{ x: number; y: number }> }) => {
  const meshRef = useRef<THREE.Points>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);

  // Generate particle positions
  const count = 2000;
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    positions[i3] = (Math.random() - 0.5) * 40; // x
    positions[i3 + 1] = (Math.random() - 0.5) * 20; // y
    positions[i3 + 2] = (Math.random() - 0.5) * 40; // z

    // Colors: Subtle blue/indigo gradient
    colors[i3] = 0.05 + Math.random() * 0.15;
    colors[i3 + 1] = 0.2 + Math.random() * 0.2;
    colors[i3 + 2] = 0.4 + Math.random() * 0.2;
  }

  useFrame((_, delta) => {
    if (materialRef.current) {
      materialRef.current.uniforms.time.value += delta;
      materialRef.current.uniforms.mouseX.value = mouseRef.current.x;
    }
  });

  return (
    <points ref={meshRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
          args={[positions, 3]}
        />
        <bufferAttribute
          attach="attributes-color"
          count={count}
          array={colors}
          itemSize={3}
          args={[colors, 3]}
        />
        <bufferAttribute
          attach="attributes-size"
          count={count}
          array={new Float32Array(count).fill(1.0)}
          itemSize={1}
          args={[new Float32Array(count).fill(1.0), 1]}
        />
      </bufferGeometry>
      <shaderMaterial
        ref={materialRef}
        args={[
          {
            uniforms: {
              time: { value: 1.0 },
              mouseX: { value: 0.0 },
              pointTexture: {
                value: new THREE.TextureLoader().load(
                  'https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/sprites/disc.png'
                )
              }
            },
            vertexShader,
            fragmentShader,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            transparent: true,
            opacity: 0.6,
            vertexColors: true,
          }
        ]}
      />
    </points>
  );
};

// 3D Scene Wrapper
const Scene = ({ mouseRef }: { mouseRef: React.MutableRefObject<{ x: number; y: number }> }) => {
  return (
    <div className="absolute inset-0 z-0">
      <Canvas camera={{ position: [0, 0, 10], fov: 75 }}>
        <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
        <Particles mouseRef={mouseRef} />
        <OrbitControls enablePan={false} enableZoom={false} autoRotate autoRotateSpeed={0.5} />
      </Canvas>
    </div>
  );
};

// --- Components ---

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 px-6 py-4 backdrop-blur-md bg-slate-900/70 border-b border-white/10">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-cyan-500 rounded-lg flex items-center justify-center animate-pulse">
            <Sparkles className="text-slate-900 w-5 h-5" />
          </div>
          <span className="font-bold text-xl tracking-tight text-white">风向<span className="text-cyan-400">.Content</span></span>
        </div>

        {/* Desktop Menu */}
        <div className="hidden md:flex items-center space-x-8 text-sm font-medium text-slate-300">
          <a href="#work" className="hover:text-cyan-400 transition-colors">内容集合</a>
          <a href="#skills" className="hover:text-cyan-400 transition-colors">平台特色</a>
          <a href="#contact" className="hover:text-cyan-400 transition-colors">加入我们</a>
          <button className="px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/10 rounded-full transition-all">
            登录
          </button>
        </div>

        {/* Mobile Menu Toggle */}
        <button
          className="md:hidden text-white"
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden absolute top-full left-0 w-full bg-slate-900/90 backdrop-blur-sm border-b border-white/10 overflow-hidden"
          >
            <div className="flex flex-col p-6 space-y-4">
              <a href="#work" className="text-slate-300 hover:text-cyan-400">内容集合</a>
              <a href="#skills" className="text-slate-300 hover:text-cyan-400">平台特色</a>
              <a href="#contact" className="text-slate-300 hover:text-cyan-400">加入我们</a>
              <button className="px-4 py-2 bg-cyan-500 text-black font-bold rounded-full">
                注册
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

const Badge = ({ text }: { text: string }) => (
  <span className="px-3 py-1 rounded-full text-xs font-mono bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
    {text}
  </span>
);

const Button = ({ children, variant = 'primary', className, ...props }: any) => {
  const baseStyle = "px-6 py-3 rounded-lg font-semibold transition-all duration-300 flex items-center justify-center space-x-2";
  const variants = {
    primary: "bg-cyan-400 text-black hover:bg-cyan-300 shadow-lg shadow-cyan-400/40 hover:shadow-cyan-400/60 transform hover:-translate-y-0.5",
    secondary: "bg-white/10 text-white hover:bg-white/20 border border-white/20 hover:border-cyan-400/60"
  };

  return (
    <button className={cn(baseStyle, variants[variant as keyof typeof variants], className)} {...props}>
      {children}
    </button>
  );
};

const Card = ({ children, className, ...props }: any) => (
  <div className={cn("bg-slate-900/70 backdrop-blur-md border border-white/10 rounded-xl overflow-hidden hover:border-cyan-500/30 transition-colors", className)} {...props}>
    {children}
  </div>
);

// --- Main Page Sections ---

export default function App() {
  const mouseRef = useRef({ x: 0, y: 0 });

  // Track mouse movement for interactive effects
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const x = (e.clientX / window.innerWidth) * 2 - 1;
      const y = -(e.clientY / window.innerHeight) * 2 + 1;
      mouseRef.current = { x, y };
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const [isHovered, setIsHovered] = useState(false);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 selection:bg-cyan-500/30 selection:text-cyan-100 font-sans overflow-x-hidden">

      <Navbar />

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center pt-20 overflow-hidden">
        {/* Background Canvas */}
        <Scene mouseRef={mouseRef} />

        {/* Overlay Grid Pattern for Depth */}
        <div className="absolute inset-0 opacity-10 pointer-events-none"
             style={{
               backgroundImage: 'linear-gradient(#334155 1px, transparent 1px), linear-gradient(90deg, #334155 1px, transparent 1px)',
               backgroundSize: '40px 40px'
             }}
        />

        {/* Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="inline-flex items-center space-x-2 mb-6"
          >
            <div className="w-2 h-2 rounded-full bg-cyan-500 animate-pulse" />
            <span className="text-sm text-cyan-400 font-medium tracking-wide">CONTENT PLATFORM 2024</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="text-5xl md:text-7xl lg:text-8xl font-bold tracking-tighter text-white mb-6 leading-tight"
          >
            内容 <br/>
            <span className="relative inline-block">
              <span className="relative z-10 text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-blue-500">
                风向
              </span>
              <motion.span
                className="absolute inset-0 bg-gradient-to-r from-cyan-300 to-blue-500 blur-xl opacity-30"
                animate={{ scale: isHovered ? 1.2 : 1 }}
              />
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-lg md:text-xl text-slate-200 max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            发现并收藏来自网络的优质内容。一个专注于精选文章、视频和资源的平台，
            为您提供灵感和信息。
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-4 justify-center items-center"
          >
            <Button
              onClick={() => document.getElementById('work')?.scrollIntoView({ behavior: 'smooth' })}
              onMouseEnter={() => setIsHovered(true)}
              onMouseLeave={() => setIsHovered(false)}
            >
              探索内容 <ChevronRight className="w-4 h-4" />
            </Button>
            <Button variant="secondary">
              <Terminal className="w-4 h-4 mr-2" />
              开始收藏
            </Button>
          </motion.div>
        </div>

        {/* Scroll Indicator */}
        <motion.div
          className="absolute bottom-10 left-1/2 -translate-x-1/2"
          animate={{ y: [0, 10, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
        >
          <div className="w-6 h-10 border-2 border-white/30 rounded-full flex justify-center pt-2">
            <div className="w-1 h-3 bg-cyan-400 rounded-full animate-pulse" />
          </div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section id="skills" className="relative py-24 px-6 bg-slate-900/50">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <Badge text="特色功能" />
            <h2 className="text-3xl md:text-5xl font-bold text-white mt-4">平台亮点</h2>
            <p className="text-slate-400 mt-4 max-w-2xl mx-auto">
              一个强大的平台，帮助您发现和收集最佳内容。
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: Sparkles, label: '精选内容', desc: '精心挑选的文章、视频和资源' },
              { icon: MessageSquare, label: '社区驱动', desc: '用户生成的收藏和推荐' },
              { icon: Cpu, label: 'AI 推荐', desc: '基于兴趣的个性化内容建议' },
              { icon: Code, label: '轻松分享', desc: '与朋友和关注者分享您的收藏' }
            ].map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ y: -5 }}
                className="group"
              >
                <Card className="p-6 h-full">
                  <div className="w-12 h-12 bg-slate-800 rounded-lg flex items-center justify-center mb-4 group-hover:bg-cyan-500/10 transition-colors">
                    <feature.icon className="text-cyan-400 w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2">{feature.label}</h3>
                  <p className="text-slate-300 text-sm">{feature.desc}</p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Content Section */}
      <section id="work" className="relative py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
            <div>
              <Badge text="热门收藏" />
              <h2 className="text-3xl md:text-5xl font-bold text-white mt-4">趋势内容</h2>
            </div>
            <a href="#" className="hidden md:inline-flex items-center text-cyan-400 hover:text-cyan-300 font-medium mt-4 md:mt-0">
              查看全部 <ExternalLink className="w-4 h-4 ml-2" />
            </a>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Collection 1 */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="group"
            >
              <Card className="overflow-hidden border border-white/5 hover:border-cyan-500/30">
                <div className="relative h-64 overflow-hidden bg-slate-800">
                  <div className="absolute inset-0 bg-gradient-to-br from-cyan-900/50 to-purple-900/50" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Sparkles className="w-20 h-20 text-cyan-500/20 group-hover:text-cyan-500/40 transition-all" />
                  </div>
                  <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=1200&q=80')] bg-cover bg-center opacity-30 mix-blend-overlay" />
                </div>
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-2xl font-bold text-white">人工智能与机器学习</h3>
                    <Github className="w-5 h-5 text-slate-500" />
                  </div>
                  <p className="text-slate-300 mb-6">
                    关于人工智能、机器学习和深度学习的精选文章和资源集合。
                  </p>
                  <div className="flex flex-wrap gap-2 mb-6">
                    <Badge text="AI" />
                    <Badge text="机器学习" />
                    <Badge text="深度学习" />
                  </div>
                  <a href="#" className="text-sm text-cyan-400 font-medium hover:text-cyan-300 flex items-center">
                    查看收藏 <ChevronRight className="w-4 h-4 ml-1" />
                  </a>
                </div>
              </Card>
            </motion.div>

            {/* Collection 2 */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="group"
            >
              <Card className="overflow-hidden border border-white/5 hover:border-pink-500/30">
                <div className="relative h-64 overflow-hidden bg-slate-800">
                  <div className="absolute inset-0 bg-gradient-to-br from-pink-900/50 to-purple-900/50" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <MessageSquare className="w-20 h-20 text-pink-500/20 group-hover:text-pink-500/40 transition-all" />
                  </div>
                  <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1200&q=80')] bg-cover bg-center opacity-30 mix-blend-overlay" />
                </div>
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-2xl font-bold text-white">Web 开发</h3>
                    <Github className="w-5 h-5 text-slate-500" />
                  </div>
                  <p className="text-slate-300 mb-6">
                    学习 Web 开发的最新趋势和最佳实践，从前端到后端。
                  </p>
                  <div className="flex flex-wrap gap-2 mb-6">
                    <Badge text="React" />
                    <Badge text="Node.js" />
                    <Badge text="网页设计" />
                  </div>
                  <a href="#" className="text-sm text-pink-400 font-medium hover:text-pink-300 flex items-center">
                    查看收藏 <ChevronRight className="w-4 h-4 ml-1" />
                  </a>
                </div>
              </Card>
            </motion.div>
          </div>

          <div className="mt-12 text-center md:hidden">
             <a href="#" className="inline-flex items-center text-cyan-400 hover:text-cyan-300 font-medium">
              查看全部 <ExternalLink className="w-4 h-4 ml-2" />
            </a>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="relative py-24 px-6 bg-slate-900/50">
        <div className="max-w-4xl mx-auto text-center">
          <Badge text="加入社区" />
          <h2 className="text-3xl md:text-5xl font-bold text-white mt-4 mb-8">今天就开始收藏</h2>
          <p className="text-slate-300 text-lg mb-12 max-w-2xl mx-auto">
            加入成千上万正在发现和收集网络优质内容的内容爱好者行列。
            立即注册，开始构建您自己的精选收藏。
          </p>

          <Button variant="primary" onClick={() => document.getElementById('contact-form')?.scrollIntoView({ behavior: 'smooth' })}>
            <Mail className="w-4 h-4 mr-2" />
            立即开始
          </Button>

          <div className="mt-16 flex justify-center space-x-6">
            <a href="#" className="text-slate-500 hover:text-cyan-400 transition-colors">
              <Github className="w-6 h-6" />
            </a>
            <a href="#" className="text-slate-500 hover:text-cyan-400 transition-colors">
              <Linkedin className="w-6 h-6" />
            </a>
            <a href="#" className="text-slate-500 hover:text-cyan-400 transition-colors">
              <MessageSquare className="w-6 h-6" />
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-6 border-t border-white/5 text-center text-slate-600 text-sm">
        <p>&copy; 2024 内容风向. 发现 · 收藏 · 分享.</p>
      </footer>
    </div>
  );
}
