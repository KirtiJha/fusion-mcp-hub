'use client'

import { motion } from 'framer-motion'
import { 
  Download, 
  Terminal, 
  PlayCircle, 
  BookOpen,
  ArrowRight,
  CheckCircle,
  Sparkles,
  Rocket
} from 'lucide-react'

const steps = [
  {
    icon: Download,
    title: 'Clone Repository',
    description: 'Get started by cloning the MCP server repositories from GitHub.',
    code: 'git clone https://github.com/your-org/mcp-servers.git',
    color: 'from-blue-400 to-cyan-500',
    bgColor: 'from-blue-500/10 to-cyan-500/10',
    borderColor: 'border-blue-500/20'
  },
  {
    icon: Terminal,
    title: 'Install Dependencies',
    description: 'Install required dependencies for each MCP server.',
    code: 'npm install # for TypeScript servers\npip install -r requirements.txt # for Python servers',
    color: 'from-green-400 to-emerald-500',
    bgColor: 'from-green-500/10 to-emerald-500/10',
    borderColor: 'border-green-500/20'
  },
  {
    icon: PlayCircle,
    title: 'Run Servers',
    description: 'Start the MCP servers and begin using them with your AI tools.',
    code: 'npm start # or python run_server.py',
    color: 'from-purple-400 to-violet-500',
    bgColor: 'from-purple-500/10 to-violet-500/10',
    borderColor: 'border-purple-500/20'
  },
  {
    icon: BookOpen,
    title: 'Explore Documentation',
    description: 'Learn about advanced features and integration patterns.',
    code: '# Check README.md files for detailed guides',
    color: 'from-orange-400 to-amber-500',
    bgColor: 'from-orange-500/10 to-amber-500/10',
    borderColor: 'border-orange-500/20'
  }
]

const benefits = [
  'AI-powered code assistance',
  'Semantic search capabilities', 
  'Carbon design system integration',
  'Automated workflow tools',
  'Enterprise-ready architecture',
  'Comprehensive documentation'
]

