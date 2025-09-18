'use client'

import { motion } from 'framer-motion'
import { 
  Zap, 
  Search, 
  Code2, 
  Database, 
  GitBranch, 
  Bot,
  Layers,
  Workflow,
  Shield,
  ArrowRight,
  Sparkles
} from 'lucide-react'

const features = [
  {
    icon: Bot,
    title: 'AI-Powered Agents',
    description: 'Intelligent agents with LangGraph integration for complex Salesforce development workflows.',
    color: 'from-purple-400 to-violet-500',
    bgColor: 'from-purple-500/10 to-violet-500/10',
    borderColor: 'border-purple-500/20'
  },
  {
    icon: Search,
    title: 'Vector Search',
    description: 'Semantic code search and discovery using Milvus vector database for accurate results.',
    color: 'from-blue-400 to-cyan-500',
    bgColor: 'from-blue-500/10 to-cyan-500/10',
    borderColor: 'border-blue-500/20'
  },
  {
    icon: Code2,
    title: 'Carbon Integration',
    description: 'Direct access to Carbon design system components and implementation patterns.',
    color: 'from-green-400 to-emerald-500',
    bgColor: 'from-green-500/10 to-emerald-500/10',
    borderColor: 'border-green-500/20'
  },
  {
    icon: Database,
    title: 'Repository Access',
    description: 'Browse, search, and analyze code repositories with advanced filtering capabilities.',
    color: 'from-cyan-400 to-teal-500',
    bgColor: 'from-cyan-500/10 to-teal-500/10',
    borderColor: 'border-cyan-500/20'
  },
  {
    icon: Workflow,
    title: 'Automated Workflows',
    description: 'Streamline development processes with automated code generation and testing.',
    color: 'from-orange-400 to-amber-500',
    bgColor: 'from-orange-500/10 to-amber-500/10',
    borderColor: 'border-orange-500/20'
  },
  {
    icon: Shield,
    title: 'Enterprise Ready',
    description: 'Built for IBM Sales Cloud with enterprise-grade security and scalability.',
    color: 'from-red-400 to-pink-500',
    bgColor: 'from-red-500/10 to-pink-500/10',
    borderColor: 'border-red-500/20'
  }
]

export function Features() {
  return (
    <section className="py-24 bg-gray-950 relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0">
        {/* Grid Pattern */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:4rem_4rem]"></div>
        
        {/* Gradient Orbs */}
        <div className="absolute top-20 left-10 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl opacity-30"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl opacity-30"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[40rem] h-[40rem] bg-gradient-to-r from-cyan-500/10 to-pink-500/10 rounded-full blur-3xl"></div>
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
            className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-blue-500/20 to-purple-500/20 backdrop-blur-xl rounded-full mb-8 shadow-2xl"
          >
            <Sparkles className="w-5 h-5 text-blue-400 mr-2" />
            <span className="text-gray-300 font-medium">Powerful Features</span>
          </motion.div>
          
          <h2 className="text-4xl sm:text-5xl font-bold text-white mb-6">
            Powerful Features for
            <span className="block text-gradient bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Salesforce Development
            </span>
          </h2>
          <p className="text-xl text-gray-400 max-w-3xl mx-auto leading-relaxed">
            Our MCP servers provide comprehensive tools and capabilities to enhance your 
            Salesforce development experience with AI-powered assistance.
          </p>
        </motion.div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              viewport={{ once: true }}
              className="group relative"
            >
              {/* Glow Effect */}
              <div className={`absolute -inset-1 bg-gradient-to-r ${feature.color} rounded-2xl blur-xl opacity-0 group-hover:opacity-30 transition-all duration-500`}></div>
              
              {/* Main Card */}
              <div className={`relative glass-effect rounded-2xl shadow-2xl hover:shadow-blue-500/10 transition-all duration-500 overflow-hidden group-hover:transform group-hover:scale-[1.02] h-full`}>
                
                {/* Background Gradient */}
                <div className={`absolute inset-0 bg-gradient-to-br ${feature.bgColor} opacity-50`}></div>
                
                {/* Content */}
                <div className="relative z-10 p-8">
                  {/* Icon */}
                  <motion.div
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    transition={{ duration: 0.3 }}
                    className={`inline-flex p-4 rounded-2xl bg-gradient-to-r ${feature.color} mb-6 shadow-2xl`}
                  >
                    <feature.icon className="w-8 h-8 text-white" />
                  </motion.div>
                  
                  {/* Title */}
                  <h3 className="text-xl font-bold text-white mb-3 group-hover:text-white transition-colors">
                    {feature.title}
                  </h3>
                  
                  {/* Description */}
                  <p className="text-gray-400 leading-relaxed group-hover:text-gray-300 transition-colors">
                    {feature.description}
                  </p>
                  
                  {/* Learn More Link */}
                  <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 }}
                    className="inline-flex items-center text-gray-300 hover:text-white transition-all duration-300 group/link mt-4"
                  >
                    <span className="font-medium">Learn more</span>
                    <motion.div
                      whileHover={{ x: 5 }}
                      transition={{ duration: 0.2 }}
                    >
                      <ArrowRight className="w-4 h-4 ml-2 group-hover/link:text-white transition-colors" />
                    </motion.div>
                  </motion.div>
                </div>

                {/* Floating Elements */}
                <div className="absolute top-4 right-4 opacity-20 group-hover:opacity-40 transition-opacity duration-500">
                  {[...Array(3)].map((_, i) => (
                    <motion.div
                      key={i}
                      className="absolute w-1 h-1 bg-white rounded-full"
                      style={{
                        left: `${i * 8}px`,
                        top: `${i * 6}px`,
                      }}
                      animate={{
                        scale: [1, 1.5, 1],
                        opacity: [0.4, 1, 0.4],
                      }}
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                        delay: i * 0.3,
                      }}
                    />
                  ))}
                </div>

                {/* Hover Overlay */}
                <motion.div
                  initial={{ opacity: 0 }}
                  whileHover={{ opacity: 1 }}
                  transition={{ duration: 0.3 }}
                  className={`absolute inset-0 bg-gradient-to-br ${feature.color} opacity-5 pointer-events-none rounded-2xl`}
                />
              </div>
            </motion.div>
          ))}
        </div>

        {/* Stats Section */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          viewport={{ once: true }}
          className="mt-20 text-center"
        >
          <div className="inline-flex items-center justify-center space-x-8 p-8 glass-effect rounded-2xl shadow-2xl backdrop-blur-xl">
            <motion.div 
              whileHover={{ scale: 1.05 }}
              className="flex items-center space-x-3"
            >
              <div className="p-3 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl">
                <Layers className="w-6 h-6 text-white" />
              </div>
              <span className="text-lg font-bold text-white">3 MCP Servers</span>
            </motion.div>
            <motion.div 
              whileHover={{ scale: 1.05 }}
              className="flex items-center space-x-3"
            >
              <div className="p-3 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl">
                <GitBranch className="w-6 h-6 text-white" />
              </div>
              <span className="text-lg font-bold text-white">Open Source</span>
            </motion.div>
            <motion.div 
              whileHover={{ scale: 1.05 }}
              className="flex items-center space-x-3"
            >
              <div className="p-3 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-xl">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <span className="text-lg font-bold text-white">Production Ready</span>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}