export function GetStarted() {
  return (
    <section className="py-24 bg-gray-900 relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0">
        {/* Grid Pattern */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:4rem_4rem]"></div>
        
        {/* Gradient Orbs */}
        <div className="absolute top-20 right-10 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl opacity-30"></div>
        <div className="absolute bottom-20 left-10 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl opacity-30"></div>
      </div>

      <div className="max-w-7xl mx-auto px-4 relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="text-center mb-20"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-green-500/20 to-blue-500/20 backdrop-blur-xl rounded-full mb-8 shadow-2xl"
          >
            <Rocket className="w-5 h-5 text-green-400 mr-2" />
            <span className="text-gray-300 font-medium">Quick Setup</span>
          </motion.div>
          
          <h2 className="text-4xl sm:text-5xl font-bold text-white mb-6">
            Get Started in
            <span className="block text-gradient bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Minutes, Not Hours
            </span>
          </h2>
          <p className="text-xl text-gray-400 max-w-3xl mx-auto leading-relaxed">
            Follow these simple steps to set up and start using our MCP servers 
            for enhanced Salesforce development workflows.
          </p>
        </motion.div>

        {/* Steps Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 gap-8 mb-20">
          {steps.map((step, index) => (
            <motion.div
              key={step.title}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              viewport={{ once: true }}
              className="group relative"
            >
              {/* Glow Effect */}
              <div className={`absolute -inset-1 bg-gradient-to-r ${step.color} rounded-2xl blur-xl opacity-0 group-hover:opacity-30 transition-all duration-500`}></div>
              
              {/* Main Card */}
              <div className={`relative glass-effect rounded-2xl shadow-2xl hover:shadow-blue-500/10 transition-all duration-500 overflow-hidden group-hover:transform group-hover:scale-[1.02] h-full`}>
                
                {/* Background Gradient */}
                <div className={`absolute inset-0 bg-gradient-to-br ${step.bgColor} opacity-50`}></div>
                
                {/* Step Number */}
                <div className="absolute -top-4 -left-4 w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-full flex items-center justify-center font-bold text-lg shadow-2xl border-2 border-gray-900">
                  {index + 1}
                </div>

                {/* Content */}
                <div className="relative z-10 p-8">
                  {/* Icon */}
                  <motion.div
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    transition={{ duration: 0.3 }}
                    className={`inline-flex p-4 rounded-2xl bg-gradient-to-r ${step.color} mb-6 shadow-2xl`}
                  >
                    <step.icon className="w-8 h-8 text-white" />
                  </motion.div>
                  
                  {/* Title */}
                  <h3 className="text-xl font-bold text-white mb-4 group-hover:text-white transition-colors">
                    {step.title}
                  </h3>
                  
                  {/* Description */}
                  <p className="text-gray-400 leading-relaxed mb-6 group-hover:text-gray-300 transition-colors">
                    {step.description}
                  </p>
                  
                  {/* Code Block */}
                  <div className="p-4 bg-gray-950/80 rounded-lg border border-gray-700 overflow-x-auto">
                    <code className="text-sm font-mono text-green-400">{step.code}</code>
                  </div>
                </div>

                {/* Hover Overlay */}
                <motion.div
                  initial={{ opacity: 0 }}
                  whileHover={{ opacity: 1 }}
                  transition={{ duration: 0.3 }}
                  className={`absolute inset-0 bg-gradient-to-br ${step.color} opacity-5 pointer-events-none rounded-2xl`}
                />
              </div>
            </motion.div>
          ))}
        </div>

        {/* Benefits Section */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          viewport={{ once: true }}
          className="text-center"
        >
          <div className="glass-effect rounded-3xl shadow-2xl backdrop-blur-xl p-12">
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-green-500/20 to-blue-500/20 backdrop-blur-xl rounded-full mb-8 shadow-lg"
            >
              <Sparkles className="w-5 h-5 text-green-400 mr-2" />
              <span className="text-gray-300 font-medium">What You&apos;ll Get</span>
            </motion.div>
            
            <h3 className="text-3xl font-bold text-white mb-8">
              Everything You Need for
              <span className="block text-gradient bg-gradient-to-r from-green-400 to-blue-400 bg-clip-text text-transparent">
                Salesforce Excellence
              </span>
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-4xl mx-auto mb-12">
              {benefits.map((benefit, index) => (
                <motion.div
                  key={benefit}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  viewport={{ once: true }}
                  className="flex items-center space-x-3 p-4 bg-gradient-to-r from-slate-800/40 to-slate-900/40 rounded-xl backdrop-blur-sm hover:from-slate-800/60 hover:to-slate-900/60 transition-all duration-300 shadow-lg"
                >
                  <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0" />
                  <span className="text-gray-300 font-medium">{benefit}</span>
                </motion.div>
              ))}
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="inline-flex items-center px-8 py-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-bold rounded-2xl shadow-2xl hover:shadow-blue-500/25 transition-all duration-300 group"
              >
                <Download className="w-5 h-5 mr-2" />
                <span>Download Now</span>
                <motion.div
                  whileHover={{ x: 5 }}
                  transition={{ duration: 0.2 }}
                >
                  <ArrowRight className="w-5 h-5 ml-2" />
                </motion.div>
              </motion.button>
              
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="inline-flex items-center px-8 py-4 glass-effect text-gray-200 rounded-2xl shadow-lg hover:shadow-blue-500/10 transition-all duration-300 font-bold group"
              >
                <BookOpen className="w-5 h-5 mr-2" />
                <span>View Documentation</span>
              </motion.button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-8 max-w-md mx-auto">
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="text-center"
              >
                <div className="text-3xl font-bold text-gradient bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">3</div>
                <div className="text-sm text-gray-400">MCP Servers</div>
              </motion.div>
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="text-center"
              >
                <div className="text-3xl font-bold text-gradient bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent">59+</div>
                <div className="text-sm text-gray-400">Tools</div>
              </motion.div>
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="text-center"
              >
                <div className="text-3xl font-bold text-gradient bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">100%</div>
                <div className="text-sm text-gray-400">Open Source</div>
              </motion.div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}